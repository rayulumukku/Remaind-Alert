// ResumeFlow Chrome Extension Background Service Worker (Manifest V3)

let activeSessions = null; // tabId -> { url, title, startTime, category, interactions, scrollPosition }
let savedJourneys = null;  // List of active saved journeys
let excludedDomains = null; // list of domains to ignore

let isLoading = false;
let loadQueue = [];

// Helper to ensure state is loaded from storage
function ensureLoaded(callback) {
    if (activeSessions !== null && savedJourneys !== null && excludedDomains !== null) {
        callback();
        return;
    }
    loadQueue.push(callback);
    if (isLoading) return;
    isLoading = true;

    chrome.storage.sync.get(['savedJourneys', 'excludedDomains'], (syncRes) => {
        chrome.storage.local.get(['activeSessions'], (localRes) => {
            savedJourneys = syncRes.savedJourneys || [];
            excludedDomains = syncRes.excludedDomains || [];
            activeSessions = localRes.activeSessions || {};
            isLoading = false;

            const queue = loadQueue;
            loadQueue = [];
            queue.forEach(cb => {
                try {
                    cb();
                } catch (e) {
                    console.error("Error executing ensureLoaded callback:", e);
                }
            });
        });
    });
}

// Default categories
const CATEGORIES = {
    LEARNING: 'Learning',
    CODING: 'Coding',
    DOCUMENTATION: 'Documentation',
    SHOPPING: 'Shopping',
    RESEARCH: 'Research'
};

// 1. Initialize Extension settings
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.sync.get(['savedJourneys', 'excludedDomains'], (result) => {
        const sj = result.savedJourneys || [];
        const ed = result.excludedDomains || [];
        chrome.storage.sync.set({ savedJourneys: sj, excludedDomains: ed });
    });
    console.log("ResumeFlow Intent Recovery Engine Initialized.");
});

// 2. Track tab activity and measure duration
chrome.tabs.onActivated.addListener((activeInfo) => {
    ensureLoaded(() => {
        handleTabFocusShift(activeInfo.tabId);
    });
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url && !tab.url.startsWith('chrome://')) {
        ensureLoaded(() => {
            handleTabUrlChange(tabId, tab);
        });
    }
});

chrome.tabs.onRemoved.addListener((tabId) => {
    ensureLoaded(() => {
        if (activeSessions[tabId]) {
            saveSessionToHistory(tabId, activeSessions[tabId]);
            delete activeSessions[tabId];
            chrome.storage.local.set({ activeSessions }, () => {
                broadcastToDashboard();
            });
        }
    });
});

// 3. Handle messages from Popup or Content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    ensureLoaded(() => {
        if (message.action === 'getTabStats') {
            const tabId = message.tabId;
            const session = activeSessions[tabId];
            if (session) {
                const elapsed = Math.round((Date.now() - session.startTime) / 1000);
                sendResponse({
                    durationFormatted: formatDuration(elapsed),
                    category: session.category,
                    focusScore: calculateFocusScore(session, elapsed)
                });
            } else {
                sendResponse({ durationFormatted: "0s", category: CATEGORIES.RESEARCH, focusScore: 50 });
            }
            return;
        }

        if (message.action === 'tabActivityHeartbeat') {
            const tabId = sender.tab?.id;
            if (tabId && activeSessions[tabId]) {
                activeSessions[tabId].scrollPosition = message.scrollPosition;
                activeSessions[tabId].interactions = message.interactions;
                activeSessions[tabId].lastActivityTime = Date.now();
                chrome.storage.local.set({ activeSessions }, () => {
                    broadcastToDashboard();
                });
            }
            return;
        }

        if (message.action === 'saveJourney') {
            const priorityTag = message.data.isPriority ? ['Priority'] : [];
            const combinedTags = Array.from(new Set([...(message.data.tags || []), ...priorityTag]));
            
            const newJourney = {
                id: generateId(),
                title: message.data.title,
                url: message.data.url,
                favIconUrl: message.data.favIconUrl,
                category: message.data.category,
                timeoutSeconds: message.data.timeoutSeconds,
                status: 'interrupted',
                progressPct: activeSessions[sender.tab?.id]?.scrollPosition || 0,
                createdAt: new Date().toISOString(),
                lastActiveAt: new Date().toISOString(),
                scheduledFor: new Date(Date.now() + message.data.timeoutSeconds * 1000).toISOString(),
                tags: combinedTags
            };

            // Add to array and save in storage
            savedJourneys.push(newJourney);
            chrome.storage.sync.set({ savedJourneys }, () => {
                // Setup Inactivity Check Alarm
                chrome.alarms.create(`inactivity_${newJourney.id}`, {
                    delayInMinutes: message.data.timeoutSeconds / 60
                });
                
                // Sync with Supabase (if keys exist in storage)
                syncJourneyToSupabase(newJourney);
                broadcastToDashboard();
                sendResponse({ success: true, journey: newJourney });
            });
            return;
        }

        if (message.action === 'excludeDomain') {
            if (!excludedDomains.includes(message.domain)) {
                excludedDomains.push(message.domain);
                chrome.storage.sync.set({ excludedDomains }, () => {
                    sendResponse({ success: true });
                });
            } else {
                sendResponse({ success: true });
            }
            return;
        }

        if (message.action === 'saveCredentials') {
            chrome.storage.sync.set({
                supabaseUrl: message.url,
                supabaseKey: message.key
            }, () => {
                console.log("Credentials saved from internal messaging.");
                sendResponse({ success: true });
            });
            return;
        }

        if (message.action === 'settingsUpdated') {
            activeSessions = null;
            savedJourneys = null;
            excludedDomains = null;
            sendResponse({ success: true });
            return;
        }
    });
    return true; // Keep message channel open for async sendResponse
});

// 4. Inactivity alarm callback
chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name.startsWith('inactivity_')) {
        const journeyId = alarm.name.split('_')[1];
        chrome.storage.sync.get(['savedJourneys'], (result) => {
            const list = result.savedJourneys || [];
            const journey = list.find(j => j.id === journeyId);
            
            if (journey && journey.status === 'interrupted') {
                // Trigger notification warning
                chrome.notifications.create(`remind_${journeyId}`, {
                    type: 'basic',
                    iconUrl: journey.favIconUrl || 'icons/icon128.png',
                    title: 'ResumeFlow Alert',
                    message: `You paused your ${journey.category} journey midway: "${journey.title}"`,
                    buttons: [{ title: 'Resume Now' }, { title: 'Snooze' }],
                    priority: 2
                });
                
                // Record notification in DB
                createNotificationRecord(journey);
            }
        });
    }
});

// Click notifications to open tab and resolve
chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
    if (notificationId.startsWith('remind_')) {
        const journeyId = notificationId.split('_')[1];
        if (buttonIndex === 0) {
            // Resume Now
            ensureLoaded(() => {
                const journey = savedJourneys.find(j => j.id === journeyId);
                if (journey) {
                    chrome.tabs.create({ url: journey.url });
                    resumeJourney(journeyId);
                }
            });
        } else if (buttonIndex === 1) {
            // Snooze for 30 minutes
            chrome.alarms.create(`inactivity_${journeyId}`, {
                delayInMinutes: 30
            });
            chrome.notifications.clear(notificationId);
        }
    }
});

// 5. Intelligent tab behavior monitoring
function handleTabFocusShift(activeTabId) {
    // Suspend old tab tracking
    for (let tabId in activeSessions) {
        if (tabId != activeTabId && activeSessions[tabId].isTracking) {
            activeSessions[tabId].isTracking = false;
        }
    }

    // Initialize/resume focus tracking
    chrome.tabs.get(activeTabId, (tab) => {
        if (chrome.runtime.lastError || !tab || !tab.url || tab.url.startsWith('chrome://')) {
            chrome.storage.local.set({ activeSessions });
            return;
        }
        
        const domain = getDomain(tab.url);
        if (excludedDomains.includes(domain)) {
            chrome.storage.local.set({ activeSessions });
            return;
        }

        if (activeSessions[activeTabId]) {
            activeSessions[activeTabId].isTracking = true;
        } else {
            initializeTabSession(activeTabId, tab);
        }
        
        chrome.storage.local.set({ activeSessions }, () => {
            // Intelligent Resume Check: Did the user reopen a saved journey?
            checkForIntelligentResume(tab.url);
            broadcastToDashboard();
        });
    });
}

function handleTabUrlChange(tabId, tab) {
    const domain = getDomain(tab.url);
    if (excludedDomains.includes(domain)) return;

    if (activeSessions[tabId]) {
        saveSessionToHistory(tabId, activeSessions[tabId]);
    }
    initializeTabSession(tabId, tab);
    chrome.storage.local.set({ activeSessions }, () => {
        checkForIntelligentResume(tab.url);
        broadcastToDashboard();
    });
}

function initializeTabSession(tabId, tab) {
    const category = autoCategorize(tab.url);
    activeSessions[tabId] = {
        url: tab.url,
        title: tab.title,
        startTime: Date.now(),
        lastActivityTime: Date.now(),
        category: category,
        interactions: 0,
        scrollPosition: 0,
        isTracking: true
    };
}

// Auto categorization logic
function autoCategorize(url) {
    try {
        const host = new URL(url).hostname.toLowerCase();
        const path = new URL(url).pathname.toLowerCase();

        if (host.includes('youtube.com') && path.includes('watch')) {
            return CATEGORIES.LEARNING;
        }
        if (host.includes('github.com') || host.includes('stackoverflow.com') || host.includes('codepen.io') || host.includes('github.io')) {
            return CATEGORIES.CODING;
        }
        if (host.includes('docs.') || host.includes('developer.') || host.includes('git-scm.com') || path.includes('/docs/') || path.includes('/documentation/')) {
            return CATEGORIES.DOCUMENTATION;
        }
        if (host.includes('amazon.') || host.includes('ebay.') || host.includes('bestbuy.') || host.includes('shopify.com')) {
            return CATEGORIES.SHOPPING;
        }
    } catch (e) {
        // Fallback
    }
    return CATEGORIES.RESEARCH;
}

// Session relationship logic (clustering related tabs in time)
function checkForIntelligentResume(url) {
    const domain = getDomain(url);
    const match = savedJourneys.find(j => j.status === 'interrupted' && (getDomain(j.url) === domain || j.url === url));
    
    if (match) {
        console.log(`Intelligent Resume Detected: user returned to ${domain}. Auto-resolving alarm.`);
        resumeJourney(match.id);
    }
}

// Mark journey as resumed and cancel its alarm
function resumeJourney(journeyId) {
    const idx = savedJourneys.findIndex(j => j.id === journeyId);
    if (idx !== -1) {
        savedJourneys[idx].status = 'resumed';
        savedJourneys[idx].lastActiveAt = new Date().toISOString();
        chrome.storage.sync.set({ savedJourneys }, () => {
            chrome.alarms.clear(`inactivity_${journeyId}`);
            broadcastToDashboard();
            updateJourneyStatusOnSupabase(journeyId, 'resumed');
        });
    }
}

// Helpers
function getDomain(url) {
    try {
        return new URL(url).hostname;
    } catch (e) {
        return '';
    }
}

function formatDuration(seconds) {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
}

function calculateFocusScore(session, elapsed) {
    if (elapsed < 5) return 50;
    const idleTime = Math.round((Date.now() - session.lastActivityTime) / 1000);
    
    // Focus calculation: active interactions, low idle time, scroll engagement
    let score = 50;
    score += (session.interactions * 2);
    score -= (idleTime * 0.5);
    score += (session.scrollPosition * 0.2);
    
    return Math.max(10, Math.min(100, Math.round(score)));
}

function generateId() {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// 6. DB Sync Stubs (Connecting to local mock API or active Supabase)
function saveSessionToHistory(tabId, session) {
    const elapsed = Math.round((Date.now() - session.startTime) / 1000);
    if (elapsed < 10) return; // skip very short page visits

    chrome.storage.local.get(['sessionLogs'], (result) => {
        const logs = result.sessionLogs || [];
        logs.push({
            id: generateId(),
            url: session.url,
            title: session.title,
            category: session.category,
            durationSeconds: elapsed,
            scrollPosition: session.scrollPosition,
            interactions: session.interactions,
            createdAt: new Date().toISOString()
        });
        chrome.storage.local.set({ sessionLogs: logs });
    });
}

function syncJourneyToSupabase(journey) {
    chrome.storage.sync.get(['supabaseUrl', 'supabaseKey'], (cred) => {
        if (!cred.supabaseUrl || !cred.supabaseKey) return;
        
        const headers = {
            'apikey': cred.supabaseKey,
            'Authorization': `Bearer ${cred.supabaseKey}`,
            'Content-Type': 'application/json'
        };

        // Fetch categories to find matching category UUID
        fetch(`${cred.supabaseUrl}/rest/v1/categories?select=id,name`, { headers })
            .then(res => res.json())
            .then(categories => {
                const matchedCat = categories.find(c => c.name.toLowerCase() === journey.category.toLowerCase());
                const categoryId = matchedCat ? matchedCat.id : null;

                // Insert journey
                fetch(`${cred.supabaseUrl}/rest/v1/journeys`, {
                    method: 'POST',
                    headers: {
                        ...headers,
                        'Prefer': 'return=representation'
                    },
                    body: JSON.stringify({
                        title: journey.title,
                        start_url: journey.url,
                        status: journey.status,
                        progress_pct: journey.progressPct,
                        thumbnail_url: journey.favIconUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=300&auto=format&fit=crop',
                        last_active_at: journey.lastActiveAt,
                        category_id: categoryId,
                        tags: journey.tags || []
                    })
                })
                .then(res => res.json())
                .then(inserted => {
                    console.log("Supabase Journey Synced:", inserted);
                })
                .catch(err => console.error("Supabase Journey Sync Details Error:", err));
            })
            .catch(err => console.error("Supabase Category Fetch Error:", err));
    });
}

function updateJourneyStatusOnSupabase(journeyId, status) {
    chrome.storage.sync.get(['supabaseUrl', 'supabaseKey'], (cred) => {
        if (!cred.supabaseUrl || !cred.supabaseKey) return;
        
        fetch(`${cred.supabaseUrl}/rest/v1/journeys?id=eq.${journeyId}`, {
            method: 'PATCH',
            headers: {
                'apikey': cred.supabaseKey,
                'Authorization': `Bearer ${cred.supabaseKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status, last_active_at: new Date().toISOString() })
        }).catch(err => console.error("Supabase Status Update Failed:", err));
    });
}

function createNotificationRecord(journey) {
    chrome.storage.local.get(['notifications'], (result) => {
        const list = result.notifications || [];
        list.push({
            id: generateId(),
            journeyTitle: journey.title,
            message: `You paused your ${journey.category} journey midway: "${journey.title}"`,
            type: 'browser',
            sentAt: new Date().toISOString()
        });
        chrome.storage.local.set({ notifications: list });
    });
}

// 7. Externally connectable sync listener for Web app
chrome.runtime.onMessageExternal.addListener((message, sender, sendResponse) => {
    ensureLoaded(() => {
        if (message.action === 'syncCredentials') {
            chrome.storage.sync.set({
                supabaseUrl: message.url,
                supabaseKey: message.key
            }, () => {
                console.log("Credentials synchronized from Web dashboard external origin.");
                broadcastToDashboard();
                sendResponse({ success: true });
            });
            return;
        }

        if (message.action === 'getSavedData' || message.action === 'getAllData') {
            chrome.storage.sync.get(['supabaseUrl', 'supabaseKey'], (syncCred) => {
                chrome.storage.local.get(['sessionLogs'], (localResult) => {
                    const activeList = Object.keys(activeSessions || {}).map(tabId => ({
                        id: 'as-' + tabId,
                        tabId: parseInt(tabId),
                        tab_url: activeSessions[tabId].url,
                        tab_title: activeSessions[tabId].title,
                        startTime: activeSessions[tabId].startTime,
                        lastActivityTime: activeSessions[tabId].lastActivityTime,
                        category: activeSessions[tabId].category,
                        interactions: activeSessions[tabId].interactions,
                        scrollPosition: activeSessions[tabId].scrollPosition,
                        isTracking: activeSessions[tabId].isTracking,
                        created_at: new Date(activeSessions[tabId].startTime).toISOString()
                    }));

                    sendResponse({
                        savedJourneys: savedJourneys || [],
                        sessionLogs: (localResult && localResult.sessionLogs) || [],
                        activeSessions: activeList,
                        supabaseUrl: syncCred?.supabaseUrl || '',
                        supabaseKey: syncCred?.supabaseKey || ''
                    });
                });
            });
            return;
        }


        if (message.action === 'updateJourneys') {
            savedJourneys = message.journeys;
            chrome.storage.sync.set({ savedJourneys }, () => {
                broadcastToDashboard();
                sendResponse({ success: true });
            });
            return;
        }
    });
    return true; // async sendResponse
});

// Broadcast helper for real-time React dashboard sync
function broadcastToDashboard() {
    chrome.tabs.query({}, (tabs) => {
        if (chrome.runtime.lastError || !tabs || tabs.length === 0) return;

        // Filter tabs running ResumeFlow (localhost, 127.0.0.1, or custom ports)
        const dashboardTabs = tabs.filter(tab => {
            if (!tab.url) return false;
            return tab.url.includes('localhost:') || tab.url.includes('127.0.0.1:') || tab.url.includes('resumeflow');
        });

        if (dashboardTabs.length === 0) return;

        chrome.storage.local.get(['sessionLogs'], (localResult) => {
            if (chrome.runtime.lastError) return;

            const activeList = Object.keys(activeSessions || {}).map(tabId => ({
                id: 'as-' + tabId,
                tabId: parseInt(tabId),
                tab_url: activeSessions[tabId].url,
                tab_title: activeSessions[tabId].title,
                startTime: activeSessions[tabId].startTime,
                lastActivityTime: activeSessions[tabId].lastActivityTime,
                category: activeSessions[tabId].category,
                interactions: activeSessions[tabId].interactions,
                scrollPosition: activeSessions[tabId].scrollPosition,
                isTracking: activeSessions[tabId].isTracking,
                created_at: new Date(activeSessions[tabId].startTime).toISOString()
            }));

            const payload = {
                savedJourneys: savedJourneys || [],
                sessionLogs: (localResult && localResult.sessionLogs) || [],
                activeSessions: activeList
            };

            dashboardTabs.forEach(tab => {
                if (!tab.id) return;
                try {
                    chrome.tabs.sendMessage(tab.id, {
                        action: 'dashboardUpdate',
                        data: payload
                    }, () => {
                        // Suppress lastError if content script not present
                        if (chrome.runtime.lastError) {
                            // Intentionally ignored
                        }
                    });
                } catch {
                    // Suppress unhandled exceptions
                }
            });
        });
    });
}


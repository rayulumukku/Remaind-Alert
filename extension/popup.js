// ResumeFlow Extension Popup Controller

document.addEventListener('DOMContentLoaded', function () {
    let currentTab = null;
    let selectedTimeout = 7200; // default 2 hours in seconds
    let isPrioritySelected = false;

    const tabFavicon = document.getElementById('tabFavicon');
    const tabDomain = document.getElementById('tabDomain');
    const tabCategory = document.getElementById('tabCategory');
    const tabTitle = document.getElementById('tabTitle');
    const tabDuration = document.getElementById('tabDuration');
    const statusText = document.getElementById('statusText');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const saveJourneyBtn = document.getElementById('saveJourneyBtn');
    const presetBtns = document.querySelectorAll('.preset-btn');
    const customIntervalLink = document.getElementById('customInterval');
    const customIntervalToggle = document.getElementById('customIntervalToggle');
    const customIntervalRow = document.getElementById('customIntervalRow');
    const customMinutesInput = document.getElementById('customMinutesInput');
    const applyCustomBtn = document.getElementById('applyCustomBtn');
    const cancelCustomBtn = document.getElementById('cancelCustomBtn');
    const selectedIntervalLabel = document.getElementById('selectedIntervalLabel');

    // UI Buttons
    const btnResume = document.getElementById('btnResume');
    const btnImportant = document.getElementById('btnImportant');
    const btnIgnore = document.getElementById('btnIgnore');
    const notifyBtn = document.getElementById('notifyBtn');
    const settingsBtn = document.getElementById('settingsBtn');

    // Panels
    const notificationsPanel = document.getElementById('notificationsPanel');
    const settingsPanel = document.getElementById('settingsPanel');
    const closeNotificationsBtn = document.getElementById('closeNotificationsBtn');
    const closeSettingsBtn = document.getElementById('closeSettingsBtn');
    const notificationsList = document.getElementById('notificationsList');
    const settingsForm = document.getElementById('settingsForm');

    // Toast UI
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMsg');

    // 1. Get current active tab and initialize
    if (typeof chrome !== 'undefined' && chrome.tabs) {
        chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
            if (tabs && tabs[0]) {
                currentTab = tabs[0];
                updateTabUI(currentTab);
                
                // Request live stats from background service worker
                chrome.runtime.sendMessage({
                    action: 'getTabStats',
                    tabId: currentTab.id
                }, function (response) {
                    if (response) {
                        if (response.durationFormatted) {
                            tabDuration.innerText = `Active for ${response.durationFormatted}`;
                        }
                        if (response.category) {
                            tabCategory.innerText = response.category;
                            tabCategory.className = `tab-category cat-${response.category.toLowerCase()}`;
                        }
                        if (response.focusScore !== undefined) {
                            updateFocusRing(response.focusScore);
                        }
                    }
                });
            }
        });

        // Load saved inactivity limit on startup to match preset UI
        chrome.storage.sync.get(['inactivityLimit'], function (result) {
            if (result.inactivityLimit) {
                selectedTimeout = parseInt(result.inactivityLimit, 10);
                let matched = false;
                presetBtns.forEach(btn => {
                    const btnVal = parseInt(btn.getAttribute('data-value'), 10);
                    if (btnVal === selectedTimeout) {
                        btn.classList.add('active');
                        matched = true;
                    } else {
                        btn.classList.remove('active');
                    }
                });
                if (!matched) {
                    const mins = Math.round(selectedTimeout / 60);
                    if (customIntervalLink) {
                        customIntervalLink.innerText = `${mins} mins`;
                        customIntervalLink.style.color = '#25D162';
                    }
                    if (customIntervalToggle) {
                        customIntervalToggle.innerText = `${mins}m`;
                    }
                    if (selectedIntervalLabel) {
                        selectedIntervalLabel.innerText = `${mins}m`;
                    }
                }
            }
        });
    } else {
        // Mock data when running outside Chrome context (e.g. debugging page)
        tabDomain.innerText = "github.com";
        tabTitle.innerText = "Developer Workspace Mock Page";
        tabDuration.innerText = "Active for 12m 45s";
        updateFocusRing(82);
    }

    // 2. Set up Preset button handlers
    presetBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            presetBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedTimeout = parseInt(btn.getAttribute('data-value'), 10);
            
            // Reset custom interval text if clicked preset
            if (customIntervalLink) {
                customIntervalLink.innerText = "Custom...";
                customIntervalLink.style.color = 'var(--primary)';
            }
            if (customIntervalToggle) {
                customIntervalToggle.innerText = "Custom";
            }
            if (customIntervalRow) {
                customIntervalRow.classList.add('hidden');
            }
            if (selectedIntervalLabel) {
                const labelMap = { 1800: '30m', 3600: '1 hour', 7200: '2 hours', 86400: '24 hours' };
                selectedIntervalLabel.innerText = labelMap[selectedTimeout] || `${Math.round(selectedTimeout / 60)}m`;
            }
        });
    });

    // Custom Interval Controls (non-blocking inline UI replacing prompt)
    const toggleCustomRow = function (e) {
        if (e && typeof e.preventDefault === 'function') e.preventDefault();
        if (customIntervalRow) {
            customIntervalRow.classList.toggle('hidden');
            if (!customIntervalRow.classList.contains('hidden') && customMinutesInput) {
                customMinutesInput.focus();
            }
        }
    };

    if (customIntervalToggle) {
        customIntervalToggle.addEventListener('click', toggleCustomRow);
    }
    if (customIntervalLink) {
        customIntervalLink.addEventListener('click', toggleCustomRow);
    }

    const applyCustomTime = function () {
        if (!customMinutesInput) return;
        const mins = parseInt(customMinutesInput.value, 10);
        if (!isNaN(mins) && mins > 0) {
            selectedTimeout = mins * 60;
            presetBtns.forEach(b => b.classList.remove('active'));
            if (selectedIntervalLabel) {
                selectedIntervalLabel.innerText = `${mins}m`;
            }
            if (customIntervalToggle) {
                customIntervalToggle.innerText = `${mins}m`;
            }
            if (customIntervalLink) {
                customIntervalLink.innerText = `${mins} mins`;
                customIntervalLink.style.color = '#25D162';
            }
            if (customIntervalRow) {
                customIntervalRow.classList.add('hidden');
            }
            showToast(`Custom reminder set to ${mins} minutes.`);
        } else {
            showToast("Please enter a valid positive number.");
        }
    };

    if (applyCustomBtn) {
        applyCustomBtn.addEventListener('click', applyCustomTime);
    }
    if (customMinutesInput) {
        customMinutesInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') applyCustomTime();
            if (e.key === 'Escape' && customIntervalRow) customIntervalRow.classList.add('hidden');
        });
    }
    if (cancelCustomBtn) {
        cancelCustomBtn.addEventListener('click', function () {
            if (customIntervalRow) customIntervalRow.classList.add('hidden');
        });
    }

    function getTabScrollPosition(tabId, callback) {
        if (!tabId || typeof chrome === 'undefined' || !chrome.tabs || !chrome.tabs.sendMessage) {
            callback(0);
            return;
        }
        try {
            chrome.tabs.sendMessage(tabId, { action: 'getScrollPosition' }, function (response) {
                if (chrome.runtime.lastError || !response || typeof response.scrollPosition !== 'number') {
                    callback(0);
                } else {
                    callback(response.scrollPosition);
                }
            });
        } catch {
            callback(0);
        }
    }

    // 3. Save Journey handler
    saveJourneyBtn.addEventListener('click', function () {
        if (!currentTab) {
            showToast("No active tab to save.");
            return;
        }

        getTabScrollPosition(currentTab.id, function (scrollPct) {
            const clampedScroll = Math.min(100, Math.max(0, Math.round(Number(scrollPct) || 0)));
            const journeyData = {
                title: currentTab.title,
                url: currentTab.url,
                favIconUrl: currentTab.favIconUrl || '',
                category: tabCategory.innerText,
                timeoutSeconds: selectedTimeout,
                timestamp: Date.now(),
                isPriority: isPrioritySelected,
                tabId: currentTab.id,
                scrollPosition: clampedScroll,
                scroll_position: clampedScroll,
                progressPct: clampedScroll,
                progress_pct: clampedScroll
            };

            // Send to background service worker to store and register alarm
            if (typeof chrome !== 'undefined' && chrome.runtime) {
                chrome.runtime.sendMessage({
                    action: 'saveJourney',
                    data: journeyData
                }, function (response) {
                    if (response && response.success) {
                        showToast("Journey saved successfully!");
                    } else {
                        showToast("Saved to local offline queue.");
                    }
                });
            } else {
                showToast("Saved to simulated storage.");
            }
        });
    });

    // Secondary actions click handlers
    btnResume.addEventListener('click', function () {
        // Open SaaS Web App Dashboard
        if (typeof chrome !== 'undefined' && chrome.tabs) {
            chrome.tabs.create({ url: 'http://localhost:5173' });
        } else {
            showToast("Opening simulated Web Dashboard...");
        }
    });

    // Toggle priority tag
    btnImportant.addEventListener('click', function () {
        isPrioritySelected = !isPrioritySelected;
        if (isPrioritySelected) {
            btnImportant.classList.add('active');
            showToast("Marked as High Priority!");
        } else {
            btnImportant.classList.remove('active');
            showToast("Priority toggle cleared.");
        }
    });

    btnIgnore.addEventListener('click', function () {
        if (currentTab) {
            try {
                const domain = new URL(currentTab.url).hostname;
                if (typeof chrome !== 'undefined' && chrome.runtime) {
                    chrome.runtime.sendMessage({
                        action: 'excludeDomain',
                        domain: domain
                    }, function () {
                        showToast(`${domain} excluded from tracking.`);
                    });
                } else {
                    showToast(`${domain} excluded.`);
                }
            } catch (err) {
                showToast("Cannot exclude this page.");
            }
        }
    });

    // Settings Panel Toggle
    settingsBtn.addEventListener('click', function () {
        if (settingsPanel.classList.contains('open')) {
            settingsPanel.classList.remove('open');
        } else {
            notificationsPanel.classList.remove('open');
            
            // Load settings into inputs
            chrome.storage.sync.get(['supabaseUrl', 'supabaseKey', 'excludedDomains', 'inactivityLimit'], function (result) {
                document.getElementById('settingsSbUrl').value = result.supabaseUrl || '';
                document.getElementById('settingsSbKey').value = result.supabaseKey || '';
                document.getElementById('settingsInterval').value = result.inactivityLimit || '7200';
                
                const excluded = result.excludedDomains || [];
                document.getElementById('settingsExcluded').value = excluded.join(', ');
                
                settingsPanel.classList.add('open');
            });
        }
    });

    closeSettingsBtn.addEventListener('click', function () {
        settingsPanel.classList.remove('open');
    });

    // Save Settings Form
    settingsForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const url = document.getElementById('settingsSbUrl').value.trim();
        const key = document.getElementById('settingsSbKey').value.trim();
        const limit = document.getElementById('settingsInterval').value;
        const excludedStr = document.getElementById('settingsExcluded').value;
        
        const excluded = excludedStr.split(',')
            .map(d => d.trim().toLowerCase())
            .filter(d => d.length > 0);

        chrome.storage.sync.set({
            supabaseUrl: url,
            supabaseKey: key,
            inactivityLimit: limit,
            excludedDomains: excluded
        }, function () {
            // Update selected timeout locally
            selectedTimeout = parseInt(limit, 10);
            presetBtns.forEach(btn => {
                const btnVal = parseInt(btn.getAttribute('data-value'), 10);
                if (btnVal === selectedTimeout) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
            if (customIntervalLink) {
                customIntervalLink.innerText = "Custom...";
                customIntervalLink.style.color = 'var(--primary)';
            }
            if (customIntervalToggle) {
                customIntervalToggle.innerText = "Custom";
            }
            if (selectedIntervalLabel) {
                const labelMap = { 1800: '30m', 3600: '1 hour', 7200: '2 hours', 86400: '24 hours' };
                selectedIntervalLabel.innerText = labelMap[selectedTimeout] || `${Math.round(selectedTimeout / 60)}m`;
            }

            // Notify background script of settings change
            chrome.runtime.sendMessage({ action: 'settingsUpdated' }, function () {
                showToast("Configuration saved successfully!");
                settingsPanel.classList.remove('open');
            });
        });
    });

    // Notifications Panel Toggle
    notifyBtn.addEventListener('click', function () {
        if (notificationsPanel.classList.contains('open')) {
            notificationsPanel.classList.remove('open');
        } else {
            settingsPanel.classList.remove('open');
            loadNotifications();
        }
    });

    closeNotificationsBtn.addEventListener('click', function () {
        notificationsPanel.classList.remove('open');
    });

    // Load recent alerts from local notifications storage
    function loadNotifications() {
        chrome.storage.local.get(['notifications'], function (result) {
            const list = result.notifications || [];
            notificationsList.innerHTML = '';
            
            if (list.length === 0) {
                notificationsList.innerHTML = '<p class="empty-text">No recent inactivity alerts.</p>';
            } else {
                // Show latest first
                const sortedList = [...list].reverse();
                sortedList.forEach(notif => {
                    const item = document.createElement('div');
                    item.className = 'notification-item';
                    
                    const dateObj = new Date(notif.sentAt || notif.sent_at);
                    const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + 
                                  dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' });
                    
                    item.innerHTML = `
                        <p class="notification-msg">${escapeHtml(notif.message)}</p>
                        <div class="notification-meta">
                            <span class="notification-time">${timeStr}</span>
                            ${notif.journeyTitle ? `<a href="#" class="notification-action" data-title="${escapeHtml(notif.journeyTitle)}">Resume</a>` : ''}
                        </div>
                    `;
                    notificationsList.appendChild(item);
                });

                // Attach click handlers to Resume links
                notificationsList.querySelectorAll('.notification-action').forEach(link => {
                    link.addEventListener('click', function (e) {
                        e.preventDefault();
                        const title = link.getAttribute('data-title');
                        chrome.storage.sync.get(['savedJourneys'], function (result) {
                            const sj = result.savedJourneys || [];
                            const match = sj.find(j => j.title === title);
                            if (match) {
                                chrome.tabs.create({ url: match.url });
                                showToast(`Resuming: ${title}`);
                            } else {
                                showToast("Journey link no longer active.");
                            }
                        });
                    });
                });
            }
            notificationsPanel.classList.add('open');
        });
    }

    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/&/g, '&amp;')
                  .replace(/</g, '&lt;')
                  .replace(/>/g, '&gt;')
                  .replace(/"/g, '&quot;')
                  .replace(/'/g, '&#039;');
    }

    // Utility: Update Tab UI details
    function updateTabUI(tab) {
        if (!tab) return;
        try {
            const urlObj = new URL(tab.url);
            tabDomain.innerText = urlObj.hostname;
            tabFavicon.src = tab.favIconUrl || 'placeholder_favicon.png';
        } catch (e) {
            tabDomain.innerText = "New Tab";
            tabFavicon.src = 'placeholder_favicon.png';
        }
        tabTitle.innerText = tab.title || "Untitled Tab";
    }

    // Utility: Update Focus circle dashboard
    function updateFocusRing(score) {
        if (score < 30) {
            statusText.innerText = "Low Focus";
            statusText.style.color = "var(--error)";
        } else if (score < 70) {
            statusText.innerText = "Medium Focus";
            statusText.style.color = "var(--secondary)";
        } else {
            statusText.innerText = "High Focus";
            statusText.style.color = "var(--primary)";
        }
        progressText.innerText = `${score}%`;

        // Calculate strokeDashoffset based on radius 20 (perimeter 125.6)
        const offset = 125.6 - (score / 100 * 125.6);
        progressFill.style.strokeDashoffset = offset;
    }

    // Utility: Display toast banner
    function showToast(message) {
        toastMsg.innerText = message;
        toast.classList.add('show');
        setTimeout(function () {
            toast.classList.remove('show');
        }, 2200);
    }
});

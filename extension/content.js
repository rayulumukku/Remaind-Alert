// ResumeFlow Content Script - Engagement Tracker

(function () {
    let lastActivity = Date.now();
    let scrollPercentage = 0;
    let interactionCount = 0;
    let updateInterval = null;

    // Track scroll positions
    window.addEventListener('scroll', function () {
        lastActivity = Date.now();
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (docHeight > 0) {
            scrollPercentage = Math.round((window.scrollY / docHeight) * 100);
        }
    }, { passive: true });

    // Track user input interactions (clicks, keypresses)
    const recordInteraction = function () {
        lastActivity = Date.now();
        interactionCount++;
    };

    window.addEventListener('click', recordInteraction, { passive: true });
    window.addEventListener('keydown', recordInteraction, { passive: true });
    window.addEventListener('mousemove', throttle(recordInteraction, 2000), { passive: true });

    // Throttle helper
    function throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Set up reporting heartbeats to background service worker
    function startReporting() {
        if (updateInterval) clearInterval(updateInterval);
        
        updateInterval = setInterval(function () {
            const idleTimeSeconds = Math.round((Date.now() - lastActivity) / 1000);
            
            // Send update packet to background
            if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
                try {
                    chrome.runtime.sendMessage({
                        action: 'tabActivityHeartbeat',
                        scrollPosition: scrollPercentage,
                        interactions: interactionCount,
                        idleTimeSeconds: idleTimeSeconds
                    }, () => {
                        if (chrome.runtime.lastError) {
                            // Suppress context invalidation error when extension updates
                        }
                    });
                } catch {
                    // Suppress disconnected port error
                }
            }
        }, 10000); // report every 10 seconds
    }

    // Listen to custom sync events from the React web app page context
    window.addEventListener('RESUMEFLOW_SYNC_CREDS', function (event) {
        if (event.detail && typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
            try {
                chrome.runtime.sendMessage({
                    action: 'saveCredentials',
                    url: event.detail.url,
                    key: event.detail.key
                }, () => {
                    if (chrome.runtime.lastError) {
                        // Suppressed
                    }
                });
            } catch {
                // Suppressed
            }
        }
    });

    // Listen for live updates from background service worker and forward to page context
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
        try {
            chrome.runtime.onMessage.addListener(function (message) {
                if (message && message.action === 'dashboardUpdate') {
                    window.dispatchEvent(new CustomEvent('RESUMEFLOW_DASHBOARD_UPDATE', {
                        detail: message.data
                    }));
                }
            });
        } catch {
            // Suppressed
        }
    }

    startReporting();
})();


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
    });

    // Track user input interactions (clicks, keypresses)
    const recordInteraction = function () {
        lastActivity = Date.now();
        interactionCount++;
    };

    window.addEventListener('click', recordInteraction);
    window.addEventListener('keydown', recordInteraction);
    window.addEventListener('mousemove', throttle(recordInteraction, 2000));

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
        }
    }

    // Set up reporting heartbeats to background service worker
    function startReporting() {
        if (updateInterval) clearInterval(updateInterval);
        
        updateInterval = setInterval(function () {
            const idleTimeSeconds = Math.round((Date.now() - lastActivity) / 1000);
            
            // Send update packet to background
            if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
                chrome.runtime.sendMessage({
                    action: 'tabActivityHeartbeat',
                    scrollPosition: scrollPercentage,
                    interactions: interactionCount,
                    idleTimeSeconds: idleTimeSeconds
                });
            }
        }, 10000); // report every 10 seconds
    }

    // Listen to custom sync events from the React web app page context
    window.addEventListener('RESUMEFLOW_SYNC_CREDS', function (event) {
        if (event.detail && typeof chrome !== 'undefined' && chrome.runtime) {
            chrome.runtime.sendMessage({
                action: 'saveCredentials',
                url: event.detail.url,
                key: event.detail.key
            });
        }
    });

    // Listen for live updates from background service worker and forward to page context
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
        chrome.runtime.onMessage.addListener(function (message) {
            if (message.action === 'dashboardUpdate') {
                window.dispatchEvent(new CustomEvent('RESUMEFLOW_DASHBOARD_UPDATE', {
                    detail: message.data
                }));
            }
        });
    }

    startReporting();
})();

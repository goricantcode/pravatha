// Pravatha Sidekick Background Service Worker
chrome.runtime.onInstalled.addListener(() => {
    console.log("DesiLink Sidekick Extension Installed.");
});

// Handle messages from Popup or Content Scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "OPEN_HUB") {
        chrome.tabs.create({ url: "http://localhost:3000" });
    }
    
    if (request.action === "EXECUTE_COMMAND") {
        const { command } = request;
        console.log("Executing background command:", command);
        
        switch (command) {
            case "NEW_TAB":
                chrome.tabs.create({ active: true });
                break;
            case "OPEN_TWITTER":
                chrome.tabs.create({ url: "https://twitter.com" });
                break;
            case "OPEN_GMAIL":
                chrome.tabs.create({ url: "https://mail.google.com" });
                break;
            case "CLOSE_TAB":
                chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                    if (tabs[0]) chrome.tabs.remove(tabs[0].id);
                });
                break;
        }
    }
});

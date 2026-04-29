// Pravatha Sidekick Background Service Worker
chrome.runtime.onInstalled.addListener(() => {
    console.log("DesiLink Sidekick Extension Installed.");
});

// Handle messages from Popup or Content Scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "OPEN_HUB") {
        chrome.tabs.create({ url: "http://localhost:3000" });
    }
});

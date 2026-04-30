// Pravatha Sidekick Content Script
console.log("Pravatha Sidekick is active and watching...");

// 1. Detect Screen Context
function getContext() {
    const url = window.location.href;
    if (url.includes("twitter.com") || url.includes("x.com")) {
        return "Twitter";
    }
    if (url.includes("mail.google.com")) {
        return "Gmail";
    }
    if (url.includes("docs.google.com")) {
        return "Google Docs";
    }
    
    // Check for general forms
    const inputs = document.querySelectorAll('input, textarea');
    if (inputs.length > 3) {
        return "Form Detected";
    }
    
    return "General Browsing";
}

// 2. Listen for messages from Popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "GET_CONTEXT") {
        sendResponse({ context: getContext() });
    }
    
    if (request.action === "EXECUTE_UI_COMMAND") {
        const { command } = request;
        if (command === "SCROLL_DOWN") {
            window.scrollBy({ top: 500, behavior: 'smooth' });
        }
        if (command === "SCROLL_UP") {
            window.scrollBy({ top: -500, behavior: 'smooth' });
        }
        sendResponse({ status: "success" });
    }

    if (request.action === "INJECT_TEXT") {
        injectTextIntoActiveField(request.text);
        sendResponse({ status: "success" });
    }
});

// 3. Smart Injection Logic
function injectTextIntoActiveField(text) {
    const activeElement = document.activeElement;
    
    if (activeElement && (activeElement.tagName === "TEXTAREA" || activeElement.tagName === "INPUT" || activeElement.isContentEditable)) {
        
        if (activeElement.isContentEditable) {
            // For Google Docs/Rich Text Editors
            activeElement.innerText += text;
        } else {
            // For standard Twitter/Gmail boxes
            const start = activeElement.selectionStart;
            const end = activeElement.selectionEnd;
            const originalValue = activeElement.value;
            
            activeElement.value = originalValue.substring(0, start) + text + originalValue.substring(end);
            
            // Move cursor to end of injected text
            activeElement.selectionStart = activeElement.selectionEnd = start + text.length;
        }
        
        // Trigger 'input' event so the website knows text has changed
        activeElement.dispatchEvent(new Event('input', { bubbles: true }));
        console.log("Pravatha injected text successfully.");
    } else {
        alert("Please click inside a text box or tweet field first!");
    }
}

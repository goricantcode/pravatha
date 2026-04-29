// Pravatha Permissions Script
const log = document.getElementById('error-log');
document.getElementById('request-btn').addEventListener('click', async () => {
    log.textContent = "Requesting... please check the top-left of your browser.";
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        log.textContent = "Success! Closing in 1 second...";
        log.style.color = "#166534";
        setTimeout(() => window.close(), 1000);
    } catch (err) {
        console.error(err);
        log.textContent = "Error: " + err.message + ". Try clicking the 'Lock' icon in your URL bar and enabling 'Microphone' manually.";
    }
});

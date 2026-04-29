// Pravatha Sidekick Popup Logic
const API_URL = "http://localhost:5000/transcribe";

const micBtn = document.getElementById('mic-btn');
const langSelect = document.getElementById('language');
const contextBadge = document.getElementById('context-badge');
const healthStatus = document.getElementById('health-status');
const resultCard = document.getElementById('result-card');
const transcriptionText = document.getElementById('transcription-text');
const injectBtn = document.getElementById('inject-btn');

let mediaRecorder;
let audioChunks = [];
let isRecording = false;

// 1. Initial Setup: Get Context from Page
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: "GET_CONTEXT" }, (response) => {
        if (response && response.context) {
            contextBadge.textContent = response.context;
            contextBadge.classList.add('status-active');
        }
    });
});

// 2. Check API Health
fetch("http://localhost:5000/health")
    .then(r => r.json())
    .then(data => {
        if (data.status === "healthy") {
            healthStatus.textContent = "API: Online";
            healthStatus.style.color = "#166534";
        }
    })
    .catch(() => {
        healthStatus.textContent = "API: Offline (Run app.py)";
        healthStatus.style.color = "#991b1b";
    });

// 3. Recording Logic
micBtn.addEventListener('click', async () => {
    if (!isRecording) {
        startRecording();
    } else {
        stopRecording();
    }
});

async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        audioChunks = [];

        mediaRecorder.ondataavailable = (event) => {
            audioChunks.push(event.data);
        };

        mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
            processAudio(audioBlob);
        };

        mediaRecorder.start();
        isRecording = true;
        micBtn.classList.add('recording');
    } catch (err) {
        alert("Error: Microphone access denied.");
    }
}

function stopRecording() {
    mediaRecorder.stop();
    isRecording = false;
    micBtn.classList.remove('recording');
    micBtn.innerHTML = "Processing...";
}

// 4. Send to Flask API
async function processAudio(blob) {
    const formData = new FormData();
    formData.append('file', blob, 'recording.wav');
    formData.append('language', langSelect.value);

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            body: formData
        });
        const data = await response.json();
        
        if (data.transcription) {
            showResult(data.transcription);
        } else {
            alert("Error: " + (data.error || "Could not transcribe."));
        }
    } catch (err) {
        alert("Error: Backend API not reachable. Is app.py running?");
    } finally {
        micBtn.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>`;
    }
}

function showResult(text) {
    resultCard.style.display = "block";
    transcriptionText.textContent = text;
}

// 5. Inject into Page
injectBtn.addEventListener('click', () => {
    const text = transcriptionText.textContent;
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        chrome.tabs.sendMessage(tabs[0].id, { action: "INJECT_TEXT", text: text });
    });
});

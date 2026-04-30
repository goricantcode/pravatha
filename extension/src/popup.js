// Pravatha Sidekick Popup Logic - Upgraded with Browser-Side WAV Conversion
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

// 1. Initial Setup: Get Context
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0] && tabs[0].url.startsWith('http')) {
        chrome.tabs.sendMessage(tabs[0].id, { action: "GET_CONTEXT" }, (response) => {
            if (chrome.runtime.lastError) {
                contextBadge.textContent = "General";
                return;
            }
            if (response && response.context) {
                contextBadge.textContent = response.context;
                contextBadge.classList.add('status-active');
            }
        });
    } else {
        contextBadge.textContent = "Browser Page";
    }
});

// 2. API Health Check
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
            if (event.data.size > 0) audioChunks.push(event.data);
        };

        mediaRecorder.onstop = async () => {
            const webmBlob = new Blob(audioChunks, { type: 'audio/webm' });
            // Convert WebM to true WAV before sending
            const wavBlob = await convertToWav(webmBlob);
            processAudio(wavBlob);
        };

        mediaRecorder.start();
        isRecording = true;
        micBtn.classList.add('recording');
    } catch (err) {
        chrome.tabs.create({ url: chrome.runtime.getURL("public/permissions.html") });
    }
}

function stopRecording() {
    if (mediaRecorder && isRecording) {
        mediaRecorder.stop();
        isRecording = false;
        micBtn.classList.remove('recording');
        micBtn.innerHTML = "<span>Encoding...</span>";
    }
}

// 4. Browser-Side WAV Converter (The "Magic" part)
async function convertToWav(blob) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
    const arrayBuffer = await blob.arrayBuffer();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
    
    const wavBuffer = audioBufferToWav(audioBuffer);
    return new Blob([wavBuffer], { type: 'audio/wav' });
}

function audioBufferToWav(buffer) {
    const numOfChan = buffer.numberOfChannels;
    
    // NEW: Normalize the buffer to the maximum peak before encoding
    for (let channel = 0; channel < numOfChan; channel++) {
        const data = buffer.getChannelData(channel);
        let max = 0;
        for (let i = 0; i < data.length; i++) {
            if (Math.abs(data[i]) > max) max = Math.abs(data[i]);
        }
        if (max > 0) {
            for (let i = 0; i < data.length; i++) data[i] = data[i] / max;
        }
    }

    const length = buffer.length * numOfChan * 2 + 44;
    const outBuffer = new ArrayBuffer(length);
    const view = new DataView(outBuffer);
    const channels = [];
    let i, sample, offset = 0, pos = 0;

    // write WAVE header
    setUint32(0x46464952);                         // "RIFF"
    setUint32(length - 8);                         // file length - 8
    setUint32(0x45564157);                         // "WAVE"
    setUint32(0x20746d66);                         // "fmt " chunk
    setUint32(16);                                 // length = 16
    setUint16(1);                                  // PCM (uncompressed)
    setUint16(numOfChan);
    setUint32(buffer.sampleRate);
    setUint32(buffer.sampleRate * 2 * numOfChan);  // avg. bytes/sec
    setUint16(numOfChan * 2);                      // block-align
    setUint16(16);                                 // 16-bit
    setUint32(0x61746164);                         // "data" - chunk
    setUint32(length - pos - 4);                   // chunk length

    for(i = 0; i < buffer.numberOfChannels; i++)
        channels.push(buffer.getChannelData(i));

    while(pos < length) {
        for(i = 0; i < numOfChan; i++) {           // interleave channels
            sample = Math.max(-1, Math.min(1, channels[i][offset])); // clamp
            sample = (sample < 0 ? sample * 0x8000 : sample * 0x7FFF) | 0; // scale to 16-bit signed int
            view.setInt16(pos, sample, true);      // write 16-bit sample
            pos += 2;
        }
        offset++;
    }

    return outBuffer;

    function setUint16(data) {
        view.setUint16(pos, data, true);
        pos += 2;
    }
    function setUint32(data) {
        view.setUint32(pos, data, true);
        pos += 4;
    }
}

async function processAudio(blob) {
    const formData = new FormData();
    formData.append('file', blob, 'recording.wav');
    formData.append('language', langSelect.value);

    try {
        micBtn.innerHTML = "<span>Transcribing...</span>";
        const response = await fetch(API_URL, {
            method: 'POST',
            body: formData
        });
        const data = await response.json();
        
        if (response.ok && data.transcription) {
            // Use Gemini's detected command if available, otherwise fallback to local detection
            const serverCommand = data.command;
            showResult(data.transcription, serverCommand);
        } else {
            alert("Transcription failed: " + (data.error || "Unknown error"));
        }
    } catch (err) {
        alert("Connection Error: Is app.py running?");
    } finally {
        micBtn.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>`;
    }
}

function showResult(text, serverCommand = null) {
    // If Gemini detected a command, use it. Otherwise, use local fuzzy matching.
    const command = serverCommand || detectCommand(text);
    
    if (command) {
        contextBadge.textContent = "Command!";
        contextBadge.classList.add('status-active');
        transcriptionText.innerHTML = `<span style="color: #6366f1; font-weight: bold;">[Action]</span> ${text}`;
        executeVoiceCommand(command);
    } else {
        transcriptionText.textContent = text;
    }
    resultCard.style.display = "block";
}

function executeVoiceCommand(command) {
    if (["SCROLL_DOWN", "SCROLL_UP"].includes(command)) {
        // UI Level Commands
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0] && tabs[0].url.startsWith('http')) {
                chrome.tabs.sendMessage(tabs[0].id, { action: "EXECUTE_UI_COMMAND", command: command });
            }
        });
    } else {
        // Browser Level Commands
        chrome.runtime.sendMessage({ action: "EXECUTE_COMMAND", command: command });
    }
    
    // Auto-hide popup after 1s for seamless command feel
    setTimeout(() => window.close(), 1000);
}

injectBtn.addEventListener('click', () => {
    const text = transcriptionText.textContent;
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0] && tabs[0].url.startsWith('http')) {
            chrome.tabs.sendMessage(tabs[0].id, { action: "INJECT_TEXT", text: text }, (response) => {
                if (chrome.runtime.lastError) {
                    alert("Click inside a text box first!");
                }
            });
        }
    });
});

// 6. Debug / Quick Test Buttons
document.querySelectorAll('.debug-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-cmd');
        console.log("Debug Trigger:", cmd);
        executeVoiceCommand(cmd);
    });
});

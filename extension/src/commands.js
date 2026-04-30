// Pravatha Voice Command Dictionary
const COMMAND_MAP = {
    // 1. OPEN NEW TAB
    "NEW_TAB": [
        // Bhojpuri
        "नया टैब खोल", "नया टैब खोलीं", "नया टैब",
        // Maithili
        "नया टैब खोलू", "नया टैब खोलब",
        // Assamese
        "নতুন টেব খোলক", "নতুন টেব এটা খোলক", "নতুন টেব"
    ],
    // 2. OPEN TWITTER
    "OPEN_TWITTER": [
        "ट्विटर खोलीं", "ट्विटर खोलू", "টুইটাৰ খোলক", "ट्विटर खोल", "টুইটাৰ"
    ],
    // 3. OPEN GMAIL
    "OPEN_GMAIL": [
        "मेल खोलीं", "मेल खोलू", "মেইল খোলক", "जीमेल खोल", "মেইল"
    ],
    // 4. SCROLL DOWN
    "SCROLL_DOWN": [
        "नीचे जा", "नीचे जाऊ", "तलলৈ যাওক", "नीचे", "तलলৈ"
    ],
    // 5. SCROLL UP
    "SCROLL_UP": [
        "ऊपर जा", "ऊपर जाऊ", "ওপৰলৈ যাওক", "ऊपर", "ওপৰলৈ"
    ],
    // 6. CLOSE TAB
    "CLOSE_TAB": [
        "टैब बंद करा", "टैब बंद करू", "টেবটো বন্ধ কৰক", "बंद करा", "বন্ধ কৰক"
    ]
};

/**
 * Detects if a transcription matches a known command
 * Uses fuzzy matching for common STT errors
 * @param {string} text The transcribed text
 * @returns {string|null} The command key or null
 */
function detectCommand(text) {
    if (!text) return null;
    const cleanText = text.trim();
    
    // Fuzzy mapping for common misinterpretations
    const normalizedText = cleanText
        .replace(/होला/g, 'खोल')
        .replace(/खोला/g, 'खोल')
        .replace(/खोलि/g, 'खोल')
        .replace(/टैप/g, 'टैब');

    for (const [command, phrases] of Object.entries(COMMAND_MAP)) {
        if (phrases.some(p => normalizedText.includes(p))) {
            return command;
        }
    }
    return null;
}

// Support for both module and non-module environments
if (typeof module !== 'undefined') {
    module.exports = { detectCommand };
}

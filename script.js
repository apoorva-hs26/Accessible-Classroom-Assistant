
// =====================================
// ACCESSIBLE CLASSROOM ASSISTANT
// JavaScript Functionality
// =====================================


// 1. LIVE CAPTIONS

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const clearCaptionBtn = document.getElementById("clearCaptionBtn");
const captionOutput = document.getElementById("captionOutput");
const micStatus = document.getElementById("micStatus");
const language = document.getElementById("language");

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let finalTranscript = "";
let isListening = false;
stopBtn.disabled = true;

if (SpeechRecognition) {

    recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language.value;

    recognition.onstart = function () {
        isListening = true;
        micStatus.textContent = "Listening...";
        startBtn.disabled = true;
        stopBtn.disabled = false;
    };

    recognition.onresult = function (event) {

        let temporaryTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {

            const transcript = event.results[i][0].transcript;

            if (event.results[i].isFinal) {
                finalTranscript += transcript + " ";
            } else {
                temporaryTranscript += transcript;
            }
        }

        captionOutput.textContent =
            finalTranscript + temporaryTranscript;
    };

    recognition.onerror = function (event) {

        micStatus.textContent = "Error: " + event.error;

        if (event.error === "not-allowed" ||
            event.error === "service-not-allowed") {
            stopRecognition();
        }
    };

    recognition.onend = function () {

        isListening = false;
        startBtn.disabled = false;
        stopBtn.disabled = true;

        if (micStatus.textContent === "Listening...") {
            micStatus.textContent = "Stopped";
        }
    };

    startBtn.addEventListener("click", function () {

        if (!recognition || isListening) return;

        recognition.lang = language.value;

        try {
            recognition.start();
        } catch (error) {
            micStatus.textContent = "Please try again.";
        }
    });

    stopBtn.addEventListener("click", function () {
        stopRecognition();
    });

    function stopRecognition() {
        if (recognition && isListening) {
            recognition.stop();
        }
    }

    language.addEventListener("change", function () {
        if (isListening) {
            stopRecognition();
            micStatus.textContent = "Language changed. Start again.";
        }
    });

} else {

    startBtn.disabled = true;
    stopBtn.disabled = true;

    micStatus.textContent = "Speech recognition unavailable";

    captionOutput.textContent =
        "Your browser does not support speech recognition. " +
        "Please try a supported browser or use the other learning tools.";
}


// Clear captions

clearCaptionBtn.addEventListener("click", function () {

    if (isListening) {
        stopRecognition();
    }

    finalTranscript = "";
    captionOutput.textContent =
        "Your live captions will appear here...";

    micStatus.textContent = "Not Started";
});


// =====================================
// 2. TEXT TO SPEECH
// =====================================

const speechText = document.getElementById("speechText");
const speakBtn = document.getElementById("speakBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const cancelBtn = document.getElementById("cancelBtn");
const voiceRate = document.getElementById("voiceRate");
const speechStatus = document.getElementById("speechStatus");

speakBtn.addEventListener("click", function () {

    const text = speechText.value.trim();

    if (text === "") {
        speechStatus.textContent = "Please enter some text first.";
        return;
    }

    if (!("speechSynthesis" in window)) {
        speechStatus.textContent =
            "Text-to-speech is not supported in this browser.";
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.rate = Number(voiceRate.value);
    speech.lang = language.value;

    speech.onstart = function () {
        speechStatus.textContent = "Reading your text...";
    };

    speech.onend = function () {
        speechStatus.textContent = "Reading completed.";
    };

    speech.onerror = function () {
        speechStatus.textContent = "Unable to read the text.";
    };

    window.speechSynthesis.speak(speech);
});

pauseBtn.addEventListener("click", function () {

    if ("speechSynthesis" in window &&
        window.speechSynthesis.speaking) {

        window.speechSynthesis.pause();
        speechStatus.textContent = "Speech paused.";
    }
});

resumeBtn.addEventListener("click", function () {

    if ("speechSynthesis" in window &&
        window.speechSynthesis.paused) {

        window.speechSynthesis.resume();
        speechStatus.textContent = "Speech resumed.";
    }
});

cancelBtn.addEventListener("click", function () {

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        speechStatus.textContent = "Speech stopped.";
    }
});


// =====================================
// 3. SIMPLIFIED LECTURE SUMMARY
// =====================================

const lectureText = document.getElementById("lectureText");
const summaryBtn = document.getElementById("summaryBtn");
const clearSummaryBtn = document.getElementById("clearSummaryBtn");
const summaryOutput = document.getElementById("summaryOutput");
const downloadBtn = document.getElementById("downloadBtn");

let currentSummary = "";

summaryBtn.addEventListener("click", function () {

    const text = lectureText.value.trim();

    if (text === "") {
        summaryOutput.textContent =
            "Please enter lecture notes first.";
        currentSummary = "";
        return;
    }

    // Divide the lecture into sentences

    const sentences = text
        .replace(/\n+/g, " ")
        .match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];

    // Remove empty sentences

    const cleanSentences = sentences
        .map(sentence => sentence.trim())
        .filter(sentence => sentence.length > 0);

    // Select up to three main sentences

    const importantSentences = cleanSentences.slice(0, 3);

    // Replace some difficult words with simpler words

    const simpleWords = {
        "utilize": "use",
        "approximately": "about",
        "demonstrate": "show",
        "commence": "start",
        "terminate": "end",
        "sufficient": "enough",
        "numerous": "many",
        "purchase": "buy",
        "assist": "help",
        "require": "need",
        "individuals": "people",
        "comprehend": "understand",
        "obtain": "get",
        "additional": "extra",
        "fundamental": "basic"
    };

    const simplifiedPoints = importantSentences.map(sentence => {

        let simpleSentence = sentence;

        Object.keys(simpleWords).forEach(word => {

            const pattern = new RegExp("\\b" + word + "\\b", "gi");

            simpleSentence = simpleSentence.replace(
                pattern,
                simpleWords[word]
            );
        });

        return simpleSentence;
    });

    // Show summary

    summaryOutput.innerHTML = "";

    const heading = document.createElement("p");
    heading.textContent = "Main points from your lecture:";
    summaryOutput.appendChild(heading);

    const list = document.createElement("ul");

    simplifiedPoints.forEach(point => {

        const item = document.createElement("li");
        item.textContent = point;

        list.appendChild(item);
    });

    summaryOutput.appendChild(list);

    currentSummary = simplifiedPoints
        .map((point, index) => (index + 1) + ". " + point)
        .join("\n");

    if (cleanSentences.length > 3) {
        const note = document.createElement("p");
        note.textContent =
            "Note: This basic summary selects the first three sentences. " +
            "Check the original notes for other important information.";

        note.className = "help-text";
        summaryOutput.appendChild(note);
    }
});


// Clear summary

clearSummaryBtn.addEventListener("click", function () {

    lectureText.value = "";
    summaryOutput.textContent =
        "Your simplified summary will appear here.";

    currentSummary = "";
});


// =====================================
// 4. DOWNLOAD LECTURE NOTES
// =====================================

downloadBtn.addEventListener("click", function () {

    const originalNotes = lectureText.value.trim();

    const captions = finalTranscript.trim();

    if (!originalNotes && !captions && !currentSummary) {
        alert("There are no notes to download!");
        return;
    }

    const content =
        "ACCESSIBLE CLASSROOM ASSISTANT\n\n" +
        "LIVE CAPTIONS:\n" + (captions || "No captions") +
        "\n\nORIGINAL LECTURE NOTES:\n" + (originalNotes || "No notes") +
        "\n\nSIMPLIFIED SUMMARY:\n" + (currentSummary || "No summary");

    const file = new Blob([content], {
        type: "text/plain"
    });

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Lecture-Notes.txt";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
});


// =====================================
// 5. ACCESSIBILITY SETTINGS
// =====================================

let fontSize = 16;

const increaseFont = document.getElementById("increaseFont");
const decreaseFont = document.getElementById("decreaseFont");
const resetFont = document.getElementById("resetFont");
const contrastBtn = document.getElementById("contrastBtn");

function updateFontSize() {
    document.body.style.fontSize = fontSize + "px";
}

increaseFont.addEventListener("click", function () {

    if (fontSize < 26) {
        fontSize += 2;
        updateFontSize();
    }
});

decreaseFont.addEventListener("click", function () {

    if (fontSize > 12) {
        fontSize -= 2;
        updateFontSize();
    }
});

resetFont.addEventListener("click", function () {

    fontSize = 16;
    updateFontSize();
});


// High contrast mode

contrastBtn.addEventListener("click", function () {

    document.body.classList.toggle("high-contrast");

    const enabled =
        document.body.classList.contains("high-contrast");

    contrastBtn.textContent =
        enabled ? "◐ Normal Contrast" : "◐ Contrast";

    contrastBtn.setAttribute("aria-pressed", String(enabled));
});


// =====================================
// 6. APPLICATION READY
// =====================================

console.log("Accessible Classroom Assistant loaded successfully!");

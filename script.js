/*
====================================
AI Speech Studio
====================================
*/

const textInput = document.getElementById("textInput");

const voiceSelect = document.getElementById("voiceSelect");

const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const stopBtn = document.getElementById("stopBtn");

const micBtn = document.getElementById("micBtn");

const summarizeBtn = document.getElementById("summarizeBtn");

const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");

const wordCount = document.getElementById("wordCount");
const charCount = document.getElementById("charCount");

const originalText = document.getElementById("originalText");
const summaryText = document.getElementById("summaryText");

const statusText = document.getElementById("status");

let voices = [];
let utterance;

/*
====================================
WORD + CHARACTER COUNT
====================================
*/

textInput.addEventListener("input", () => {

    const text = textInput.value.trim();

    const words =
        text.length === 0
        ? 0
        : text.split(/\s+/).length;

    wordCount.textContent =
        `Words: ${words}`;

    charCount.textContent =
        `Characters: ${text.length}`;
});

/*
====================================
VOICE LOADING
====================================
*/

function loadVoices(){

    voices =
        speechSynthesis.getVoices();

    voiceSelect.innerHTML = "";

    voices.forEach((voice,index)=>{

        const option =
            document.createElement("option");

        option.value = index;

        option.textContent =
            `${voice.name} (${voice.lang})`;

        voiceSelect.appendChild(option);
    });
}

speechSynthesis.onvoiceschanged =
    loadVoices;

loadVoices();

/*
====================================
TEXT TO SPEECH
====================================
*/

playBtn.addEventListener("click", ()=>{

    speechSynthesis.cancel();

    utterance =
        new SpeechSynthesisUtterance(
            textInput.value
        );

    utterance.voice =
        voices[
            voiceSelect.value
        ];

    utterance.rate =
        document.getElementById("rate").value;

    utterance.pitch =
        document.getElementById("pitch").value;

    speechSynthesis.speak(
        utterance
    );
});

pauseBtn.addEventListener(
    "click",
    ()=>speechSynthesis.pause()
);

resumeBtn.addEventListener(
    "click",
    ()=>speechSynthesis.resume()
);

stopBtn.addEventListener(
    "click",
    ()=>speechSynthesis.cancel()
);

/*
====================================
SPEECH TO TEXT
====================================
*/

const SpeechRecognition =
window.SpeechRecognition ||
window.webkitSpeechRecognition;

if(SpeechRecognition){

    const recognition =
        new SpeechRecognition();

    recognition.continuous = true;

    recognition.interimResults = true;

    recognition.lang = "en-US";

    micBtn.addEventListener("click", ()=>{

        recognition.start();

        statusText.textContent =
            "🎤 Listening...";
    });

    recognition.onresult =
    function(event){

        let transcript = "";

        for(
            let i=0;
            i<event.results.length;
            i++
        ){

            transcript +=
                event.results[i][0]
                .transcript;
        }

        textInput.value =
            transcript;

        textInput.dispatchEvent(
            new Event("input")
        );
    };

    recognition.onend = ()=>{

        statusText.textContent =
            "Microphone Stopped";
    };

}else{

    statusText.textContent =
        "Speech Recognition Not Supported";
}

/*
====================================
COPY TEXT
====================================
*/

copyBtn.addEventListener(
    "click",
    async ()=>{

        await navigator.clipboard.writeText(
            textInput.value
        );

        alert("Copied!");
    }
);

/*
====================================
DOWNLOAD TXT
====================================
*/

downloadBtn.addEventListener(
    "click",
    ()=>{

        const blob =
            new Blob(
                [textInput.value],
                {type:"text/plain"}
            );

        const a =
            document.createElement("a");

        a.href =
            URL.createObjectURL(blob);

        a.download =
            "transcript.txt";

        a.click();
    }
);

/*
====================================
AI SUMMARIZATION
====================================

Uses Hugging Face Inference API

Get FREE token:
https://huggingface.co/settings/tokens

Replace YOUR_API_KEY below.
====================================
*/

summarizeBtn.addEventListener(
    "click",
    summarizeText
);

async function summarizeText(){

    const text =
        textInput.value;

    if(!text){
        alert("Enter text first");
        return;
    }

    originalText.textContent =
        text;

    summaryText.textContent =
        "Generating summary...";

    try{

        const response =
            await fetch(
                "https://api-inference.huggingface.co/models/facebook/bart-large-cnn",
                {
                    method:"POST",
                    headers:{
                        "Authorization":
                        "Bearer YOUR_API_KEY",
                        "Content-Type":
                        "application/json"
                    },
                    body:JSON.stringify({
                        inputs:text
                    })
                }
            );

        const data =
            await response.json();

        if(data[0]?.summary_text){

            summaryText.textContent =
                data[0].summary_text;

        }else{

            summaryText.textContent =
                JSON.stringify(
                    data,
                    null,
                    2
                );
        }

    }catch(error){

        summaryText.textContent =
            "Error generating summary.";

        console.error(error);
    }
}
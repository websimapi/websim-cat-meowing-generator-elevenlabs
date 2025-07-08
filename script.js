class CatMeowingGenerator {
    constructor() {
        this.apiKey = '';
        this.voices = [];
        this.history = [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadVoices();
    }

    bindEvents() {
        const apiKeyInput = document.getElementById('apiKey');
        const generateBtn = document.getElementById('generateBtn');
        const downloadBtn = document.getElementById('downloadBtn');

        apiKeyInput.addEventListener('change', (e) => {
            this.apiKey = e.target.value;
            if (this.apiKey) {
                this.loadVoices();
            }
        });

        generateBtn.addEventListener('click', () => {
            this.generateAudio();
        });

        downloadBtn.addEventListener('click', () => {
            this.downloadAudio();
        });
    }

    async loadVoices() {
        if (!this.apiKey) {
            return;
        }

        try {
            const response = await fetch('https://api.elevenlabs.io/v1/voices', {
                headers: {
                    'xi-api-key': this.apiKey
                }
            });

            if (!response.ok) {
                throw new Error('Failed to load voices');
            }

            const data = await response.json();
            this.voices = data.voices;
            this.populateVoiceSelect();
        } catch (error) {
            console.error('Error loading voices:', error);
            this.showError('Failed to load voices. Please check your API key.');
        }
    }

    populateVoiceSelect() {
        const voiceSelect = document.getElementById('voiceSelect');
        voiceSelect.innerHTML = '';

        if (this.voices.length === 0) {
            voiceSelect.innerHTML = '<option value="">No voices available</option>';
            return;
        }

        this.voices.forEach(voice => {
            const option = document.createElement('option');
            option.value = voice.voice_id;
            option.textContent = `${voice.name} (${voice.category})`;
            voiceSelect.appendChild(option);
        });

        // Select the first voice by default
        if (this.voices.length > 0) {
            voiceSelect.value = this.voices[0].voice_id;
        }
    }

    async generateAudio() {
        if (!this.apiKey) {
            this.showError('Please enter your ElevenLabs API key');
            return;
        }

        const textInput = document.getElementById('textInput');
        const voiceSelect = document.getElementById('voiceSelect');
        const generateBtn = document.getElementById('generateBtn');

        const text = textInput.value.trim();
        const voiceId = voiceSelect.value;

        if (!text) {
            this.showError('Please enter some text to convert');
            return;
        }

        if (!voiceId) {
            this.showError('Please select a voice');
            return;
        }

        generateBtn.classList.add('loading');
        generateBtn.disabled = true;

        try {
            const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
                method: 'POST',
                headers: {
                    'Accept': 'audio/mpeg',
                    'Content-Type': 'application/json',
                    'xi-api-key': this.apiKey
                },
                body: JSON.stringify({
                    text: `*purr* *meow* ${text} *meow meow* *purr*`,
                    model_id: 'eleven_monolingual_v1',
                    voice_settings: {
                        stability: 0.5,
                        similarity_boost: 0.5
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const audioBlob = await response.blob();
            const audioUrl = URL.createObjectURL(audioBlob);
            
            this.displayAudio(audioUrl, text);
            this.addToHistory(text, audioUrl);
            this.hideError();

        } catch (error) {
            console.error('Error generating audio:', error);
            this.showError('Failed to generate audio. Please try again.');
        } finally {
            generateBtn.classList.remove('loading');
            generateBtn.disabled = false;
        }
    }

    displayAudio(audioUrl, text) {
        const audioPlayer = document.getElementById('audioPlayer');
        const audioElement = document.getElementById('audioElement');
        
        audioElement.src = audioUrl;
        audioPlayer.style.display = 'block';
        
        // Store current audio for download
        this.currentAudioUrl = audioUrl;
        this.currentText = text;
    }

    downloadAudio() {
        if (!this.currentAudioUrl) {
            return;
        }

        const link = document.createElement('a');
        link.href = this.currentAudioUrl;
        link.download = `cat-meowing-${Date.now()}.mp3`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    addToHistory(text, audioUrl) {
        const historyItem = {
            text: text,
            audioUrl: audioUrl,
            timestamp: new Date().toLocaleString()
        };

        this.history.unshift(historyItem);
        
        // Keep only last 10 items
        if (this.history.length > 10) {
            this.history = this.history.slice(0, 10);
        }

        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        const historyList = document.getElementById('historyList');
        
        if (this.history.length === 0) {
            historyList.innerHTML = '<p class="no-history">No audio generated yet</p>';
            return;
        }

        historyList.innerHTML = '';
        
        this.history.forEach((item, index) => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <h4>Generation ${this.history.length - index}</h4>
                <p><strong>Text:</strong> ${item.text}</p>
                <p><strong>Generated:</strong> ${item.timestamp}</p>
                <audio controls>
                    <source src="${item.audioUrl}" type="audio/mpeg">
                    Your browser does not support the audio element.
                </audio>
            `;
            historyList.appendChild(historyItem);
        });
    }

    showError(message) {
        // Remove existing error
        const existingError = document.querySelector('.error');
        if (existingError) {
            existingError.remove();
        }

        const errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        errorDiv.textContent = message;
        
        const formSection = document.querySelector('.form-section');
        formSection.appendChild(errorDiv);

        // Auto-remove error after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 5000);
    }

    hideError() {
        const existingError = document.querySelector('.error');
        if (existingError) {
            existingError.remove();
        }
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new CatMeowingGenerator();
});


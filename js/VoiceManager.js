export class VoiceManager {
    constructor(gameState) {
        this.synthesis = window.speechSynthesis;
        this.isSpeaking = false;
        this.gameState = gameState;
        this.ecobotFace = document.querySelector('.ecobot-face'); // Cache element
    }

    speak(text, onEnd = null) {
        if (!this.synthesis || !this.gameState.voiceEnabled) {
            if (onEnd) onEnd();
            return;
        }

        this.synthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'es-ES';
        utterance.rate = 0.95;
        utterance.pitch = 1.1;
        utterance.volume = 1;

        utterance.onstart = () => {
            this.isSpeaking = true;
            if (this.ecobotFace) this.ecobotFace.classList.add('is-talking');
        };

        utterance.onend = () => {
            this.isSpeaking = false;
            if (this.ecobotFace) this.ecobotFace.classList.remove('is-talking');
            if (onEnd) onEnd();
        };

        utterance.onerror = (event) => {
            console.warn('Error en síntesis de voz:', event);
            this.isSpeaking = false;
            if (this.ecobotFace) this.ecobotFace.classList.remove('is-talking');
            if (onEnd) onEnd();
        };

        this.synthesis.speak(utterance);
    }

    stop() {
        if (this.synthesis) {
            this.synthesis.cancel();
            this.isSpeaking = false;
        }
    }

    testVoice() {
        this.speak('¡Hola! Soy EcoBot y estoy listo para jugar.');
    }

    speakQuestion(question, player) {
        const questionText = `Turno de ${player.name}. ${question.q}`;
        let optionsText = '';

        question.options.forEach((opt, i) => {
            optionsText += `Opción ${i + 1}: ${opt}. `;
        });

        this.speak(questionText + optionsText);
    }
}
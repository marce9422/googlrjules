import { VoiceManager } from './VoiceManager.js';

export class UIManager {
    constructor(gameState) {
        this.gameState = gameState;
        this.voiceManager = new VoiceManager(this.gameState);
        this.isCheckingAnswer = false;
        this.isTransitioning = false;
        this.bindEvents();
    }

    bindEvents() {
        // Evento para entrar al juego desde la pantalla de bienvenida
        document.getElementById('enterGameBtn').addEventListener('click', () => this.enterGame());

        document.getElementById('addPlayerBtn').addEventListener('click', () => this.addPlayer());
        document.getElementById('playerName').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addPlayer();
        });

        document.getElementById('startGameBtn').addEventListener('click', () => this.startGame());
        document.getElementById('resetGameBtn').addEventListener('click', () => this.resetGame());
        document.getElementById('nextQuestionBtn').addEventListener('click', () => this.nextQuestion());

        document.getElementById('voiceEnabled').addEventListener('change', (e) => {
            this.gameState.voiceEnabled = e.target.checked;
            this.gameState.saveToStorage();
        });
        document.getElementById('testVoice').addEventListener('click', () => this.voiceManager.testVoice());
    }

    enterGame() {
        const splashScreen = document.getElementById('splashScreen');
        const mainContent = document.getElementById('mainContent');
        const ecobotContainer = document.getElementById('ecobotContainer');

        // Animar a EcoBot a su nueva posición
        ecobotContainer.classList.remove('ecobot-container-splash');
        ecobotContainer.classList.add('ecobot-container-ingame');

        // Desvanecer la pantalla de bienvenida
        splashScreen.style.opacity = '0';

        setTimeout(() => {
            splashScreen.style.display = 'none';
            mainContent.style.display = 'block';
            mainContent.style.opacity = '1'; // Asegurarse de que el contenido principal sea visible
        }, 800);
    }

    playWelcomeSequence() {
        const welcomeMessage = "Hola, soy EcoBot. Es un gusto conocerte y que estés en nuestra biblioteca. ¡Prepárate para jugar!";
        // Pequeño retraso para dar tiempo a que la página se renderice completamente
        setTimeout(() => {
            this.voiceManager.speak(welcomeMessage);
        }, 500);
    }

    addPlayer() {
        const nameInput = document.getElementById('playerName');
        const name = nameInput.value.trim();

        if (!name) {
            this.showTempMessage('Por favor, ingresa un nombre.', 'warning');
            return;
        }

        if (this.gameState.players.some(p => p.name.toLowerCase() === name.toLowerCase())) {
            this.showTempMessage('Este jugador ya existe.', 'warning');
            return;
        }

        this.gameState.addPlayer(name);
        nameInput.value = '';
        this.renderPlayers();
        this.renderRanking();
        this.updateGameControls();
        this.showTempMessage(`¡${name} se ha unido al juego!`, 'success');
    }

    startGame() {
        if (this.gameState.players.length === 0) {
            this.showTempMessage('Añade al menos un jugador para empezar.', 'warning');
            return;
        }

        this.gameState.isPlaying = true;
        document.getElementById('gameSection').style.display = 'block';
        document.getElementById('progressSection').style.display = 'block';
        document.getElementById('startGameBtn').disabled = true;
        this.showCurrentQuestion();
    }

    showCurrentQuestion() {
        if (!this.gameState.isPlaying || this.gameState.currentQuestionIndex >= this.gameState.questions.length) {
            this.endGame();
            return;
        }

        const question = this.gameState.getCurrentQuestion();
        const currentPlayer = this.gameState.getCurrentPlayer();

        document.getElementById('questionText').textContent = question.q;
        document.getElementById('currentPlayerBadge').textContent = `Turno de: ${currentPlayer.name}`;
        document.getElementById('currentPoints').textContent = `${currentPlayer.points} pts`;

        this.updateProgress();
        this.renderOptions(question);
        this.hideFeedback();

        this.voiceManager.speakQuestion(question, currentPlayer);
    }

    renderOptions(question) {
        const optionsDiv = document.getElementById('options');
        optionsDiv.innerHTML = '';
        question.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.className = 'option-btn';
            button.textContent = option;
            button.onclick = () => this.checkAnswer(index);
            optionsDiv.appendChild(button);
        });
    }

    checkAnswer(selectedIndex) {
        if (this.isCheckingAnswer) return;
        this.isCheckingAnswer = true;

        const question = this.gameState.getCurrentQuestion();
        const currentPlayer = this.gameState.getCurrentPlayer();
        const optionButtons = document.querySelectorAll('.option-btn');

        optionButtons.forEach(btn => btn.disabled = true);

        const isCorrect = selectedIndex === question.answer;
        const pointsEarned = isCorrect ? 10 : 0;

        optionButtons.forEach((btn, index) => {
            if (index === question.answer) btn.classList.add('correct');
            else if (index === selectedIndex) btn.classList.add('incorrect');
        });

        if (isCorrect) {
            this.gameState.updatePlayerPoints(currentPlayer.id, pointsEarned);
        }

        this.showFeedback(isCorrect, question.explanation, () => {
            this.renderPlayers(isCorrect ? currentPlayer.id : null);
            this.renderRanking();
        });

        const feedbackMessage = isCorrect
            ? `¡Correcto, ${currentPlayer.name}! ${question.explanation}`
            : `Incorrecto, ${currentPlayer.name}. ${question.explanation}`;

        this.voiceManager.speak(feedbackMessage);
    }

    showFeedback(isCorrect, explanation, callback) {
        const feedback = document.getElementById('feedback');
        const feedbackTitle = document.getElementById('feedbackTitle');
        const feedbackText = document.getElementById('feedbackText');

        feedbackTitle.textContent = isCorrect ? '¡Respuesta Correcta! 🎉' : 'Respuesta Incorrecta 💡';
        feedbackTitle.style.color = isCorrect ? 'var(--success-color)' : 'var(--warning-color)';
        feedbackText.textContent = explanation;
        feedback.style.display = 'block';

        if (callback) callback();
    }

    hideFeedback() {
        document.getElementById('feedback').style.display = 'none';
    }

    nextQuestion() {
        if (this.isTransitioning) return;
        this.isTransitioning = true;

        this.hideFeedback();
        this.gameState.nextTurn();
        this.showCurrentQuestion();

        this.isCheckingAnswer = false;
        setTimeout(() => { this.isTransitioning = false; }, 500);
    }

    endGame() {
        this.gameState.isPlaying = false;
        const winner = [...this.gameState.players].sort((a, b) => b.points - a.points)[0];
        const message = winner ? `¡Juego terminado! El ganador es ${winner.name} con ${winner.points} puntos. ¡Felicidades!` : 'Juego terminado.';

        this.showTempMessage(message, 'success');
        this.voiceManager.speak(message);

        document.getElementById('gameSection').style.display = 'none';
        document.getElementById('progressSection').style.display = 'none';
        document.getElementById('startGameBtn').disabled = false;
    }

    resetGame() {
        if (confirm('¿Seguro que quieres reiniciar? Se perderán todos los puntos.')) {
            this.gameState.resetGame();
            this.renderPlayers();
            this.renderRanking();
            this.updateGameControls();
            document.getElementById('gameSection').style.display = 'none';
            document.getElementById('progressSection').style.display = 'none';
            this.showTempMessage('El juego ha sido reiniciado.', 'info');
        }
    }

    renderPlayers(highlightedPlayerId = null) {
        const list = document.getElementById('playersList');
        list.innerHTML = '';
        this.gameState.players.forEach(player => {
            const li = document.createElement('li');
            li.dataset.playerId = player.id;
            li.innerHTML = `<span class="player-name">${player.name}</span> <span class="player-score">${player.points} pts</span>`;
            if (player.id === highlightedPlayerId) {
                li.classList.add('score-updated');
                setTimeout(() => li.classList.remove('score-updated'), 600);
            }
            list.appendChild(li);
        });
    }

    renderRanking() {
        const rankingList = document.getElementById('rankingList');
        const sortedPlayers = [...this.gameState.players].sort((a, b) => b.points - a.points);
        rankingList.innerHTML = '';
        sortedPlayers.slice(0, 5).forEach(player => {
            const li = document.createElement('li');
            li.innerHTML = `<span class="player-name">${player.name}</span><span class="player-score">${player.points} pts</span>`;
            rankingList.appendChild(li);
        });
    }

    updateProgress() {
        const progress = ((this.gameState.currentQuestionIndex + 1) / this.gameState.questions.length) * 100;
        document.getElementById('progressFill').style.width = `${progress}%`;
        document.getElementById('progressText').textContent = `Pregunta ${this.gameState.currentQuestionIndex + 1} de ${this.gameState.questions.length}`;
        const currentPlayer = this.gameState.getCurrentPlayer();
        if (currentPlayer) {
            document.getElementById('currentPlayerText').textContent = `Turno de: ${currentPlayer.name}`;
        }
    }

    updateGameControls() {
        document.getElementById('startGameBtn').disabled = this.gameState.players.length === 0;
        document.getElementById('voiceEnabled').checked = this.gameState.voiceEnabled;
    }

    showTempMessage(message, type = 'info') {
        const messageEl = document.createElement('div');
        messageEl.className = `temp-message temp-message-${type}`;
        messageEl.textContent = message;
        document.body.appendChild(messageEl);
        setTimeout(() => messageEl.remove(), 3500);
    }
}
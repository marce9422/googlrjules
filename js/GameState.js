export class GameState {
    constructor() {
        this.players = [];
        this.questions = [];
        this.currentQuestionIndex = 0;
        this.currentPlayerIndex = 0;
        this.isPlaying = false;
        this.voiceEnabled = true;
        this.loadFromStorage();
    }

    // Cargar preguntas desde un archivo JSON
    async loadQuestions() {
        try {
            const response = await fetch('questions.json');
            if (!response.ok) {
                throw new Error(`Error al cargar las preguntas: ${response.statusText}`);
            }
            const allQuestions = await response.json();
            // Barajar las preguntas y tomar las primeras 20
            this.questions = allQuestions.sort(() => Math.random() - 0.5).slice(0, 20);
        } catch (error) {
            console.error(error);
            // Cargar preguntas de respaldo en caso de error
            this.questions = [{
                q: "Error al cargar preguntas. Intenta recargar la página.",
                options: ["OK"],
                answer: 0,
                explanation: "Ha ocurrido un problema al buscar las preguntas del juego."
            }];
        }
    }

    // Persistencia en localStorage
    saveToStorage() {
        const gameData = {
            players: this.players,
            voiceEnabled: this.voiceEnabled
        };
        localStorage.setItem('ecobot-game', JSON.stringify(gameData));
    }

    loadFromStorage() {
        const saved = localStorage.getItem('ecobot-game');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.players = data.players || [];
                this.voiceEnabled = data.voiceEnabled !== false;
            } catch (e) {
                console.warn('Error cargando datos guardados:', e);
            }
        }
    }

    // Getters seguros
    getCurrentQuestion() {
        return this.questions[this.currentQuestionIndex];
    }

    getCurrentPlayer() {
        return this.players[this.currentPlayerIndex];
    }

    // Actualizaciones de estado
    addPlayer(name) {
        const player = {
            id: Date.now() + Math.random(),
            name: name.trim(),
            points: 0
        };
        this.players.push(player);
        this.saveToStorage();
        return player;
    }

    updatePlayerPoints(playerId, points) {
        const player = this.players.find(p => p.id === playerId);
        if (player) {
            player.points += points;
            this.saveToStorage();
        }
    }

    nextTurn() {
        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
        // Solo incrementar el índice de la pregunta si es el turno del primer jugador
        if (this.currentPlayerIndex === 0) {
            this.currentQuestionIndex++;
        }
    }

    resetGame() {
        this.currentQuestionIndex = 0;
        this.currentPlayerIndex = 0;
        this.isPlaying = false;
        this.players.forEach(player => player.points = 0);
        this.saveToStorage();
        this.loadQuestions(); // Recargar y barajar las preguntas
    }
}
import { GameState } from './GameState.js';
import { UIManager } from './UIManager.js';

// Estilos para mensajes temporales y animaciones
function addGlobalStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .temp-message {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 12px;
            color: white;
            z-index: 1001;
            font-weight: 600;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            animation: slideInAndOut 3.5s ease-in-out;
        }

        .temp-message-success { background: var(--success-color); }
        .temp-message-warning { background: var(--secondary-color); }
        .temp-message-info { background: #2196f3; }

        @keyframes slideInAndOut {
            0% { transform: translateX(110%); opacity: 0; }
            15% { transform: translateX(0); opacity: 1; }
            85% { transform: translateX(0); opacity: 1; }
            100% { transform: translateX(110%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

function initParticles() {
    particlesJS('particles-js', {
      "particles": {
        "number": { "value": 60, "density": { "enable": true, "value_area": 800 } },
        "color": { "value": "#a8e063" },
        "shape": { "type": "circle" },
        "opacity": { "value": 0.5, "random": true },
        "size": { "value": 4, "random": true },
        "line_linked": { "enable": false },
        "move": {
          "enable": true,
          "speed": 1.5,
          "direction": "bottom",
          "random": true,
          "straight": false,
          "out_mode": "out",
          "bounce": false,
        }
      },
      "interactivity": {
        "detect_on": "canvas",
        "events": { "onhover": { "enable": false }, "onclick": { "enable": false }, "resize": true }
      },
      "retina_detect": true
    });
}

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', async () => {
    addGlobalStyles();
    initParticles();

    const gameState = new GameState();
    await gameState.loadQuestions();

    const uiManager = new UIManager(gameState);

    // Adjuntar al objeto window para facilitar la depuración (opcional)
    window.gameState = gameState;
    window.uiManager = uiManager;

    // Renderizar el estado inicial de la UI (que aún está oculta)
    uiManager.renderPlayers();
    uiManager.renderRanking();
    uiManager.updateGameControls();

    // Iniciar la secuencia de bienvenida
    uiManager.playWelcomeSequence();
});
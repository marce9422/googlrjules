import os
import time
from playwright.sync_api import sync_playwright, expect

def run_verification(playwright):
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page()

    # Obtener la ruta absoluta del archivo index.html
    file_path = os.path.abspath('index.html')

    # Navegar a la página usando el protocolo file://
    page.goto(f'file://{file_path}')

    # 1. Verificar la pantalla de bienvenida
    expect(page.locator("#splashScreen")).to_be_visible()
    expect(page.locator("#ecobotContainer")).to_have_class("ecobot-container-splash")

    # Esperar a que las partículas se carguen y tomen una captura
    time.sleep(1) # Dar tiempo para que las partículas se inicialicen
    page.screenshot(path="jules-scratch/verification/01_welcome_screen.png")

    # 2. Entrar al juego
    page.get_by_role("button", name="Empezar a Jugar").click()

    # Esperar a que la animación de transición termine
    time.sleep(1) # La transición dura 0.8s, esperamos 1s para estar seguros

    # 3. Verificar que EcoBot se ha movido y el juego es visible
    expect(page.locator("#ecobotContainer")).to_have_class("ecobot-container-ingame")
    expect(page.locator("#mainContent")).to_be_visible()
    expect(page.locator("#mainContent")).to_have_css("opacity", "1")

    # 4. Interactuar con el juego
    player_name_input = page.get_by_placeholder("Ingresa tu nombre")
    player_name_input.fill("Explorador")
    page.get_by_role("button", name="Agregar Jugador").click()

    # Verificar que el jugador fue añadido
    player_list_item = page.locator("#playersList li").first
    expect(player_list_item).to_contain_text("Explorador")
    expect(player_list_item).to_contain_text("0 pts")

    # Empezar el juego
    page.get_by_role("button", name="Comenzar Juego").click()
    expect(page.locator("#gameSection")).to_be_visible()

    # 5. Tomar la captura de pantalla final del juego en acción
    page.screenshot(path="jules-scratch/verification/02_game_in_progress.png")

    browser.close()

with sync_playwright() as playwright:
    run_verification(playwright)
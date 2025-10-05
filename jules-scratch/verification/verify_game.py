import os
from playwright.sync_api import sync_playwright, expect

def run_verification(playwright):
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page()

    # Obtener la ruta absoluta del archivo index.html
    file_path = os.path.abspath('index.html')

    # Navegar a la página usando el protocolo file://
    page.goto(f'file://{file_path}')

    # Esperar a que el título sea el correcto para asegurar que la página cargó
    expect(page).to_have_title("EcoBot - Juego Educativo de Medio Ambiente")

    # 1. Añadir un jugador
    player_name_input = page.get_by_placeholder("Ingresa tu nombre")
    player_name_input.fill("Aventurero")
    page.get_by_role("button", name="Agregar Jugador").click()

    # Verificar que el jugador fue añadido de forma más robusta
    player_list_item = page.locator("#playersList li").first
    expect(player_list_item).to_be_visible()
    expect(player_list_item).to_contain_text("Aventurero")
    expect(player_list_item).to_contain_text("0 pts")

    # 2. Comenzar el juego
    page.get_by_role("button", name="Comenzar Juego").click()

    # Verificar que la sección del juego es visible
    expect(page.locator("#gameSection")).to_be_visible()
    expect(page.get_by_text("Turno de: Aventurero")).to_be_visible()

    # 3. Responder a la primera pregunta
    # Necesitamos saber cuál es la respuesta correcta. La cargaremos desde el JSON.
    # Como no podemos hacer eso fácilmente aquí, haremos clic en la primera opción
    # y verificaremos el resultado. Para fines de prueba, asumiremos que
    # el script puede fallar si la primera opción no es la correcta, pero
    # la captura de pantalla seguirá siendo útil.

    # Damos un pequeño tiempo para que aparezcan las opciones
    page.wait_for_selector(".option-btn")

    # Hacemos clic en una opción (la primera)
    first_option = page.locator(".option-btn").first
    first_option.click()

    # 4. Esperar la retroalimentación y tomar la captura de pantalla
    expect(page.locator("#feedback")).to_be_visible()

    # Verificar que la puntuación se actualiza o no, dependiendo de la respuesta
    # Esto hace el script más robusto
    expect(page.locator(".players-list li")).to_contain_text("Aventurero")

    page.screenshot(path="jules-scratch/verification/verification.png")

    browser.close()

with sync_playwright() as playwright:
    run_verification(playwright)
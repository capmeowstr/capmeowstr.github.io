"""Run python verify.py [OUTPUT_DIRECTORY] with Playwright and Chromium/Chrome installed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from sys import argv
from threading import Thread

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
output = Path(argv[1]) if len(argv) > 1 else root / ".verify_out"
output.mkdir(parents=True, exist_ok=True)
expected = {
    "CNAME": "greatestdev.dev",
    "app-ads.txt": "google.com, pub-6583116788305523, DIRECT, f08c47fec0942fa0",
}
privacy = "https://capmeowstr.github.io/greatestmobiledev-legal/privacy-policy.html"
email = "support@greatestdev.dev"
expected_games = [
    "Reel Giants!",
    "Cosmic Punch!",
    "The Forge: Mythic Blade RPG",
    "Mine Dungeons",
    "God Mode: Offline Bot FPS",
    "8-in-1 Arcade Hub",
]


def launch_browser(playwright):
    chrome = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
    if chrome.exists():
        return playwright.chromium.launch(executable_path=str(chrome))
    return playwright.chromium.launch()


def check(browser, url, device, width, height):
    page = browser.new_page(viewport={"width": width, "height": height})
    errors, exceptions, failures = [], [], []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: exceptions.append(str(e)))
    page.on("requestfailed", lambda r: failures.append(r.url))
    page.on("response", lambda r: failures.append(r.url) if r.status >= 400 else None)
    assert page.goto(url, wait_until="networkidle").ok
    for path, content in expected.items():
        response = page.request.get(url + path)
        assert response.ok and response.text().strip() == content, path
    body = page.locator("body").inner_text()
    for value in ("GREATESTDEV", "GREATESTDEV LLP", "T26LL1299C", "#11-22 Paya Lebar Square, Singapore", email):
        assert value in body, value
    assert "Grow Wings" not in body, "Parked Grow Wings must not appear on live site"
    for href in (privacy, "mailto:" + email):
        assert page.locator(f'a[href="{href}"]').count(), href
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.fonts.check('700 40px \"Space Grotesk\"')")
    assert page.evaluate("document.fonts.check('500 14px \"IBM Plex Mono\"')")
    icon = page.locator('link[rel="icon"][type="image/svg+xml"]')
    assert icon.get_attribute("href") == "./assets/favicon.svg"
    favicon = page.request.get(url + icon.get_attribute("href"))
    assert favicon.status == 200 and "image/svg+xml" in favicon.headers["content-type"]
    assert page.locator(".brand img.badge").count() == 2
    assert page.locator("article.track-row").count() == 6
    assert page.locator("article.track-row h3").all_text_contents() == expected_games

    # Force eager load check on all images
    page.evaluate("document.querySelectorAll('img').forEach(i => i.loading = 'eager')")
    page.wait_for_timeout(300)
    broken_imgs = page.eval_on_selector_all(
        "img",
        "imgs => imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src)",
    )
    assert not broken_imgs, f"Broken images: {broken_imgs}"
    assert page.evaluate(
        "[document.documentElement, document.body].every(e => e.scrollWidth <= e.clientWidth && getComputedStyle(e).overflowX === 'clip')"
    )

    # Interactive Deck-06 checks
    page.locator('.cartridge[data-game="4"]').click()
    assert page.locator("#stage-title").inner_text() == "God Mode: Offline Bot FPS"
    assert page.locator('#god-mode.is-playing').count() == 1
    page.locator('[data-cam="1"]').click()
    assert "god-mode-2.webp" in page.locator("#stage-img").get_attribute("src")
    page.locator('.filter-btn[data-filter="teen"]').click()
    assert page.locator("article.track-row:visible").count() == 3
    page.locator('.filter-btn[data-filter="all"]').click()
    assert page.locator("article.track-row:visible").count() == 6
    page.locator("#offline-toggle").click()
    assert "No signal" in page.locator("#offline-title").inner_text()
    page.locator("#offline-toggle").click()
    # Reset back to Game 01 for clean screenshot
    page.locator('.cartridge[data-game="0"]').click()
    page.wait_for_timeout(200)

    if device != "fold":
        page.screenshot(path=output / f"greatestdev_site_{device}.png", full_page=True)
    print(f"PASS {device} {width}x{height} | games=6 interactive=OK overflow=0 errors={len(errors)} failures={len(failures)}")
    assert not (errors or exceptions or failures), (errors, exceptions, failures)
    page.close()


with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root)) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as playwright:
        browser = launch_browser(playwright)
        for viewport in (("desktop", 1440, 900), ("mobile", 390, 844), ("fold", 1280, 800)):
            check(browser, f"http://127.0.0.1:{server.server_port}/", *viewport)
        browser.close()
    server.shutdown()

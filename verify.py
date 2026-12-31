"""Run python verify.py [OUTPUT_DIRECTORY] with Playwright and Chromium/Chrome installed."""
import json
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
    words = len(body.split())
    assert words <= 180, f"Too much fluff copy: {words} words (max 180)"
    for value in ("GREATESTDEV", "GREATESTDEV LLP", "T26LL1299C", "#11-22 Paya Lebar Square, Singapore", email):
        assert value in body, value
    assert "Grow Wings" not in body, "Parked Grow Wings must not appear on live site"
    for href in (privacy, "mailto:" + email):
        assert page.locator(f'a[href="{href}"]').count(), href
    # Mobile & desktop nav must stay visible
    for nav_href in ("#games", "./playtest/", "#studio", "#support"):
        assert page.locator(f'.hud-nav a[href="{nav_href}"]').is_visible(), f"Nav {nav_href} hidden on {device}"
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.fonts.check('700 40px \"Space Grotesk\"')")
    assert page.evaluate("document.fonts.check('500 14px \"IBM Plex Mono\"')")
    icon = page.locator('link[rel="icon"][type="image/svg+xml"]')
    assert icon.get_attribute("href") == "./assets/favicon.svg"
    favicon = page.request.get(url + icon.get_attribute("href"))
    assert favicon.status == 200 and "image/svg+xml" in favicon.headers["content-type"]
    assert page.locator(".brand img.badge").count() == 2
    assert page.locator("article.poster").count() == 6
    assert page.locator(".poster-title").all_text_contents() == expected_games

    # Force eager load check on all visible images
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

    # Functional UX checks: tab switch + filter + detail modal + screenshot switch + deep link
    page.locator('.game-tab[data-game="4"]').click()
    assert page.locator("#stage-title").inner_text() == "God Mode: Offline Bot FPS"
    page.locator("#hero-open-btn").click()
    assert page.locator("#game-modal").is_visible()
    assert "#game=god-mode" in page.url
    assert page.locator("#modal-title").inner_text() == "God Mode: Offline Bot FPS"
    assert page.get_by_role("link", name="Play 5-Min Demo").get_attribute("href") == "./playtest/god-mode-fps/"
    page.locator("#shot-next").click()
    assert "god-mode-2.webp" in page.locator("#modal-img").get_attribute("src")
    if device == "desktop":
        page.screenshot(path=output / "greatestdev_modal_desktop.png")
    page.locator("#modal-close").click()
    assert not page.locator("#game-modal").is_visible()

    page.locator('.f-btn[data-filter="teen"]').click()
    assert page.locator("article.poster:visible").count() == 3
    page.locator('.f-btn[data-filter="all"]').click()
    assert page.locator("article.poster:visible").count() == 6
    page.locator('.game-tab[data-game="0"]').click()
    page.wait_for_timeout(200)

    if device != "fold":
        page.screenshot(path=output / f"greatestdev_func_{device}.png", full_page=True)

    # Deep-link direct visit test
    page.goto(url + "#game=the-forge")
    page.wait_for_timeout(150)
    assert page.locator("#game-modal").is_visible()
    assert page.locator("#modal-title").inner_text() == "The Forge: Mythic Blade RPG"

    assert page.get_by_role("link", name="Play 5-Min Demo").get_attribute("href") == "./playtest/the-forge-rpg/"
    print(f"PASS {device} {width}x{height} | words={words} games=6 modal+deeplink=OK overflow=0 errors={len(errors)} failures={len(failures)}")
    assert not (errors or exceptions or failures), (errors, exceptions, failures)
    page.close()


def check_demos():
    site = root / "playtest"
    hub = (site / "index.html").read_text(encoding="utf-8")
    games = ("reel-giants", "cosmic-punch", "the-forge-rpg", "mine-dungeons", "god-mode-fps",
             "midnight-cue", "cyber-blade-ball", "relicbound", "vault-to-void")
    for slug in games:
        folder = site / slug
        assert f'href="./{slug}/"' in hub, slug
        html = (folder / "index.html").read_text(encoding="utf-8")
        assert '../playtest-gate.js' in html and 'manifest.webmanifest' in html, slug
        manifest = json.loads((folder / "manifest.webmanifest").read_text(encoding="utf-8-sig"))
        assert manifest["display"] == "fullscreen" and manifest["orientation"] == "landscape", slug
        for ext in ("wasm", "pck", "js"):
            assert (folder / f"index.{ext}").stat().st_size > 0, slug
    sizes = {f: f.stat().st_size for f in site.rglob("*") if f.is_file()}
    assert max(sizes.values()) < 100_000_000, max(sizes, key=sizes.get)
    print(f"PASS {len(games)} demo bundles | total {sum(sizes.values()) / 1e6:.2f} MB | largest {max(sizes.values()) / 1e6:.2f} MB")


check_demos()
with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root)) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as playwright:
        browser = launch_browser(playwright)
        for viewport in (("desktop", 1440, 900), ("mobile", 390, 844), ("fold", 1280, 800)):
            check(browser, f"http://127.0.0.1:{server.server_port}/", *viewport)
        browser.close()
    server.shutdown()

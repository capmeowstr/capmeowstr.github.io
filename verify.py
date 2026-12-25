"""Run python verify.py [OUTPUT_DIRECTORY] with Playwright and Chromium installed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from sys import argv
from threading import Thread

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
output = Path(argv[1]) if len(argv) > 1 else Path(r"C:\Users\josh\.gemini\antigravity\brain\633f1392-367d-42a6-be34-2ad0ca70ab52\scratch")
expected = {
    "CNAME": "greatestdev.dev",
    "app-ads.txt": "google.com, pub-6583116788305523, DIRECT, f08c47fec0942fa0",
}
privacy = "https://capmeowstr.github.io/greatestmobiledev-legal/privacy-policy.html"
email = "support@greatestdev.dev"


def check(browser, url, device, width, height):
    page = browser.new_page(viewport={"width": width, "height": height})
    errors, exceptions, failures = [], [], []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: exceptions.append(str(e)))
    page.on("requestfailed", lambda r: failures.append(r.url))
    page.on("response", lambda r: failures.append(r.url) if r.status >= 400 else None)
    assert page.goto(url).ok
    for path, content in expected.items():
        response = page.request.get(url + path)
        assert response.ok and response.text().strip() == content, path
    body = page.locator("body").inner_text()
    for value in ("GREATESTDEV LLP", "T26LL1299C", "#11-22 Paya Lebar Square, Singapore", email):
        assert value in body, value
    for href in (privacy, "mailto:" + email):
        assert page.locator(f'a[href="{href}"]').count(), href
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.fonts.check('700 40px \"Space Grotesk\"')")
    icon = page.locator('link[rel="icon"][type="image/svg+xml"]')
    assert icon.get_attribute("href") == "./assets/favicon.svg"
    favicon = page.request.get(url + icon.get_attribute("href"))
    assert favicon.status == 200 and "image/svg+xml" in favicon.headers["content-type"]
    marks = page.locator('.brand svg[viewBox="0 0 32 32"] path').all()
    assert len(marks) == 2 and all(mark.get_attribute("d") in favicon.text() for mark in marks)
    games = ["Reel Giants!", "Grow Wings!", "Cosmic Punch!"]
    art = ["reel-giants-icon.webp", "grow-wings.webp", "cosmic-punch-icon.webp"]
    assert sorted(p.name for p in (root / "assets").glob("*.webp")) == sorted(art)
    assert page.locator("article").count() == page.locator("article:visible").count() == 3
    assert page.locator("article h3").all_text_contents() == games
    assert page.locator("article span").all_text_contents() == ["In development"] * 3
    assert not page.locator('button, [role="tab"], [aria-pressed]').count()
    assert page.locator("img").count() == 6
    for selector in (".art img", "article img"):
        images = page.eval_on_selector_all(selector, """imgs => imgs.map(i => ({
            file: i.src.split('/').pop(), loaded: i.complete && i.naturalWidth > 0,
            width: i.offsetWidth, height: i.offsetHeight, fit: getComputedStyle(i).objectFit
        }))""")
        assert [i["file"] for i in images] == art, images
        assert all(i["loaded"] and i["fit"] == "cover" and
                   i["width"] == i["height"] == images[0]["width"] > 0 for i in images), images
    assert page.evaluate("""[document.documentElement, document.body].every(
        e => e.scrollWidth <= e.clientWidth && getComputedStyle(e).overflowX === 'clip')""")
    assert page.evaluate("""Array.from(document.fonts).some(
        f => f.family.includes('Space Grotesk') && f.status === 'loaded')""")
    for selector in ("h1", ".hero p", ".action", ".art"):
        box = page.locator(selector).bounding_box()
        assert box["y"] + box["height"] <= height, selector
    if device != "fold":
        page.screenshot(path=output / f"verify_v3_{device}.png", full_page=True)
    for link in page.locator('a[href^="#"]').all():
        link.click()
        target = link.get_attribute("href")
        assert page.url.endswith(target) and page.locator(target).is_visible()
    print(device, width, height, "games 3, images 6, overflow 0, favicon 200, business details OK",
          "console", errors, "page", exceptions, "assets", failures)
    assert not (errors or exceptions or failures)
    page.close()


with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root)) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as playwright:
        chromium = playwright.chromium.launch()
        for viewport in (("desktop", 1440, 900), ("mobile", 390, 844), ("fold", 1280, 800)):
            check(chromium, f"http://127.0.0.1:{server.server_port}/", *viewport)
        chromium.close()
    server.shutdown()

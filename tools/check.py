"""Exercise navigation, every product and RFQ flow on the static preview.

Run with python tools/check.py [site-root-url]. Requires Playwright with
Chromium and WebKit. Only dummy inputs are used; submissions are intercepted
and copied text is captured in the browser instead of the system clipboard.
"""
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import sync_playwright


BASE = sys.argv[1].rstrip("/") + "/" if len(sys.argv) > 1 else "http://127.0.0.1:18352/"
HOST = urlsplit(BASE)
REPOSITORY = "https://github.com/chinaruochen/vantrel-electric"
CATALOG = (Path(__file__).resolve().parents[1] / "site/downloads/vantrel-catalog.pdf").read_bytes()
SECTIONS = ("products", "applications", "customization", "about", "resources")
SERIES = ("ve", "vx", "vd")
MODELS = ("ve-43", "ve-64", "ve-86", "vx-33", "vx-54", "vx-65", "vd-12", "vd-24", "vd-36")
PAGES = ("index", *SECTIONS, "quote", *SERIES, *MODELS)
DESKTOP = {"width": 1440, "height": 920}
PHONE = {"width": 390, "height": 844}


def page_id(url):
    u = urlsplit(url)
    assert (u.scheme, u.netloc) == (HOST.scheme, HOST.netloc) and u.path.startswith(HOST.path), url
    path = u.path[len(HOST.path):] or "index.html"
    assert path.endswith(".html") and path[:-5] in PAGES, url
    return path[:-5]


def ready(p, name, zh=False):
    p.wait_for_selector("main h1", state="attached")
    assert page_id(p.url) == name, (p.url, name)
    assert p.locator("html").get_attribute("lang") == ("zh-CN" if zh else "en"), p.url
    assert (parse_qs(urlsplit(p.url).query).get("lang") == ["zh"]) == zh, p.url
    assert p.locator("main h1").count() == 1 and p.locator("main h1").inner_text().strip(), p.url


def visit(p, name, zh=False):
    path = name + ".html" if name != "index" else ""
    p.goto(BASE + path + ("?lang=zh" if zh else ""))
    ready(p, name, zh)


def jump(p, selector, name, zh=False):
    p.locator(selector).first.click()
    ready(p, name, zh)


def change_language(p, name, zh):
    p.locator('[data-menu="lang"]').click()
    jump(p, "[data-lang=" + ("zh" if zh else "en") + "]", name, zh)


def switch_installations(p):
    for i, code in enumerate(SERIES):
        p.locator('label[for="vi-install-' + str(i) + '"]').click()
        assert p.locator("#vi-install-" + str(i)).is_checked()
        panel = p.locator("#vi-case-" + str(i))
        assert panel.is_visible() and p.locator(".vi-deck article:visible").count() == 1
        assert page_id(panel.locator("a").evaluate("a => a.href")) == code


def download(p, selector):
    with p.expect_download() as event:
        p.locator(selector).first.click()
    return Path(event.value.path()).read_bytes()


def fit(p):
    extra = p.evaluate("document.documentElement.scrollWidth - innerWidth")
    assert extra <= 1, (p.url, p.viewport_size, extra)


def inspect_pages(p):
    """Walk all independent pages and check links even in collapsed menus."""
    total = 0
    for zh in (False, True):
        ids, fragments, titles = {}, [], set()
        for name in PAGES:
            p.set_viewport_size(PHONE if zh else DESKTOP)
            visit(p, name, zh)
            assert p.title() not in titles and p.title().strip(), (p.url, p.title())
            titles.add(p.title())
            p.evaluate("""async () => {
                const images = [...document.images];
                images.forEach(im => im.loading = 'eager');
                await Promise.all([document.fonts.ready, ...images.map(im => im.decode())]);
            }""")
            ids[name] = p.locator("[id]").evaluate_all("nodes => nodes.map(n => n.id)")
            assert len(ids[name]) == len(set(ids[name])), (p.url, ids[name])
            unknown = p.locator("button:not([data-menu],[data-lang],[data-dir],[data-share],"
                                "[data-privacy],#rfq button)")
            assert unknown.count() == 0, (p.url, unknown.all_inner_texts())
            repo = p.locator(f'footer a[href="{REPOSITORY}"]')
            assert repo.count() == 1 and repo.is_visible(), p.url
            assert repo.inner_text() == ("GitHub 源码" if zh else "Source on GitHub"), p.url
            assert repo.get_attribute("target") == "_blank", p.url
            assert {"noopener", "noreferrer"}.issubset((repo.get_attribute("rel") or "").split()), p.url
            links = p.locator("a").evaluate_all("nodes => nodes.map(a => [a.getAttribute('href'),a.href])")
            destinations = set()
            for raw, url in links:
                assert raw and raw != "#", (p.url, raw)
                if url in (BASE + "downloads/vantrel-catalog.pdf", REPOSITORY):
                    continue
                target = page_id(url)
                destinations.add(target)
                u = urlsplit(url)
                assert (parse_qs(u.query).get("lang") == ["zh"]) == zh, (p.url, url)
                if u.fragment:
                    fragments.append((name, target, u.fragment))
            total += len(links)
            assert set(SECTIONS).issubset(destinations), (name, destinations)
            if name in SERIES:
                models = {page_id(u) for u in p.locator(".result").evaluate_all("nodes => nodes.map(n => n.href)")}
                assert models == {m for m in MODELS if m.startswith(name)}, (name, models)
            if name in MODELS:
                assert name.upper() in p.locator("h1").inner_text(), (p.url, p.locator("h1").inner_text())
                p.locator("main [data-share]").first.click()
                assert p.evaluate("window.copied") == p.url, (p.url, p.evaluate("window.copied"))
                quote = p.locator('main [data-quote="' + name.upper() + '"]').first
                assert parse_qs(urlsplit(quote.get_attribute("href")).query)["model"] == [name.upper()]
                drawing = p.locator('main [data-quote="DOC"]').first
                assert parse_qs(urlsplit(drawing.get_attribute("href")).query)["item"] == [name.upper()]
                assert p.locator(".model-tabs a").count() == 2
                assert "NaN" not in p.locator(".outline").inner_html()
            fit(p)
            for width in (320, 375, 390, 540, 720, 780, 1024, 1041, 1100, 1280, 1440, 1920):
                p.set_viewport_size({"width": width, "height": 840})
                fit(p)
        for source, target, fragment in fragments:
            assert fragment in ids[target], (source, target, fragment)
    return total


def navigation(p):
    visit(p, "index")
    for direction, index in [("-1", "03"), ("1", "01"), ("1", "02")]:
        p.locator('.slide-nav [data-dir="' + direction + '"]').click()
        assert p.locator("#idx").inner_text() == index
    p.keyboard.press("ArrowLeft")
    assert p.locator("#idx").inner_text() == "01"
    p.keyboard.press("ArrowRight")
    jump(p, "#hero-model", "vx")
    p.go_back()
    ready(p, "index")
    p.go_forward()
    ready(p, "vx")
    jump(p, "header .logo", "index")
    assert download(p, ".hero-cta [download]") == CATALOG
    for selector, name in zip((".hero-cta .btn", "#applications .text-action", "#custom .btn",
                                "#company .link", ".more-resources"), SECTIONS):
        jump(p, selector, name)
        p.go_back()
        ready(p, "index")
    for name in SERIES:
        jump(p, '.card[href*="' + name + '.html"]', name)
        p.go_back()
        ready(p, "index")
    p.locator('[data-menu="p-menu"]').click()
    assert p.locator("#p-menu").is_visible()
    p.keyboard.press("Escape")
    assert p.locator("#p-menu").is_hidden()
    for name in SERIES:
        p.locator('[data-menu="p-menu"]').click()
        jump(p, '#p-menu a[href*="' + name + '.html"]', name)
    jump(p, ".utilities [data-quote]", "quote")
    for mobile in (False, True):
        p.set_viewport_size(PHONE if mobile else DESKTOP)
        if mobile:
            change_language(p, "resources", True)
            p.locator(".burger").click()
            assert p.locator("#mobile").is_visible()
            p.locator(".burger").click()
            assert p.locator("#mobile").is_hidden()
        for name in SECTIONS:
            if mobile:
                p.locator(".burger").click()
            jump(p, ("#mobile" if mobile else "#primary") + ' a[href*="' + name + '.html"]', name, mobile)
            if name == "applications":
                switch_installations(p)
        p.locator("[data-privacy]").click()
        assert p.locator("dialog").is_visible()
        p.locator("[data-dismiss]").click()
        p.locator("[data-privacy]").click()
        p.keyboard.press("Escape")
        assert p.locator("dialog").is_hidden()
        p.locator(".to-top").click()
        p.wait_for_function("scrollY < 2")
        jump(p, "footer .logo", "index", mobile)
        for name in SECTIONS:
            jump(p, '.footlinks a[href*="' + name + '.html"]', name, mobile)
        assert download(p, "main [download]") == CATALOG
    change_language(p, "resources", False)
    p.set_viewport_size(DESKTOP)


def search(p):
    visit(p, "index")
    jump(p, ".products [data-find]", "products")
    assert urlsplit(p.url).fragment == "models"
    assert p.locator(".result").count() == 9
    for code in SERIES:
        p.locator("#series").select_option(code.upper())
        assert p.locator(".result").count() == 3
        assert all(code.upper() in row for row in p.locator(".result").all_inner_texts())
    p.locator("#series").select_option("*")
    for term, n in [("VX", 3), ("600x500x250", 1), ("VE-64", 1), ("00000", 0), ("VX-65", 1)]:
        p.locator("#query").fill(term)
        assert p.locator(".result").count() == n, term
    jump(p, ".result", "vx-65")
    jump(p, '.model-tabs a[href*="vx-54"]', "vx-54")
    jump(p, "main [data-quote=DOC]", "quote")
    assert p.locator("[name=model]").input_value() == "VX-54"
    assert "VX-54" in p.locator("[name=detail]").input_value()
    jump(p, "#inquiry-selection a", "vx-54")
    jump(p, ".model-nav a", "vx")
    jump(p, '.result[href*="vx-65"]', "vx-65")
    jump(p, 'main [data-quote="VX-65"]', "quote")
    change_language(p, "quote", True)
    assert p.locator("[name=model]").input_value() == "VX-65"
    change_language(p, "quote", False)


def form(p, code):
    """Build, copy, download, edit and recheck three forms without sending."""
    docs = code == "DOC"
    form = p.locator("#rfq")
    model = form.locator("[name=model]")
    assert model.input_value() == ("" if docs else code)
    assert not form.evaluate("form => form.checkValidity()")
    if docs:
        model.select_option("VD-24")
    fields = {"person": "Catalog Test", "email": "test@example.invalid", "country": "Test",
              "detail": "Reports" if docs else "Sample enclosure"}
    if not docs:
        fields["qty"] = "42"
    for name, val in fields.items():
        form.locator("[name=" + name + "]").fill(val)
    for name, bad in [("person", "  "), ("email", "invalid"), ("qty", "0")]:
        field = form.locator("[name=" + name + "]")
        field.fill(bad)
        assert not form.evaluate("form => form.checkValidity()"), (p.url, name)
        field.fill(fields.get(name, ""))
    assert form.evaluate("form => form.checkValidity()")
    form.locator("button").last.click()
    brief = p.locator("#brief").input_value()
    assert ("VD-24" if docs else code) in brief
    assert all(val in brief for val in fields.values())
    p.locator("[data-copy]").click()
    assert p.evaluate("window.copied") == brief
    assert download(p, "[data-save]").decode("utf-8-sig").replace("\r\n", "\n") == brief
    p.locator("[data-edit]").click()
    assert model.input_value() == ("VD-24" if docs else code)
    for name, val in fields.items():
        assert form.locator("[name=" + name + "]").input_value() == val


def inquiries(p):
    form(p, "VX-65")
    for name in ["resources", "index"]:
        visit(p, name)
        for summary in p.locator("main details summary").all():
            initial = summary.evaluate("el => el.parentElement.open")
            summary.click()
            assert summary.evaluate("el => el.parentElement.open") != initial
            summary.click()
            assert summary.evaluate("el => el.parentElement.open") == initial
    assert p.locator("main details").count() >= 4
    p.locator("details:has([data-quote=DOC]) summary").first.click()
    jump(p, "details [data-quote=DOC]", "quote")
    form(p, "DOC")
    p.set_viewport_size(PHONE)
    visit(p, "customization", True)
    jump(p, "main [data-quote=OEM]", "quote", True)
    form(p, "OEM")
    p.goto(BASE + "?lang=zh&model=VE-64")
    p.wait_for_url("**/ve-64.html?lang=zh")
    ready(p, "ve-64", True)
    assert "VE-64" in p.locator("h1").inner_text()
    change_language(p, "ve-64", False)
    jump(p, 'main [data-quote="VE-64"]', "quote")
    assert p.locator("[name=model]").input_value() == "VE-64"
    p.locator("[name=qty]").fill("37")
    p.locator('.utilities a[href="#quote-box"]').click()
    assert p.locator("[name=qty]").input_value() == "37"
    jump(p, "#inquiry-selection a", "ve-64")
    jump(p, ".utilities [data-quote]", "quote")
    assert p.locator("[name=model]").input_value() == "VE-64"
    visit(p, "ve")
    jump(p, "main [data-quote=OEM]", "quote")
    assert "VE" in p.locator("[name=detail]").input_value()
    visit(p, "vd-24")
    jump(p, "main [data-quote=DOC]", "quote")
    p.locator("[name=model]").select_option("VD-36")
    assert "VD-36" in p.locator("[name=detail]").input_value()
    visit(p, "products")
    p.locator('#query').fill("nothing-to-buy")
    jump(p, ".empty a", "quote")
    assert p.locator("[name=model]").input_value() == "OEM"


def check(engine_name):
    errors = []
    with sync_playwright() as pw:
        browser = getattr(pw, engine_name).launch(headless=True)
        context = browser.new_context(viewport=DESKTOP, reduced_motion="reduce")
        p = context.new_page()
        p.set_default_timeout(10000)
        p.set_default_navigation_timeout(45000)
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        p.on("response", lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
        p.on("request", lambda r: errors.append((r.method, r.url)) if r.method not in ("GET", "HEAD")
             or urlsplit(r.url).netloc not in ("", HOST.netloc) else None)
        p.add_init_script("""Object.defineProperty(navigator, 'clipboard', {
            value: { writeText: async text => { window.copied = text; } }
        });
        document.addEventListener('submit', event => {
            if (!event.defaultPrevented) { event.preventDefault(); throw Error('Unexpected form submission'); }
        });""")
        try:
            navigation(p)
            search(p)
            inquiries(p)
            total = inspect_pages(p)
            assert not errors, errors
        except Exception:
            print(engine_name, p.url, errors[:8], flush=True)
            raise
        finally:
            browser.close()
    print(engine_name, "PASS", len(PAGES), "pages x 2 languages,", total, "links", flush=True)


if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(check, ("chromium", "webkit")))

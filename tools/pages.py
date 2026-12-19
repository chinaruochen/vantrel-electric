"""Create independent English HTML pages from the bilingual site templates."""
import hashlib
from html import escape
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import copy2
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1] / "site"
SCRIPTS = ["content.js", "sections.js", "app.js"]
STYLES = ["style.css", "sections.css", "catalog.css"]
SECTIONS = ["index", "products", "applications", "customization", "about", "resources", "quote"]


def asset(name):
    return name + "?v=" + hashlib.sha256((ROOT/name).read_bytes()).hexdigest()[:10]


def make():
    scripts = "\n  ".join(f'<script defer src="{asset(name)}"></script>' for name in SCRIPTS)
    styles = "\n  ".join(f'<link rel="stylesheet" href="{asset(name)}">' for name in STYLES)
    # Render in a private directory. No production files change unless all pages render.
    with TemporaryDirectory() as directory, sync_playwright() as pw:
        tmp = Path(directory)
        for f in SCRIPTS:
            copy2(ROOT/f, tmp/f)
        browser = pw.chromium.launch()
        p = browser.new_page()
        p.set_default_timeout(4000)
        errors = []
        p.on("pageerror", lambda err: errors.append(str(err)))
        p.add_script_tag(path=str(ROOT/'content.js'))
        ids = p.evaluate("VANTREL.series.flatMap(s=>[s.code,...s.variants.map(v=>v[0])])")
        pages = SECTIONS + [key.lower() for key in ids]
        assert len(pages) == len(set(pages))
        html = {}
        for name in pages:
            path = tmp / (name + '.html')
            assert name.replace("-", "").isalnum()
            path.write_text('<!doctype html><meta charset="utf-8">' + scripts +
                            '<div id="site"></div><dialog id="panel"></dialog>', encoding='utf-8')
            p.goto(path.as_uri())
            assert not errors, errors
            assert p.locator("main h1").count() == 1, name
            desc = p.evaluate("""() => {
              const text = [...document.querySelectorAll('main p:not(.eyebrow)')].find(p=>p.textContent.length>42);
              return text?.textContent.trim() || document.title;
            }""")
            if name == "quote":
                # Never let the unenhanced page submit personal data by GET.
                p.locator('#quote-box').evaluate("""el=>el.textContent='Enable JavaScript to prepare a local inquiry brief.'""")
            snapshot = p.locator("#site").inner_html().strip()
            preload = '<link rel="preload" as="image" href="assets/hero.webp" fetchpriority="high">\n  ' if name == "index" else ""
            html[name] = f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex, nofollow, noarchive">
  <meta name="theme-color" content="#ffffff">
  <meta name="description" content="{escape(desc)}">
  <title>{escape(p.title())}</title>
  <link rel="icon" href="assets/mark.svg" type="image/svg+xml">
  <link rel="preload" as="font" href="assets/manrope.woff2" type="font/woff2" crossorigin>
  {preload}{styles}
  {scripts}
</head>
<body data-page="{name}">
  <div id="site">{snapshot}</div>
  <dialog id="panel" aria-labelledby="dlg-title"></dialog>
</body>
</html>
'''
        browser.close()
    for name, content in html.items():
        (ROOT/(name+'.html')).write_text('\n'.join(line.rstrip() for line in content.splitlines())+'\n',
                                         encoding='utf-8', newline='\n')
    print(f'Built {len(html)} pages.')


if __name__ == '__main__':
    make()

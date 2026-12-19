"""Smoke test with playwright. The site is a local-only RFQ demo. No messages are sent."""
import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip("/") + "/" if len(sys.argv) > 1 else "http://127.0.0.1:18352/"
def check(engine):
    browser = engine.launch(headless=True)
    context = browser.new_context(viewport={"width":1440,"height":920}, reduced_motion="reduce")
    p = context.new_page()
    errors=[]
    p.on("pageerror", lambda e:errors.append(str(e)))
    p.on("response", lambda r: errors.append([r.url,r.status]) if r.status>=400 else None)
    p.on("request",lambda r:errors.append([r.method,r.url]) if r.method not in ("GET","HEAD") or urlparse(r.url).netloc not in ("",urlparse(BASE).netloc) else None)
    p.set_default_timeout(20000)
    p.set_default_navigation_timeout(45000)
    p.goto(BASE, wait_until="load")
    p.evaluate("document.fonts.ready")
    assert p.locator(".card").count()==3
    p.locator('.slide-nav [data-dir="1"]').click()
    assert p.locator("#idx").inner_text()=="02"
    p.locator('#hero-model').click()
    assert p.locator('#model').input_value()=="VX-33"
    p.keyboard.press("Escape")
    p.locator('.products [data-find]').click()
    assert p.locator('.result').count()==9
    for term,n in [("VX",3),("600x500x250",1),("VE-64",1),("00000",0),("VX-54",1)]:
        p.locator('#query').fill(term)
        assert p.locator('.result').count()==n,term
    p.locator('.result').first.click()
    p.locator("#model").select_option("VX-65")
    if engine.name=="chromium":
        p.evaluate("""navigator.clipboard.writeText=async text=>{window.checkText=text;}""")
        p.locator("[data-share]").click()
        assert p.evaluate("window.checkText").endswith("?model=VX-65")
    p.locator('dialog [data-quote]').click()
    assert p.locator('[name=model]').input_value()=="VX-65"
    assert not p.locator('#rfq').evaluate("form=>form.checkValidity()")
    for name,val in [("person","Catalog Test"),("email","test@example.invalid"),("country","Test"),("qty","42"),("detail","Sample enclosure")]:
        p.locator('[name='+name+']').fill(val)
    p.locator('#rfq button').click()
    assert "VX-65" in p.locator('#brief').input_value()
    if engine.name=="chromium":
        with p.expect_download() as event:p.locator('[data-save]').click()
        assert "Sample enclosure" in Path(event.value.path()).read_text(encoding="utf-8-sig")
        p.locator('[data-copy]').click()
        assert "VX-65" in p.evaluate("window.checkText")
    p.locator('[data-edit]').click()
    assert p.locator('[name=qty]').input_value()=="42"
    p.locator('[data-dismiss]').click()
    p.locator('details summary').nth(1).click()
    p.locator('[data-quote=DOC]').click()
    assert not p.locator('[name=detail]').input_value()
    p.locator('[name=model]').select_option("VD-24")
    p.locator('[name=detail]').fill("Reports")
    p.locator('#rfq button').click()
    p.locator('[data-edit]').click()
    assert p.locator('[name=model]').input_value()=="VD-24"
    p.locator('[data-dismiss]').click()
    with p.expect_download() as event:p.locator('.hero-cta [download]').click()
    assert Path(event.value.path()).read_bytes()==(Path(__file__).resolve().parents[1]/'site/downloads/vantrel-catalog.pdf').read_bytes()
    for width in (320,375,390,540,720,780,1024,1100,1280,1440,1920):
        p.set_viewport_size({"width":width,"height":840})
        assert p.evaluate("document.documentElement.scrollWidth<=window.innerWidth"),width
    p.set_viewport_size({"width":390,"height":844})
    p.goto(BASE+"?lang=zh&model=VE-64")
    assert p.locator('#model').input_value()=="VE-64"
    assert p.locator('html').get_attribute('lang')=='zh-CN'
    p.locator('[data-dismiss]').click()
    p.locator('.burger').click()
    p.locator('#mobile [href="#products"]').click()
    p.wait_for_url("**#products")
    p.locator('.nav-toggle[data-menu=lang]').click()
    p.locator('[data-lang=en]').click()
    assert p.locator('html').get_attribute('lang')=='en'
    p.locator('.card').first.click()
    assert p.locator('dialog').evaluate("d=>d.scrollWidth<=d.clientWidth+1")
    p.locator('[data-dismiss]').click()
    p.locator('#company').scroll_into_view_if_needed()
    p.wait_for_function("Array.from(document.images).every(im=>im.naturalWidth>0)")
    assert not errors,errors
    browser.close()
    print(engine.name,'PASS')

if __name__ == "__main__":
    with sync_playwright() as pw:
        check(pw.chromium)
        check(pw.webkit)

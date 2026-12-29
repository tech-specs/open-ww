"""Run from the repository root after building. Requires Playwright and Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

url = Path("dist/Open-WW.html").resolve().as_uri()

with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=os.environ.get("WW_CHROME"))
    context = browser.new_context(offline=True, accept_downloads=True)
    page = context.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)[:160]))
    page.on("dialog", lambda dialog: dialog.accept())
    page.goto(url)
    assert page.locator("#boot").is_hidden(), errors
    assert page.locator("#results li").count() == 4
    assert page.locator('footer a[href="./download.html"]').count()==0
    page.focus(".skip")
    page.keyboard.press("Enter")
    assert page.evaluate("document.activeElement.id==='main' && getComputedStyle(document.activeElement).outlineStyle==='solid'")
    page.click('#start-tour')
    for screen in ['lookup','compose','study','sources']:
        page.wait_for_selector('#'+screen)
        page.click('#advance')
    assert page.locator('#tour').is_hidden()
    assert page.evaluate("document.activeElement.id==='start-tour'")
    page.click('nav [href="#lookup"]')
    page.click("[data-open-learning-settings]")
    page.click("#reading-preset")
    assert page.is_checked("[data-learning-preference=largeText]")
    page.click("[data-reset-learning-preferences]")
    page.keyboard.press('Escape')
    page.fill("#query", "puellā")
    assert page.locator("#results li").count() == 1
    page.click("#results .primary")
    page.wait_for_selector("#compose")
    page.click("text=Edit word")
    page.fill("#edit-form", "puellam")
    page.fill("#edit-note", "<b>accusative</b>")
    page.press("#edit-note", "Enter")
    assert page.locator("#word-0-3 bdi").inner_text() == "puellam"
    assert "<b>accusative</b>" in page.inner_text("#details")
    page.fill("#title", "Practice")
    page.fill(".sentence-note", "Try a different word order")
    page.click("#another")
    page.select_option("#language", "hbo")
    page.click("#palette button:first-child")
    page.fill("#word", "שָׁלוֹם")
    page.press("#word", "Enter")
    page.click("#draft button:text('Earlier')")
    assert page.locator("#word-1-0 bdi").inner_text() == "שָׁלוֹם"
    page.click("#undo")
    assert page.locator("#word-1-1 bdi").inner_text() == "שָׁלוֹם"
    page.click("#redo")
    page.click("#draft button:text('Remove sentence 1')")
    assert page.locator("#word-0-0").get_attribute("aria-pressed") == "true"
    page.click("#undo")
    with page.expect_download() as result:
        page.click("#backup")
    backup = result.value.path().read_bytes()
    page.click("#new")
    page.set_input_files("#file", dict(name="work.json", mimeType="application/json", buffer=backup))
    page.wait_for_selector("#word-1-0")
    page.set_input_files("#file", dict(name="bad.json", mimeType="application/json", buffer=b"{}"))
    page.wait_for_selector("#message:text('unchanged')")
    page.reload()
    assert page.input_value("#title") == "Practice"
    assert page.input_value(".sentence-note") == "Try a different word order"
    assert page.locator("#word-1-0 bdi").inner_text() == "שָׁלוֹם"
    page.click("[data-open-learning-settings]")
    page.check("[data-learning-preference=largeText]")
    page.keyboard.press("Escape")
    assert page.evaluate("document.activeElement.hasAttribute('data-open-learning-settings')")
    axe = os.getenv("WW_AXE")
    if axe:
        page.add_script_tag(path=axe)
    for view in ["lookup", "compose", "study", "sources"]:
        page.click(f'nav [href="#{view}"]')
        page.wait_for_selector("#"+view)
        for width in [320, 768, 1920, 1280]:
            page.set_viewport_size({"width": width, "height": 820})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (view, width)
        if axe:
            issues = page.evaluate("""async()=> (await axe.run(document, {runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])""")
            assert not issues, (view, str(issues)[:500])
    # Both reference packs must work in the portable file without fetching data.
    page.click('nav [href="#lookup"]')
    page.select_option('#target-language','grc')
    assert page.input_value('#language')==page.input_value('#deck')=='grc'
    page.select_option('#mode','english')
    page.fill('#query','bank')
    page.locator('#sense').select_option(label=next(x for x in page.locator('#sense option').all_text_contents() if 'sloping land' in x))
    assert 'ὄχθη' in page.inner_text('#related')
    for width in [320, 768, 1920, 1280]:
        page.set_viewport_size({'width':width,'height':820})
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), ("English sense",width)
    if axe:
        assert not page.evaluate("async()=> (await axe.run(document, {runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']})).violations.map(v=>v.id)")
    assert page.locator('#results').is_hidden()
    page.locator('#sense').select_option(label=next(x for x in page.locator('#sense option').all_text_contents() if 'flight maneuver' in x))
    assert 'No editorial concept link' in page.inner_text('#related')
    page.select_option('#mode','standard')
    page.fill('#query','λόγου')
    assert 'Genitive singular' in page.inner_text('#results')
    page.fill('#query','δημοκρατία')
    page.click('#results details summary >> nth=0')
    assert 'democracy' in page.inner_text('#results')
    for lang,count,prefix in [('grc',24,'λογος'),('hbo',22,'מלך')]:
        page.select_option('#target-language',lang)
        page.locator('#browse').evaluate('(node)=>node.open=true')
        assert page.locator('#alphabet button').count()==count
        page.click('#alphabet button:nth-child(3)')
        first=page.locator('#page-entries bdi').first.inner_text()
        page.click('#next-page')
        assert page.locator('#page-entries bdi').first.inner_text()!=first
        page.click('#prev-page')
        assert first==page.locator('#page-entries bdi').first.inner_text()
        page.fill('#prefix',prefix)
        page.click('#page-entries summary >> nth=0')
        page.locator('#page-entries .article-text').first.wait_for(state='visible')
        page.click('#keys summary')
        page.click('#clear-query')
        for letter in prefix:
            page.get_by_text(letter,exact=True).and_(page.locator('#keyboard button')).click()
        assert page.input_value('#query')==prefix
        assert page.locator('#results article').count()
        for width in [320,768,1920,1280]:
            page.set_viewport_size({'width':width,'height':820})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (lang,width)
        if axe:
            issues=page.evaluate("""async()=> (await axe.run(document, {runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])""")
            assert not issues,(lang,str(issues)[:500])
    assert page.locator('#query').get_attribute('dir')=='rtl'
    page.click('#reading summary')
    page.click('#use-passage')
    page.wait_for_selector('#word-2-0')
    assert page.locator('#word-2-0').bounding_box()['x']>page.locator('#word-2-1').bounding_box()['x']
    assert page.locator('.reading').last.get_attribute('dir')=='rtl'
    page.click('#draft button:text("Later")')
    assert page.inner_text('#word-2-0 bdi')=='אֱלֹהִים'
    page.reload()
    assert page.input_value('#target-language')=='hbo'
    assert page.inner_text('#word-2-0 bdi')=='אֱלֹהִים'
    page.select_option('#target-language','grc')
    assert page.inner_text('#word-2-0 bdi')=='אֱלֹהִים'
    page.click('#word-2-0')
    page.click('#details button:text("See dictionary")')
    assert page.input_value('#target-language')=='hbo'
    page.select_option('#target-language','la')
    page.click('nav [href="#compose"]')
    page.locator('#find-english').evaluate('(node)=>node.open=true')
    page.fill('#english-word','be')
    assert 'sum' in page.inner_text('#choices')
    page.locator('#compose-sense').select_option(label=next(x for x in page.locator('#compose-sense option').all_text_contents() if 'quality of being' in x))
    assert 'sum' in page.inner_text('#choices')
    page.uncheck('#show-gloss')
    assert page.locator('#palette small').count()==0
    page.check('#show-gloss')
    page.click('nav [href="#study"]')
    page.click("#study-content button:text('Start practice')")
    page.fill("#recall-answer", "private-sample-answer")
    page.press("#recall-answer", "Enter")
    page.click("text=I recalled it")
    assert "private-sample-answer" not in page.evaluate("JSON.stringify(localStorage)")
    page.click('nav [href="#compose"]')
    page.evaluate("localStorage.setItem('open-ww.document.v1','other-tab')")
    page.click("#another")
    assert "paused" in page.inner_text("#saveState")
    assert page.evaluate("localStorage.getItem('open-ww.document.v1')") == "other-tab"
    assert not errors, errors
    print("Portable workflow, reflow, practice and recovery passed", "with axe" if axe else "")
    context.close()
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory="site"))
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        context = browser.new_context()
        page = context.new_page()
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        page.wait_for_function("navigator.serviceWorker.controller !== null", timeout=10000)
        context.set_offline(True)
        page.reload()
        page.wait_for_selector("#results li", timeout=5000)
        page.select_option('#target-language','grc')
        page.fill('#query','λόγος')
        assert 'n63772' in page.inner_text('#results')
        page.select_option('#target-language','hbo')
        assert 'H4428' in page.inner_text('#results')
        page.click('footer a[href="./download.html"]', trial=True)
        page.goto(f"http://127.0.0.1:{server.server_port}/download.html")
        page.select_option('#platform','linux')
        assert page.locator('#builds li:visible').count()==3
        page.select_option('#platform','windows')
        assert page.locator('#builds li:visible').count()==2
        page.select_option('#platform','mac')
        assert page.locator('#builds li:visible').count()==1
        page.select_option('#platform','')
        assert page.locator('#builds li:visible').count()==6
        print("Hosted reload and download filters from local cache passed")
    finally:
        server.shutdown()
        browser.close()

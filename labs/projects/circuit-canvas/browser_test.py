"""Optional actual browser smoke test. Run with Playwright and Chromium installed."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parent
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as p:
        override=os.environ.get("CIRCUIT_CHROMIUM")
        browser=p.chromium.launch(executable_path=override or None,args=["--no-sandbox"])
        for width in (390,768,1440):
            page=browser.new_page(viewport={"width":width,"height":900})
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.goto(url)
            page.get_by_role("button",name="A input").click()
            page.get_by_role("button",name="B input").click()
            assert page.locator(".output").all_text_contents()==["Sum0","Carry1"]
            page.get_by_role("button",name="Full adder",exact=True).click()
            page.get_by_role("button",name="Load inputs 1, 1, 1").click()
            assert page.locator(".output").all_text_contents()==["Sum1","Cout1"]
            page.get_by_role("button",name="Reset all to 0").click()
            assert page.locator(".output").all_text_contents()==["Sum0","Cout0"]
            page.get_by_role("button",name="Sum = 0 · Carry = 1").click()
            assert page.locator("#quiz-feedback").inner_text().startswith("Correct!")
            page.get_by_role("button",name="Next challenge").click()
            assert page.locator("#quiz-status").inner_text()=="2 / 6"
            assert not errors,errors
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth+1")
            page.close()
        browser.close()
    print("Browser smoke passed at 390, 768 and 1440 px")
finally:
    server.shutdown()

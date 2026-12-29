from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import os

root=Path(__file__).parent
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1440,'height':1000})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url);page.locator('#route .summary').wait_for();assert page.locator('.station').count()==18
  page.locator('#start').select_option('northgate');page.locator('#end').select_option('museum');page.get_by_role('button',name='Find my route').click();assert page.locator('#route .summary strong').inner_text().startswith('3')
  page.get_by_role('button',name='Swap start and destination').click();assert page.locator('#start').input_value()=='museum';assert page.locator('#end').input_value()=='northgate'
  page.get_by_role('button',name='Central, lines A, B').focus();page.keyboard.press('Enter');assert page.locator('#stationDetail h3').inner_text()=='Central';page.get_by_role('button',name='Set as destination').click();assert page.locator('#end').input_value()=='central'
  page.get_by_role('radio',name='Fewer transfers').check();page.get_by_role('button',name='Find my route').click();assert 'Fewest transfers' in page.locator('#route').inner_text()
  page.get_by_role('button',name='Zoom in').click();assert page.locator('#map').get_attribute('viewBox')!='0 0 610 580';page.get_by_role('button',name='Reset zoom').click();assert page.locator('#map').get_attribute('viewBox')=='0 0 610 580'
  page.locator('#start').select_option('central');page.locator('#end').select_option('central');page.get_by_role('button',name='Find my route').click();assert 'already at' in page.locator('#route').inner_text()
  page.reload();page.locator('#route .summary').wait_for();page.screenshot(path='/tmp/metroloom-desktop.png',full_page=True)
  page.set_viewport_size({'width':390,'height':844});page.emulate_media(reduced_motion='reduce');assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth');page.screenshot(path='/tmp/metroloom-mobile.png',full_page=True)
  assert not errors,errors
  browser.close()
 print('Chromium UI: map, route, swap, keyboard station, preference, zoom, same-station, responsive width and page-error checks passed.')
finally:server.shutdown()

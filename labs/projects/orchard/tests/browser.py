from pathlib import Path
import os
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
with sync_playwright() as p:
    executable=os.environ.get('ORCHARD_CHROMIUM')
    browser=p.chromium.launch(executable_path=executable,headless=True)
    page=browser.new_page(viewport={'width':1440,'height':1000})
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.goto(url)
    assert page.locator('.plant-card').count()==4
    assert page.locator('#stat-due').inner_text()=='2'
    page.screenshot(path='/tmp/orchard-desktop.png',full_page=True)
    page.locator('.filters [data-filter=due]').click()
    assert page.locator('.plant-card').count()==2
    page.get_by_role('button',name='Mark watered: Milo',exact=True).click()
    assert page.locator('.plant-card').count()==1
    assert page.locator('#stat-due').inner_text()=='1'
    assert page.locator('#search').evaluate('(el) => document.activeElement === el')
    page.locator('.filters [data-filter=all]').click()
    page.locator('#search').fill('Bedroom')
    assert page.locator('.plant-card h3').all_inner_texts()==['Pip']
    page.locator('#search').fill('not a plant')
    assert page.get_by_text('Nothing to tend here.').is_visible()
    page.get_by_role('button',name='Show all plants').click()
    page.get_by_role('button',name='Add plant').click()
    page.locator('input[name=name]').fill('Basil')
    page.locator('input[name=location]').fill('Balcony')
    page.locator('select[name=type]').select_option('other')
    page.get_by_role('button',name='Save plant').click()
    assert page.get_by_role('heading',name='Basil',exact=True).is_visible()
    assert page.get_by_role('button',name='Edit Basil').evaluate('(el) => document.activeElement === el')
    page.get_by_role('button',name='Edit Basil').click()
    page.locator('input[name=name]').fill('Herbie')
    page.get_by_role('button',name='Save plant').click()
    page.reload()
    assert page.get_by_role('heading',name='Herbie',exact=True).is_visible()
    assert page.get_by_role('button',name='Watered today: Milo').is_disabled()
    page.get_by_role('button',name='Care calendar').click()
    assert page.locator('.day:not(.empty-day)').count()>=28
    day=page.locator('.day:not(.empty-day)').last
    day.click()
    assert day.evaluate('(el) => document.activeElement === el')
    month=page.locator('#month-label').inner_text()
    page.get_by_role('button',name='Next month').click()
    assert month!=page.locator('#month-label').inner_text()
    page.get_by_role('button',name='Previous month').click()
    assert month==page.locator('#month-label').inner_text()
    page.get_by_role('button',name='Watering journal').click()
    assert page.get_by_text('Milo watered',exact=True).is_visible()
    page.get_by_role('button',name='My garden').click()
    page.get_by_role('button',name='Edit Herbie').click()
    page.once('dialog',lambda d:d.accept())
    page.get_by_role('button',name='Delete plant').click()
    assert page.get_by_role('heading',name='Herbie',exact=True).count()==0
    assert page.locator('#new-plant').evaluate('(el) => document.activeElement === el')
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path='/tmp/orchard-mobile.png',full_page=True)
    assert not errors,errors
    print('PASS: browser garden filters, watering + disabled state, journal, search, empty, add/edit/delete, persistence, month navigation, mobile no overflow; no page errors')
    browser.close()

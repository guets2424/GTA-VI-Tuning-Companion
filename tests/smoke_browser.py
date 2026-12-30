"""Optional browser smoke test: run against npm run preview, with Python Playwright and Chromium."""
import os
from playwright.sync_api import sync_playwright
URL=os.environ.get('PWA_TEST_URL','http://127.0.0.1:4173/')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':393,'height':852},is_mobile=True,has_touch=True,device_scale_factor=3)
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.goto(URL)
    for label,heading in [('Véhicules','Véhicules'),('Atelier','Atelier'),('Ateliers','Ateliers'),('Garage','Mon Garage')]:
        button=page.get_by_role('button',name=label,exact=True)
        button.click()
        assert button.get_attribute('aria-current')=='page'
        assert page.get_by_role('heading',name=heading,exact=True).is_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    print('PASS mobile navigation + no horizontal overflow')
    page.get_by_role('button',name='Véhicules',exact=True).click()
    page.get_by_role('searchbox').fill('Cheetah')
    assert page.get_by_role('heading',name='’95 Grotti Cheetah',exact=True).is_visible()
    page.get_by_role('button',name='Ouvrir dans l’atelier').first.click()
    assert page.get_by_role('heading',name='Atelier',exact=True).is_visible()
    assert page.get_by_text('non calculables',exact=True).is_visible()
    page.get_by_role('button',name='Guidé',exact=True).click()
    assert page.get_by_role('heading',name='Optimisation indisponible').is_visible()
    print('PASS search, selection, guided mode does not invent a build')
    page.get_by_role('button',name='Ateliers',exact=True).click()
    page.get_by_role('searchbox').fill('Euroform')
    assert page.get_by_role('heading',name='Euroform Automotive').is_visible()
    assert page.get_by_text('1 ateliers',exact=True).is_visible()
    print('PASS shop search')
    theme=page.get_by_role('button',name='Thème OLED')
    assert theme.get_attribute('aria-pressed')=='true'
    theme.click()
    page.wait_for_function("JSON.parse(localStorage.getItem('gtavi-tuning:settings')).theme === 'dark'")
    page.reload()
    assert theme.get_attribute('aria-pressed')=='false'
    print('PASS settings persistence after reload')
    page.evaluate('navigator.serviceWorker.ready')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    assert page.evaluate("fetch('./manifest.webmanifest').then(r=>r.ok)")
    context.set_offline(True)
    page.reload(wait_until='load')
    assert page.get_by_text('Hors ligne',exact=True).is_visible()
    page.get_by_role('button',name='Garage',exact=True).click()
    assert page.get_by_role('heading',name='Mon Garage').is_visible()
    assert theme.get_attribute('aria-pressed')=='false'
    print('PASS installed service worker, offline reload, navigation and settings')
    context.set_offline(False)
    page.set_viewport_size({'width':320,'height':568})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.set_viewport_size({'width':1280,'height':800})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors,errors
    print('PASS 320px, 1280px, no uncaught browser errors')
    browser.close()

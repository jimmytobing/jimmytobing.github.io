from playwright.sync_api import sync_playwright, expect
import time, urllib.request, json, os, struct, re, subprocess, sys, atexit
from pathlib import Path
url='http://localhost:8765/v2/'
server=subprocess.Popen([sys.executable,'-m','http.server','8765','--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
atexit.register(lambda: server.terminate() if server.poll() is None else None)
for i in range(30):
    try:
        urllib.request.urlopen(url,timeout=1).close()
        break
    except OSError:
        time.sleep(1)
with sync_playwright() as p:
    engine=os.environ.get('TEST_BROWSER','chromium')
    browser=getattr(p,engine).launch()
    context=browser.new_context(viewport={'width':int(os.environ.get('TEST_WIDTH','390')),'height':844},accept_downloads=True)
    context.add_init_script("localStorage.setItem('family-trip-2027-timeline-v2', JSON.stringify({'s13-0-0':true}))")
    page=context.new_page()
    errors=[]; external=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: external.append(r.url) if not r.url.startswith('http://localhost:8765/') and not r.url.startswith('data:') else None)
    asset_failures=[]
    page.on('response', lambda r: asset_failures.append(r.url) if r.status>=400 and any(x in r.url for x in ('/v2/vendor/','/v2/assets/','/v2/src/','/v2/data/')) else None)
    csp=[]
    page.on('console',lambda m: csp.append(m.text) if m.text.startswith('CSP-VIOLATION:') else None)
    context.add_init_script("document.addEventListener('securitypolicyviolation',e=>console.error('CSP-VIOLATION:'+e.violatedDirective+':'+e.blockedURI))")
    page.goto(url)
    expect(page.get_by_role('heading',name='Japan & Singapore Family Adventure 2027')).to_be_visible()
    expect(page.get_by_role('button',name=re.compile('^Perbesar foto'))).to_have_count(4)
    cover=page.locator('.photo-collage').first
    expect(cover).to_have_attribute('data-photo-count','4')
    assert cover.locator('button').first.evaluate("(el)=>el.getBoundingClientRect().width") > cover.locator('button').nth(1).evaluate("(el)=>el.getBoundingClientRect().width")
    assert cover.locator('button').first.evaluate("(el)=>el.getBoundingClientRect().height") > cover.locator('button').nth(1).evaluate("(el)=>el.getBoundingClientRect().height")
    cover.locator('button').first.click()
    expect(page.locator('dialog[open]')).to_be_visible()
    page.locator('dialog[open]').get_by_role('button',name='Berikutnya').click()
    expect(page.locator('dialog[open]').get_by_text('2/4',exact=True)).to_be_visible()
    page.locator('dialog[open]').get_by_role('button',name='Tutup foto').click()
    expect(page.get_by_test_id('day-count')).to_have_text('8')
    expect(page.get_by_test_id('activity-count')).to_have_text('102')
    expect(page.get_by_test_id('task-count')).to_have_text('1/376')
    expect(page.locator('.app-dock svg')).to_have_count(5)
    assert page.locator('.app-dock').evaluate("(el)=>getComputedStyle(el).position") == 'fixed'
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    page.get_by_role('button',name='Ganti tema').click()
    expect(page.locator('html')).to_have_attribute('data-theme','dark')
    page.get_by_role('link',name='Itinerary',exact=True).click()
    expect(page.get_by_role('button',name='Day 01')).to_be_visible()
    expect(page.locator('article').first).to_be_visible()
    page.get_by_role('button',name='Tutup semua timeline').click()
    expect(page.get_by_role('checkbox')).to_have_count(0)
    page.get_by_role('button',name='Buka semua timeline').click()
    first=page.get_by_role('checkbox').first
    expect(first).to_be_checked()
    first.uncheck()
    page.get_by_role('link',name='Cetak itinerary',exact=True).click()
    expect(page.locator('.print-day')).to_have_count(8)
    expect(page.locator('.print-activity')).to_have_count(102)
    expect(page.locator('.print-task')).to_have_count(376)
    expect(page.get_by_role('button',name='Cetak / Simpan PDF')).to_be_visible()
    page.get_by_role('link',name='Kembali ke itinerary').click()
    page.reload()
    expect(page.get_by_role('checkbox').first).not_to_be_checked()
    assert page.evaluate("JSON.parse(localStorage.getItem('family-trip-2027-timeline-v2'))['s13-0-0']") is True
    for n in range(2,9):
        page.get_by_role('button',name=f'Day {n:02}').click()
        expect(page.get_by_role('button',name=f'Day {n:02}')).to_have_attribute('aria-pressed','true')
        expect(page.locator('article').first).to_be_visible()
    page.get_by_role('link',name='Checklist',exact=True).click()
    expect(page.get_by_role('heading',name='Checklist timeline')).to_be_visible()
    page.get_by_role('button',name='Day 01').click()
    page.get_by_role('button',name='Selesai',exact=True).click()
    expect(page.get_by_text('Tidak ada task dalam filter ini.')).to_be_visible()
    page.get_by_role('link',name='Budget',exact=True).click()
    expect(page.get_by_role('heading',name='Budget planner')).to_be_visible()
    page.get_by_label('Taksi Haneda').fill('600000')
    page.reload()
    expect(page.get_by_label('Taksi Haneda')).to_have_value('600000')
    page.get_by_role('link',name='Lainnya',exact=True).click()
    page.get_by_role('link',name='Checklist persiapan',exact=True).click()
    expect(page.get_by_role('heading',name='Checklist persiapan')).to_be_visible()
    expect(page.get_by_role('checkbox')).to_have_count(10)
    page.get_by_role('checkbox').first.check()
    page.reload()
    expect(page.get_by_role('checkbox').first).to_be_checked()
    page.get_by_role('link',name='Lainnya',exact=True).click()
    expect(page.get_by_role('heading',name='Tampilan')).to_be_visible()
    # Extended module and backup tests, before exercising the original offline gate.
    page.get_by_role('link',name='Penginapan',exact=True).click()
    expect(page.get_by_role('heading',name='Penginapan',exact=True)).to_be_visible()
    expect(page.get_by_role('heading',name='Our home in Tokyo — apartemen Sho')).to_be_visible()
    expect(page.get_by_role('button',name=re.compile('^Perbesar foto'))).to_have_count(4)
    page.get_by_role('link',name='Lainnya',exact=True).click()
    page.get_by_role('link',name='Food guide',exact=True).click()
    expect(page.get_by_role('heading',name='Food guide',exact=True)).to_be_visible()
    expect(page.locator('article')).to_have_count(12)
    page.get_by_role('button',name=re.compile('^Perbesar foto')).first.click()
    dialog=page.locator('dialog[open]')
    expect(dialog).to_be_visible()
    expect(dialog.locator('img')).to_be_visible()
    page.wait_for_function("document.querySelector('dialog[open] img')?.naturalWidth > 0")
    dialog.get_by_role('button',name='Tutup foto').click()
    expect(dialog).to_have_count(0)
    page.get_by_role('link',name='Lainnya',exact=True).click()
    page.get_by_role('link',name='Reservasi & antrean',exact=True).click()
    expect(page.locator('article')).to_have_count(15)
    page.get_by_role('link',name='Lainnya',exact=True).click()
    page.get_by_role('link',name='Referensi resmi',exact=True).click()
    expect(page.locator('section a[target="_blank"]')).to_have_count(24)
    page.get_by_role('link',name='Lainnya',exact=True).click()
    # Export a complete snapshot and verify it contains the user changes.
    with page.expect_download() as download:
        page.get_by_role('button',name='Unduh backup JSON').click()
    snapshot=json.loads(Path(download.value.path()).read_text())
    assert snapshot['schema']=='family-trip-v2' and snapshot['version']==1
    assert len(snapshot['progress'])==376 and len(snapshot['prep'])==10
    assert snapshot['progress']['s13-0-0'] is False
    assert snapshot['prep']['prep-0'] is True and snapshot['budget']['b1']==600000
    legacy=page.evaluate("localStorage.getItem('family-trip-2027-timeline-v2')")
    # Reject malformed input without changing stored state.
    invalid={**snapshot,'budget':{'b1':-1}}
    page.once('dialog', lambda d: d.accept())
    page.get_by_label('Pulihkan backup').set_input_files({'name':'invalid.json','mimeType':'application/json','buffer':json.dumps(invalid).encode()})
    expect(page.get_by_text('Isi backup tidak valid',exact=True)).to_be_visible()
    assert page.evaluate("JSON.parse(localStorage.getItem('family-trip-v2-budget')).b1")==600000
    # Restore a modified snapshot; original legacy state remains untouched.
    snapshot['budget']['b1']=650000
    snapshot['prep']['prep-0']=False
    snapshot['theme']='light'
    page.once('dialog',lambda d:d.accept())
    page.get_by_label('Pulihkan backup').set_input_files({'name':'backup.json','mimeType':'application/json','buffer':json.dumps(snapshot).encode()})
    expect(page.locator('html')).to_have_attribute('data-theme','light')
    expect(page.get_by_role('heading',name='Lainnya',exact=True)).to_be_visible()
    assert page.evaluate("localStorage.getItem('family-trip-2027-timeline-v2')")==legacy
    page.get_by_role('link',name='Budget',exact=True).click()
    expect(page.get_by_label('Taksi Haneda')).to_have_value('650000')
    page.get_by_role('link',name='Lainnya',exact=True).click()
    page.get_by_role('link',name='Checklist persiapan',exact=True).click()
    expect(page.get_by_role('checkbox').first).not_to_be_checked()
    page.get_by_role('checkbox').first.check()
    page.once('dialog',lambda d:d.accept())
    page.get_by_role('button',name='Reset checklist persiapan').click()
    expect(page.get_by_role('checkbox').first).not_to_be_checked()
    page.get_by_role('link',name='Checklist',exact=True).click()
    page.get_by_role('button',name='Day 01').click()
    page.get_by_role('checkbox').first.check()
    page.once('dialog',lambda d:d.accept())
    page.get_by_role('button',name='Reset checklist perjalanan').click()
    expect(page.get_by_role('checkbox').first).not_to_be_checked()
    assert page.evaluate("localStorage.getItem('family-trip-2027-timeline-v2')")==legacy
    # Test legacy alias semantics in isolation, without writing legacy state.
    result=page.evaluate("""async () => {
      const {projectLegacy}=await import('./src/legacy.js');
      const group=projectLegacy({'group-v4-day1':true},{});
      const alias=projectLegacy({}, {'s13-2-0':true,'s13-2-0-sub1':true});
      const partial=projectLegacy({}, {'s13-2-0':true,'s13-2-0-sub1':false});
      const migrated=projectLegacy({}, {'__timelineMergeV1':true,'s13-2-0':true});
      return [group['s13-0-0'],alias['s13-2-0'],partial['s13-2-0'],migrated['s13-2-0']];
    }""")
    assert result==[True,True,False,True], result
    page.get_by_role('link',name='Beranda',exact=True).click()
    expect(page.get_by_test_id('task-count')).to_have_text('0/376')
    page.get_by_role('link',name='Itinerary',exact=True).click()
    page.evaluate("Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('service worker not ready')),15000))])")
    page.reload()
    page.wait_for_function("navigator.serviceWorker.controller !== null")
    # Exercise actual opt-in thumbnail cache once; other engines test cached core.
    if engine=='chromium' and os.environ.get('TEST_WIDTH','390')=='390':
        page.get_by_role('link',name='Lainnya',exact=True).click()
        page.get_by_role('button',name='Unduh thumbnail untuk offline').click()
        expect(page.get_by_role('status')).to_have_text(re.compile(r'Foto thumbnail tersimpan: \d+/\d+; gagal 0'),timeout=180000)
        assert page.evaluate("caches.open('family-trip-v2-thumbnails-1').then(c=>c.keys()).then(k=>k.length)")>0
        page.get_by_role('link',name='Itinerary',exact=True).click()
    # Verify the actual origin is unavailable on every engine, independently
    # of the browser's network-emulation implementation.
    server.terminate()
    server.wait(timeout=10)
    try:
        urllib.request.urlopen(url,timeout=2).close()
    except OSError:
        pass
    else:
        raise AssertionError('Origin still reachable after server shutdown')
    if engine=='chromium':
        context.set_offline(True)
    page.reload(wait_until='domcontentloaded')
    expect(page.get_by_role('button',name='Day 01')).to_be_visible()
    if engine=='chromium' and os.environ.get('TEST_WIDTH','390')=='390':
        photo=page.get_by_role('button',name=re.compile('^Perbesar foto')).first
        photo.click()
        page.wait_for_function("document.querySelector('dialog[open] img')?.naturalWidth > 0")
        page.locator('dialog[open]').get_by_role('button',name='Tutup foto').click()
    # Use a never-requested URL for the cache-miss case. HTTP cache may
    # legitimately contain previously viewed photos, even with origin offline.
    photo_state=page.evaluate("""async () => {
      const data=await (await fetch('./data/day-01.json')).json();
      const path='../'+data.activities[0].photos[0].src;
      const cache=await caches.open('family-trip-v2-thumbnails-1');
      const cached=await cache.match(path);
      const missUrl=new URL(path,location.href);
      missUrl.searchParams.set('offline-test-miss',String(Date.now())+'-'+Math.random());
      if(await cache.match(missUrl.href))throw Error('Cache-miss fixture already cached');
      const miss=await fetch(missUrl.href,{cache:'no-store'});
      const result={cached:!!cached,missOk:miss.ok,missType:miss.headers.get('Content-Type'),missFallback:miss.headers.get('X-Family-Photo-Fallback')};
      if(cached){const hit=await fetch(path,{cache:'no-store'});result.hitOk=hit.ok;result.hitType=hit.headers.get('Content-Type');result.hitFallback=hit.headers.get('X-Family-Photo-Fallback');}
      return result;
    }""")
    assert photo_state['missOk'] and photo_state['missFallback']=='1' and photo_state['missType']=='image/svg+xml',photo_state
    if engine=='chromium' and os.environ.get('TEST_WIDTH','390')=='390':
        assert photo_state['cached'] and photo_state['hitOk'] and photo_state['hitFallback'] is None and photo_state['hitType'].startswith('image/'),photo_state
    else:
        assert not photo_state['cached'],photo_state
    page.get_by_role('button',name='Day 08').click()
    expect(page.get_by_text('Home sweet home',exact=True)).to_be_visible()
    assert not asset_failures, asset_failures
    assert not csp, csp
    assert not errors, errors
    assert not external, external
    browser.close()
    print('PASS:',engine,os.environ.get('TEST_WIDTH','390'),'navigation, all guides, backup/restore, legacy aliases, offline, CSP, local assets')

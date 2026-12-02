"""Uji integrasi demo. Butuh Playwright Python dan Chromium lokal."""
import os
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
    ctx=browser.new_context(permissions=['microphone'],viewport={'width':390,'height':844})
    p=ctx.new_page(); errors=[];p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('dialog',lambda d:d.accept())
    base=os.environ.get('DEMO_URL','http://localhost:8000')
    p.goto(base);p.get_by_role('button',name='Alya Zahra',exact=False).click()
    def page(path):p.evaluate('(s)=>location.hash=s',path)
    def switch(name):
        p.get_by_role('link',name='Keluar').click()
        p.get_by_role('button',name=name,exact=False).click()
    page('bab/1');p.get_by_role('link',name='Kalam · Berbicara').click()
    expect(p.get_by_text('Teman bertanya').first).to_be_visible()
    page('soal/b1-s1-p1');p.locator('#finish').click()
    expect(p.locator('#msg')).to_contain_text('masih kosong')
    p.locator('#question audio').evaluate('(a)=>a.play()')
    expect(p.locator('#question audio')).to_have_js_property('paused',False)
    for i in range(10):
        if i: p.locator('[data-num]').nth(i).click()
        if i==0:
            p.locator('[data-opt]').nth(1).click()
        p.locator('[data-opt]').first.click()
        expect(p.locator('#progress')).to_contain_text(str(i+1)+' dari 10')
        if i==3:
            p.reload();expect(p.locator('[data-num]').nth(3)).to_have_class('now')
            expect(p.locator('[data-num]').nth(3)).to_contain_text('✓')
    p.locator('#finish').click();expect(p.locator('.pair')).to_have_count(5)
    expect(p.locator('.pair').first).to_contain_text('Nomor 1 dan 2')
    first=p.url.split('#')[1]
    day=datetime.now(timezone.utc).astimezone(__import__('zoneinfo').ZoneInfo('Asia/Jakarta')).strftime('%d/%m/%Y')
    expect(p.locator('main')).to_contain_text(day)
    page('soal/b2-w');p.locator('[data-num]').nth(25).click()
    p.locator('[data-key="ق"]').click();expect(p.locator('#answer')).to_have_value('ق')
    p.locator('[data-key="Hapus"]').click();expect(p.locator('#answer')).to_have_value('')
    p.locator('#answer').fill('سمكة');p.reload();expect(p.locator('#answer')).to_have_value('سمكة')
    page('soal/semua');p.locator('[data-num]').nth(3).click();expect(p.locator('.keys')).to_be_visible()
    p.locator('[data-num]').nth(2).click();expect(p.locator('#rec')).to_be_visible()
    # Simulasi izin ditolak, kemudian pulihkan API dan rekam lagi.
    p.evaluate("() => {window.realGUM=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async()=>{throw Error('denied')};}")
    p.locator('#rec').click();expect(p.locator('#notice')).to_contain_text('Izinkan mikrofon')
    p.evaluate('() => {navigator.mediaDevices.getUserMedia=window.realGUM}')
    p.evaluate("""() => {window.realPut=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){if(String(k).startsWith('sound:'))throw Error('storage unavailable');return window.realPut.call(this,v,k)}}""")
    p.locator('#rec').click();p.wait_for_timeout(750);p.locator('#stop').click()
    expect(p.locator('#retrySound')).to_be_visible();expect(p.locator('#progress')).to_contain_text('0 dari 50')
    p.evaluate('() => {IDBObjectStore.prototype.put=window.realPut}')
    p.locator('#retrySound').click()
    expect(p.locator('#progress')).to_contain_text('1 dari 50')
    p.reload();p.locator('#listen').click();expect(p.locator('#mine')).to_have_js_property('paused',False)
    page('hasil/contoh-3');expect(p.locator('main')).to_contain_text('5 rekaman menunggu guru')
    switch('Rafi Hasan');page(first);expect(p.locator('main')).to_contain_text('tidak tersedia')
    page('nilai');expect(p.locator('main')).not_to_contain_text('Alya Zahra')
    page('guru');expect(p.locator('main')).not_to_contain_text('Dashboard guru')
    switch('Bu Salma');p.get_by_role('button',name='Latihan per Bab',exact=True).click();p.select_option('#ch','2')
    expect(p.locator('main')).to_contain_text('Rafi Hasan')
    page('hasil/contoh-3');p.locator('[data-play]').first.click()
    for i in range(20,25):
        p.locator('#note'+str(i)).fill('Sesuai contoh dialog.')
        p.locator(f'[data-grade="{i}"][data-val="1"]').click()
        expect(p.locator('.pending')).to_have_count(24-i)
    expect(p.locator('main')).to_contain_text('Nilai akhir')
    switch('Alya Zahra');page('hasil/contoh-3');expect(p.locator('main')).to_contain_text('Sesuai contoh dialog.')
    expect(p.locator('main')).to_contain_text('Selesai dinilai')
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors,errors
    browser.close()
    print('Lulus: alur siswa, audio, navigator, muat ulang, mikrofon simulasi, akses demo, pemeriksaan dan rekap.')


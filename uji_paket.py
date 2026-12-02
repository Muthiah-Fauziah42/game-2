"""Uji pemutar, perekam, keyboard dan hasil pada paket campuran serta Kalam."""
import os
from playwright.sync_api import sync_playwright,expect

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
    page=browser.new_page(permissions=['microphone']);page.on('dialog',lambda d:d.accept())
    page.goto(os.environ.get('DEMO_URL','http://localhost:8000'))
    page.get_by_role('button',name='Rafi Hasan',exact=False).click()
    packs=page.evaluate("async ()=>(await fetch('data/paket.json')).json()")
    for pid in ['b2-s3-p1','b3-w','semua']:
        qs=packs[pid]['questions'];page.evaluate('(x)=>location.hash="soal/"+x',pid)
        for i,q in enumerate(qs):
            expect(page.locator('#question .eyebrow')).to_contain_text(f'Nomor {i+1} / ')
            if q['k']==2:
                page.locator('#rec').click()
                expect(page.locator('#stop')).to_be_enabled()
                page.wait_for_timeout(360);page.locator('#stop').click()
            elif q['k']==3:
                expect(page.locator('.keys')).to_be_visible()
                import re
                page.locator('#answer').fill(re.sub('[\u064b-\u065f\u0670]','',q['answers'][0]))
            else:
                if q['k']==0:expect(page.locator('#question audio')).to_have_count(1)
                if q['k']==1:expect(page.locator('#question .ar')).to_be_visible()
                page.locator('[data-opt]').nth(q['options'].index(q['answers'][0])).click()
            expect(page.locator('#progress')).to_have_text(f'{i+1} dari {len(qs)} soal sudah dijawab.')
            if i<len(qs)-1:page.locator('#next').click()
        page.locator('#finish').click()
        expect(page.locator('.pair')).to_have_count(len(qs)//2)
        wait=sum(q['k']==2 for q in qs)
        expect(page.locator('main')).to_contain_text(f'{len(qs)-wait} benar · 0 salah · {wait} menunggu')
        expect(page.locator('.pending')).to_have_count(wait)
        print(pid,'lulus')
    browser.close()


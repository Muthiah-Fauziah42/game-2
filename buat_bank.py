"""Sesudah mengedit data, jalankan dari direktori mana pun dengan Python 3."""
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
packs=json.loads((root/'web/data/paket.json').read_text(encoding='utf-8'))
lines=['begin;']
for pid,p in packs.items():
    records=[{'k':q['k'],'a':q['answers'],'o':q.get('options',[])} for q in p['questions']]
    payload=json.dumps(records,ensure_ascii=False).replace("'","''")
    key=pid.replace("'","''")
    lines.append(f"insert into private.bank(id,items) values ('{key}', '{payload}'::jsonb) on conflict(id) do update set items=excluded.items;")
lines.append('commit;')
(root/'supabase/02-bank.sql').write_text('\n'.join(lines)+'\n',encoding='utf-8')


"""Validasi data. Tambahkan --audio agar FFmpeg mendekode semua berkas MP3."""
import argparse
import json
import subprocess
from collections import Counter
from pathlib import Path

root=Path(__file__).resolve().parents[1]/'web'
packs=json.loads((root/'data/paket.json').read_text(encoding='utf-8'))
chapters=json.loads((root/'data/materi.json').read_text(encoding='utf-8'))
audio=set()
assert len(chapters)==6
assert Counter(p['type'] for p in packs.values())=={'bagian':90,'bab':6,'semua':1}
for c in chapters:
    assert len(c['words'])==10
    for w in c['words']:
        audio.update([w[k] for k in ('voice','sound','ask','sceneAudio')])
        assert (root/w['pic']).is_file()
for key,p in packs.items():
    qs=p['questions']
    assert key==p['id']
    if p['type']=='bagian':
        assert len(qs)==10 if p['k']==3 else 10<=len(qs)<=20
        assert all(q['k']==p['k'] and q['c']==p['c'] for q in qs)
    if p['type']=='bab':assert Counter(q['k'] for q in qs)=={0:10,1:10,2:5,3:5}
    if p['type']=='semua':
        assert len(qs)==50
        assert set(q['k'] for q in qs)=={0,1,2,3}
        assert sorted(Counter(q['c'] for q in qs).values())==[8,8,8,8,9,9]
    for q in qs:
        assert q['ref'] and q['why'] and q['prompt'] and q['answers']
        if q['k'] in (0,1,4):
            assert len(set(q['options']))==3
            assert len(set(q['options']) & set(q['answers']))==1
        if q['k']==0:assert q['transcript'] and q['audio']
        if q['k']==1:assert q['text']
        if q['k']==2:assert q['audio'] and q['text'] and q['rubric']
        if q.get('audio'):audio.add(q['audio'])
        if q.get('pic'):assert (root/q['pic']).exists()
assert audio=={str(p.relative_to(root)) for p in (root/'audio').glob('*.mp3')}
parser=argparse.ArgumentParser();parser.add_argument('--audio',action='store_true');args=parser.parse_args()
for name in sorted(audio):
    assert (root/name).stat().st_size>1024
    if args.audio:
        pcm=subprocess.check_output(['ffmpeg','-v','error','-xerror','-i',str(root/name),'-ac','1','-ar','16000','-f','s16le','-'])
        assert len(pcm)>6400 and len(set(pcm))>32, name
print(len(packs),'paket;',sum(len(p['questions']) for p in packs.values()),'nomor;',len(audio),'audio sah.')


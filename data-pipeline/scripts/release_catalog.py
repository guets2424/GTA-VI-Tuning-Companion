"""Build the offline catalogue from reviewed, bounded release lots; no network."""
import json
from pathlib import Path
from collections import Counter
from catalog import validate_catalog
ROOT=Path(__file__).resolve().parents[2]
LOTS=ROOT/'data-pipeline/batches/v0.3.0'
REPORTS=ROOT/'data-pipeline/reports/v0.3.0'
def read(p): return json.loads(p.read_text(encoding='utf-8'))
def save(p,v): p.write_text(json.dumps(v,ensure_ascii=False,indent=2,allow_nan=False)+'\n',encoding='utf-8')
def assemble():
    rows=[]; seen=set(); reviewed=0
    for p in sorted(LOTS.glob('lot_*.json')):
        lot=read(p); report=read(REPORTS/(p.stem+'_review.json'))
        ids=[v['id'] for v in lot]; pending=[v['id'] for v in report['pending']]
        full=ids+pending
        if not 1<=len(full)<=60 or len(set(full))!=len(full) or seen.intersection(full):
            raise ValueError(f'Lot invalide ou chevauchement : {p}')
        if len(report['raw'])!=len(full) or set(full)!={v['id'] for v in report['raw']}:
            raise ValueError(f'Couverture de lot incomplète : {p}')
        reviewed+=len(full);seen.update(full);rows.extend(lot)
    validate_catalog(rows)
    shops=read(ROOT/'src/data/mod_shops.json')['items'];shop_ids={s['id'] for s in shops}
    if any(v['specialist_shop_id'] and v['specialist_shop_id'] not in shop_ids for v in rows):raise ValueError('Atelier inconnu')
    save(ROOT/'src/data/vehicles.json',sorted(rows,key=lambda x:x['id']))
    print(f'{reviewed} examinés, {len(rows)} importés, {reviewed-len(rows)} en attente')
if __name__=='__main__':assemble()

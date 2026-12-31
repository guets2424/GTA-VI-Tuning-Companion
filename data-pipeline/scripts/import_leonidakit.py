"""Import only factual price/vehicle/shop/delta observations with page attribution.
Usage: python data-pipeline/scripts/import_leonidakit.py /path/to/tuning.html
Requires lxml. No external files or assets copied, no request at runtime.
"""
import json, hashlib, re, sys, unicodedata
from pathlib import Path
from lxml import html
ROOT=Path(__file__).resolve().parents[2]
PAGE='https://www.leonidakit.com/en/perso-vehicules/'
RIGHTS='https://www.leonidakit.com/presse.html'
STAT={'Speed':'speed','Acceleration':'acceleration','Asphalt':'handling','Off-road':'offroad','Strength':'strength'}
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if c.isascii() and c.isalnum())
def txt(e):return ' '.join(' '.join(e.itertext()).split())
def vehicle_match(name, vehicles):
    if not name:return None,'missing'
    # No mapping to Standout. Exact brand/model, with optional year token removed
    # only if there is exactly one matching base model and no contradictory year.
    years=re.findall(r"[’'](\d{2})\b",name)
    short=re.sub(r"[’']\d{2}\s*", "",name)
    candidates=[]
    for v in vehicles:
        if v['is_standout']:continue
        identities=[v['name'], (v['brand'] or '')+' '+v['name']]
        if any(norm(x)==norm(name) for x in identities):candidates.append((v['id'],'exact_name'))
        elif years and any(norm(x)==norm(short) for x in identities):
            year_ids=re.findall(r'(?:19|20)(\d{2})',v['id'])
            if not year_ids or all(y in year_ids for y in years):candidates.append((v['id'],'unique_brand_model_year_not_in_name'))
        elif years and any(norm(re.sub(r'\((?:19|20)\d{2}\)','',x))==norm(short) for x in identities) and any((y in v['id']) for y in years):candidates.append((v['id'],'explicit_year'))
    if len(candidates)==1:return candidates[0]
    # Source spelling verified against independent model identity only.
    if name=='Emperor Sultan' and any(v['id']=='sultan' and not v['is_standout'] for v in vehicles):return 'sultan','confirmed_identity_gtabase'
    return None,'ambiguous_or_unmatched'
def category(section,name):
    n=name.lower()
    if 'restore' in n or n.startswith('stock ') or n.startswith('none '):return None
    if section==0:return 'kit'
    if section==1:
        if 'engine upgrade' in n:return 'engine'
        if 'turbo upgrade' in n or 'supercharger upgrade' in n:return 'turbo'
        if 'transmission upgrade' in n:return 'transmission'
        if 'nitrous boost' in n:return 'boost'
        if 'filter' in n:return 'intake'
        return None
    if section==3 and ('suspension' in n or 'stance' in n):return 'suspension'
    return 'cosmetic' if section in (2,4,5) else None
def run(path):
    vehicles=json.loads((ROOT/'src/data/vehicles.json').read_text())
    shops=json.loads((ROOT/'src/data/mod_shops.json').read_text())['items']
    shop_names={norm(s['name']):s['id'] for s in shops}
    shop_names[norm('One-Eyed Willie’s')]='one-eyed-willies-auto-shop'
    doc=html.parse(str(path));tables=doc.xpath('//table')[:6];items=[];seen=set()
    for i,table in enumerate(tables):
        section=txt(table.xpath('preceding::h2[1]')[0])
        for row in table.xpath('.//tbody/tr'):
            cells=row.xpath('./th|./td')
            if len(cells)!=6:raise ValueError('Unexpected row schema')
            part,price_text,vehicle,shop,eff=map(txt,cells[:5])
            price=[int(p.replace(',','')) for p in re.findall(r'\$([\d,]+)',price_text)]
            if len(price)>2:raise ValueError(price_text)
            vehicle_id,method=vehicle_match(vehicle,vehicles)
            shop_id=shop_names.get(norm(shop))
            deltas=dict.fromkeys(STAT.values())
            for key,number in re.findall(r'(Speed|Acceleration|Asphalt|Off-road|Strength)\s*([+−-]\d+(?:\.\d+)?)',eff):
                deltas[STAT[key]]=float(number.replace('−','-'))
            item={'name':part,'category':category(i,part),'section':re.sub(r'\s*\(\d+\)$','',section),'vehicle_name':vehicle or None,'vehicle_id':vehicle_id,'vehicle_match':method,'shop_name':shop or None,'shop_id':shop_id,'observed_price':price[0] if price else None,'base_price':price[1] if len(price)==2 else None,'deltas':deltas,'exclusive':True if 'Exclusive to this car' in eff else None,'game_version':None,'installed_part_ids':None,'date_observed':None,'confidence':'community','needs_review':True,'image_url':None,'source':PAGE}
            # Price variations and differing deltas are separate observations.
            fingerprint=json.dumps(item,sort_keys=True,ensure_ascii=False)
            if fingerprint in seen:continue
            seen.add(fingerprint);item['id']='lk-'+hashlib.sha256(fingerprint.encode()).hexdigest()[:16]
            items.append(item)
    result={'schemaVersion':1,'dataVersion':'0.5.0-alpha','updatedAt':'2026-12-31','source':PAGE,'rights':RIGHTS,'items':items}
    (ROOT/'src/data/market_references.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
    stats={'rows':sum(len(t.xpath('.//tbody/tr')) for t in tables),'distinct':len(items),'prices':sum(x['observed_price'] is not None for x in items),'vehicle_links':sum(x['vehicle_id'] is not None for x in items),'shop_links':sum(x['shop_id'] is not None for x in items),'effects':sum(any(v is not None for v in x['deltas'].values()) for x in items),'selectable':sum(bool(x['vehicle_id'] and x['shop_id'] and x['category'] and x['observed_price'] is not None) for x in items),'vehicles':len({x['vehicle_id'] for x in items if x['vehicle_id']}),'unmatched_vehicles':sorted({x['vehicle_name'] for x in items if not x['vehicle_id'] and x['vehicle_name']})}
    print(json.dumps(stats,ensure_ascii=False,indent=2))
    dest=ROOT/'data-pipeline/reports/v0.5.0-alpha';dest.mkdir(parents=True,exist_ok=True)
    (dest/'lot_001.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':run(Path(sys.argv[1]))

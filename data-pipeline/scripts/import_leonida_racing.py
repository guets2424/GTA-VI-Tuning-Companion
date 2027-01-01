"""CC BY 4.0 data only. Run against v0.7 snapshot with downloaded source HTML.
No images, no prose, no lap times; distinct source observations remain non-selectable."""
import json,re,sys
from pathlib import Path
from collections import defaultdict,Counter
from lxml import html
from reconcile_profiles import key,append_source,dump
from import_vehicle_profiles import norm
ROOT=Path(__file__).resolve().parents[2]
RAW=Path(sys.argv[1])
DATA=ROOT/'src/data'
REPORT=ROOT/'data-pipeline/reports/v0.8.0-alpha'
if (DATA/'racing_measurements.json').exists():
 raise SystemExit('Use an unmodified v0.7 snapshot; v0.8 outputs already exist.')
DATE='2027-01-01'
SOURCE='https://leonidaracing.com/cars/'
STUDY='https://leonidaracing.com/labs/tuning-study/'
LICENCE='CC BY 4.0'
STAT=dict(zip(['Speed','Acceleration','Asphalt handling','Off-road handling','Strength'],['speed','acceleration','handling','offroad','strength']))
def empty():return dict.fromkeys(STAT.values())
def read(p):return json.loads(Path(p).read_text())
def tx(e):return ' '.join(e.text_content().split())
def money(s):return int(s.replace('$','').replace(',','')) if re.fullmatch(r'\$[\d,]+',s) else None
def rows(t):return [[tx(c) for c in r.xpath('./th|./td')] for r in t.xpath('.//tr')][1:]
vehicles=read(DATA/'vehicles.json'); by={v['id']:v for v in vehicles}
aliases={a['historical_id'] for a in read(DATA/'identity_aliases.json')}
profiles_dir=ROOT/'public/data/profiles'
idx=read(profiles_dir/'index.json')
profile_lots=[read(profiles_dir/l['file']) for l in idx['lots']]
profiles=[p for lot in profile_lots for p in lot]
# Independent published identity match, not a fuzzy guess.
wood=next(p for p in profiles if p['source_name']=="'85 Schyster Woodland")
dev=next(p for p in profiles if p['vehicle_id']=='deviant')
doc=html.parse(str(RAW/'cars.html'))
def embedded(id):return json.loads(doc.xpath('//*[@id=$id]/text()',id=id)[0])
mapping=embedded('cars-so-base'); names=embedded('cmpbar-data')
for p,slug,vid in [(wood,'schyster-woodland-85','woodland-1985'),(dev,'schyster-deviant','deviant')]:
 assert key(p['source_name'])==key(names[slug][1])
 url=SOURCE+'vehicles/'+slug+'/'
 if vid not in by:
  v=dict(id=vid,base_model_id=None,is_standout=False,name=p['source_name'],brand='Schyster',**{'class':'Sedans & station wagons'},register_price=None,sell_value=None,specialist_shop_id=None,base_stats=empty(),image_url=None,sources=[p['source'],url],confidence='partial',needs_review=True)
  vehicles.append(v);by[vid]=v
 else:append_source(by[vid],url,p['source'])
 p['vehicle_id']=vid;p['match']='cross_source_identity';p['identity_sources']=list(dict.fromkeys(p.get('identity_sources',[])+[url]));p['candidates']=[]
for i,lot in enumerate(profile_lots,1):
 for p in lot:
  if p['vehicle_id']:idx['vehicles'][p['vehicle_id']]=i
 dump(profiles_dir/idx['lots'][i-1]['file'],lot,True)
dump(profiles_dir/'index.json',idx,True)
lookup=defaultdict(set)
for v in vehicles:
 if v['is_standout'] or v['id'] in aliases:continue
 for name in [v['name'],(v['brand'] or '')+' '+v['name']]:lookup[key(name)].add(v['id'])
for p in profiles:
 if p['vehicle_id'] and p['match']!='year_unconfirmed':lookup[key(p['source_name'])].add(p['vehicle_id'])
blocked={(r['vehicle_id'],r['field']) for f in (ROOT/'data-pipeline/reports').glob('v0.[67].0-alpha/conflicts.json') for r in read(f)}
conflicts=[];base_results=[];measures=[];parent_map={}
shops=read(DATA/'mod_shops.json')['items']
def merge(v,field,value,url,stats=False):
 if value is None or (v['id'],field) in blocked:return 'unknown_or_blocked'
 dest=v['base_stats'] if stats else v
 if dest[field] is None:dest[field]=value;return 'filled'
 if dest[field]==value:return 'confirmed'
 conflicts.append(dict(vehicle_id=v['id'],field=field,previous=dest[field],source_value=value,source=url));dest[field]=None;return 'conflict'
for item in read(RAW/'base_urls.json'):
 slug,url=item['id'],item['url'];name=names[slug][1]
 candidates=lookup[key(name)]
 r=dict(source_id=slug,name=name,vehicle_id=None,fields={},source=url)
 base_results.append(r)
 if len(candidates)!=1: r['candidates']=sorted(candidates);continue
 vid=next(iter(candidates));v=by[vid];r['vehicle_id']=vid;parent_map[slug]=vid
 p=html.parse(str(RAW/'profiles'/f'{slug}.html'))
 stock,tuned=empty(),empty()
 for mode,out,note in [('stock',stock,'In-game values for the stock car.'),('tuned',tuned,'In-game values, fully tuned.')]:
  if not p.xpath('//*[normalize-space(text())=$note]',note=note):continue
  for e in p.xpath('//div[@class="vst-row"]'):
   label=tx(e.xpath('./dt')[0]);vals=e.xpath('./dd[contains(@class,"vst-v")]/span[@data-m=$mode]/text()',mode=mode)
   if label in STAT and vals and re.fullmatch(r'\d+(?:\.\d+)?',vals[0].strip()):
    n=float(vals[0]);assert 0<=n<=10;out[STAT[label]]=n
 prices={'register_price':None,'sell_value':None}
 for e in p.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," vt ")]'):
  label=e.xpath('.//*[contains(@class,"vt-full")]');value=e.xpath('.//*[contains(@class,"vt-v")]');note=e.xpath('.//*[contains(@class,"vt-s")]')
  if label and value and note and 'In-game' in tx(note[0]):
   field={'Cost to register':'register_price','Sell value':'sell_value'}.get(tx(label[0]))
   if field:prices[field]=money(tx(value[0]))
 specialist=None
 n=p.xpath('//dt[normalize-space(.)="Specialist"]/following-sibling::dd')
 if n:
  s=tx(n[0]).split(' · ')[-1].removesuffix(' (Ultimate Edition)')
  specialist=next((x['id'] for x in shops if x['name']==s),None)
 append_source(v,url)
 for field,val in stock.items():r['fields'][field]=merge(v,field,val,url,True)
 for field,val in {**prices,'specialist_shop_id':specialist}.items():r['fields'][field]=merge(v,field,val,url)
 measures.append(dict(vehicle_id=vid,source_id=slug,stock=stock,tuned=tuned,**prices,specialist_shop_id=specialist,source=url,game_version=None,confidence='community',needs_review=True,image_url=None))
variants=[]
for slug,parent in mapping.items():
 r=dict(source_id=slug,source_name=names[slug][1],source_parent=parent,vehicle_id=None,base_model_id=None,status='unmatched');variants.append(r)
 v=by.get(slug)
 if not v or not v['is_standout'] or norm(v['name']) not in {norm(n) for n in names[slug][:2]}:
  matches=[v for v in vehicles if v['is_standout'] and norm(v['name']) in {norm(n) for n in names[slug][:2]}]
  v=matches[0] if len(matches)==1 else None
 if not v:continue
 r['vehicle_id']=v['id'];pid=parent_map.get(parent)
 if not pid:r['status']='parent_unmatched';continue
 r['base_model_id']=pid;old=v['base_model_id'];append_source(v,SOURCE)
 if old and old!=pid:
  conflicts.append(dict(vehicle_id=v['id'],field='base_model_id',previous=old,source_value=pid,source=SOURCE));v['base_model_id']=None;r['status']='conflict'
 elif (v['id'],'base_model_id') in blocked:r['status']='blocked_previous_conflict'
 else:v['base_model_id']=pid;r['status']='confirmed' if old else 'linked'
# Study rows stay separate per measurement context; never become selectable offers.
table=html.parse(str(RAW/'tuning.html')).xpath('//table')
car={'Blista':'blista-1985','Carbonizzare':'carbonizzare','Thrax':'thrax','Emerus':'emerus','Coquette':'coquette-1964','Furia':'furia','Sultan':'sultan','Penumbra':'penumbra'}
def car_id(label):
 return next(v for k,v in car.items() if k in label)
for v in car.values():assert v in by,v
observ=[]
market=read(DATA/'market_references.json')['items']
def add(vid,name,category,context,price=None,delta=None,road=None,shop=None,available=None):
 deltas=empty();deltas.update(delta or {})
 p=next((p for p in profiles if p['vehicle_id']==vid),{})
 refs=[m['id'] for m in market if m['vehicle_id']==vid and norm(m['name'])==norm(name)]
 hashes=sorted({h for n,h in (p.get('technical_evidence') or {}).get('links',[]) if norm(n)==norm(name)})
 observ.append(dict(id=f'lr-study-{len(observ)+1:03}',vehicle_id=vid,name=name,category=category,context=context,price=price,deltas=deltas,road_rating_delta=road,shop_id=shop,availability=available,game_version=None,market_reference_ids=refs,technical_hashes=hashes,confidence='community',needs_review=True,image_url=None,source=STUDY))
spec=[
 (['Engine Stage '+str(n) for n in range(1,5)],'engine',['Blista','Carbonizzare','Thrax','Emerus']),
 (['Supercharger','Turbo'],'turbo',['Blista','Carbonizzare','Thrax']),
 (['Transmission Level '+str(n) for n in range(1,4)],'transmission',['Blista','Carbonizzare']),
 (['Nitrous'],'boost',['Blista','Thrax']),
 (['Dropped Stance','Street Racing Setup','Cambered Stance'],'suspension',['Blista','Thrax','Emerus']),
 (['Track Racing Setup'],'suspension',['Blista','Carbonizzare','Thrax','Emerus']),
 (['Hawx','Chepalle','Rimbalzo'],'tires',['Blista','Thrax'])]
for row,(labels,category,cars) in zip(rows(table[1]),spec,strict=True):
 prices=[money(x) for x in re.findall(r'\$[\d,]+',row[1])];assert len(labels)==len(prices)
 for label,price in zip(labels,prices):
  for c in cars+(['Thrax'] if label=='Transmission Level 3' else []):add(car[c],label,category,'Prix observé ; configuration exacte non précisée.',price=price,available=True)
kits=[]
for label,kit,cost,parts,_ in rows(table[0]):
 kits.append(dict(vehicle_id=car_id(label),name=kit,kit_price=money(cost),separate_parts_price=money(parts),source=STUDY,game_version=None))
for label, *prices in rows(table[2]):
 kit='Street Racing Build' if 'Street Racing' in label else 'Luxury Build'
 for stage,price in zip(['Standard','Advanced','Elite'],prices):add(car_id(label),kit+' '+stage,'kit','Prix observé ; configuration exacte non précisée.',price=money(price),available=True)
def nums(s):return [float(x) for x in re.findall(r'[+−-]?\d+(?:\.\d+)?',s.replace('−','-'))]
for label,stock,delta,road in rows(table[3]):
 speed,acc=nums(delta);add(car_id(label),'Engine Stage 4','engine','Origine',delta=dict(speed=speed,acceleration=acc),road=nums(road)[0],available=True)
for label,sc,turbo in rows(table[4]):
 for name,vals in [('Supercharger',sc),('Turbo',turbo)]:
  speed,acc,road=nums(vals);add(car_id(label),name,'turbo','Engine Stage 4 + Track Racing Setup + spoiler + échappement' if '*' in label else 'Origine',delta=dict(speed=speed,acceleration=acc),road=road,available=True)
for c in ['Blista','Coquette','Emerus']:add(car[c],'Transmission Level 3','transmission','Moteur d’origine',delta=dict(speed=-0.1),available=True)
add(car['Blista'],'Transmission Level 3','transmission','Engine Stage 4 + turbo',delta=dict(speed=2.1),available=True)
for c in ['Sultan','Blista','Penumbra']:add(car[c],'Drift Setup','suspension','Disponibilité observée dans le contexte de l’essai',shop='vice-auto-customs',available=c=='Sultan')
meta=dict(attribution='Data by Leonida Racing',license=LICENCE,license_url='https://creativecommons.org/licenses/by/4.0/',terms_url='https://leonidaracing.com/terms/',checked_at=DATE)
dump(DATA/'racing_measurements.json',{**meta,'items':measures})
dump(DATA/'racing_study.json',{**meta,'source':STUDY,'platform':'PS5 Pro','mode':'Story','tested_versions':['01.003.000','01.003.001'],'period':'2026-12-08 / 2026-12-10','items':observ,'kit_comparisons':kits})
dump(DATA/'vehicles.json',sorted(vehicles,key=lambda v:v['id']))
dump(REPORT/'conflicts.json',conflicts)
for name,records in [('base',base_results),('standout',variants)]:
 for i in range(0,len(records),60):dump(REPORT/f'{name}_lot_{i//60+1:03}.json',records[i:i+60])
summary=dict(total=len(vehicles),base=len([v for v in vehicles if not v['is_standout']]),standout=len([v for v in vehicles if v['is_standout']]),parents=sum(bool(v['base_model_id']) for v in vehicles),base_mapped=len(measures),base_total=len(base_results),variant_status=dict(Counter(r['status'] for r in variants)),fields=dict(Counter(s for r in base_results for s in r['fields'].values())),conflicts=len(conflicts),stats_any=sum(any(x is not None for x in v['base_stats'].values()) for v in vehicles),stats_all=sum(all(x is not None for x in v['base_stats'].values()) for v in vehicles),specialists=sum(v['specialist_shop_id'] is not None for v in vehicles),register=sum(v['register_price'] is not None for v in vehicles),sell=sum(v['sell_value'] is not None for v in vehicles),measure_stock=sum(any(n is not None for n in m['stock'].values()) for m in measures),measure_tuned=sum(any(n is not None for n in m['tuned'].values()) for m in measures),study_rows=len(observ),kit_comparisons=len(kits),with_technical=sum(bool(r['technical_hashes']) for r in observ),with_market=sum(bool(r['market_reference_ids']) for r in observ))
dump(REPORT/'summary.json',summary);print(json.dumps(summary,indent=2))

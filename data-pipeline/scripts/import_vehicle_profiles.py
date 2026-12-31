"""Reproducible, offline extraction from Leonidakit public profile HTML.
No game assets, editorial text or estimates added to verified base stats.
Run against the prior vehicles.json and cached source pages plus urls.json.
"""
import json,re,unicodedata,sys,collections,hashlib
from pathlib import Path
from urllib.parse import urlparse,urljoin
from lxml import html
ROOT=Path(__file__).resolve().parents[2]
RIGHTS='https://www.leonidakit.com/presse.html'
STAT=['speed','acceleration','handling','offroad','strength']
LABELS={'Speed':'speed','Acceleration':'acceleration','Handling':'handling','Road handling':'handling','Off-road':'offroad','Off-road handling':'offroad','Durability':'strength','Strength':'strength'}
# Explicit specialist group mapping published by Leonidakit; no availability implied.
SHOP_SOURCE='https://www.leonidakit.com/en/personnalisations.html'
SHOP={'Tuner':'vice-auto-customs','Off-Road':'wasteland-off-road','Muscle':'capri-classic','Luxury':'euroform-automotive','Lowrider':'lowballers-customs','Dirt Bike':'dirt-merchants','Hot Rod':'stockyard-speedshop','Sport Bike':'two-wheel-fury-motorsports','Sports Bike':'two-wheel-fury-motorsports','Chopper':'ledford-motorcycle-workshop','Retro':'coastal-auto-care','Racing':'whisler-motorsport'}
def txt(x):return ' '.join(x.text_content().split())
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if c.isascii() and c.isalnum())
def split_year(s):
    years=re.findall(r"[’'](\d{2})\b",s)
    years += [x[-2:] for x in re.findall(r'\b(?:19|20)\d{2}\b',s)]
    short=re.sub(r"[’']\d{2}\b|\b(?:19|20)\d{2}\b",'',s)
    return norm(short),set(years)
def match(title, vehicles):
    # Literal identity from brand/model names, with year normalization; no fuzzy matching.
    matches=[]
    n,y=split_year(title)
    for v in vehicles:
        if v['is_standout']:continue
        names={v['name'],(v['brand'] or '')+' '+v['name']}
        for name in names:
            vn,vy=split_year(name);vy|={x[-2:] for x in re.findall(r'\b(?:19|20)\d{2}\b',v['id'])}
            if vn!=n or (y and vy and y!=vy):continue
            # A year present on one side only is a candidate, not enough to merge stock.
            method='exact' if y==vy else 'year_unconfirmed'
            matches.append((v['id'],method));break
    if title=='Emperor Sultan':
        return 'sultan','confirmed_identity_gtabase',[]
    ids=sorted({x[0] for x in matches})
    if len(ids)==1:
        return ids[0],matches[0][1],[]
    return None,'ambiguous' if ids else 'unmatched',ids
def number(x):
    try:v=float(x.replace('−','-').replace(',','.'))
    except ValueError:return None
    return v if 0<=v<=10 else None
def price(x):
    vals=[int(y.replace(',','')) for y in re.findall(r'\$([\d,]+)',x)]
    if not vals or len(vals)>2:return [None,None,'unknown']
    if '≈' in x:return [min(vals),max(vals),'other_vehicle']
    return [min(vals),max(vals),'range' if len(vals)>1 else 'listed']
def parse_profile(path,url,vehicles):
    d=html.parse(str(path));h=d.xpath('//h1');title=txt(h[0]) if h else ''
    if not title:return None
    id,method,candidates=match(title,vehicles)
    # Scanner ratings from source, or explicit Stock column. Conflict -> null.
    values={k:[] for k in STAT}
    for li in d.xpath('//div[contains(@class,"veh-jeu-waink")]//li'):
        a=li.xpath('.//div[contains(@class,"veh-jeu-l")]');b=li.xpath('.//div[contains(@class,"veh-jeu-v")]')
        if a and b and txt(a[0]) in LABELS:
            n=re.fullmatch(r'([\d.]+) out of 10',txt(b[0]))
            if n:values[LABELS[txt(a[0])]].append(number(n[1]))
    for table in d.xpath('//table[contains(@class,"veh-tun-st")]'):
        if [txt(x) for x in table.xpath('.//thead/tr/th')] != ['Rating','Stock','Fully upgraded']:continue
        for tr in table.xpath('.//tbody/tr'):
            a=tr.xpath('./th');b=tr.xpath('./td')
            if a and b and txt(a[0]) in LABELS:
                values[LABELS[txt(a[0])]].append(number(txt(b[0])))
    stock={k:next(iter(set(v))) if len(set(v))==1 else None for k,v in values.items()}
    conflicting={k:v for k,v in values.items() if len(set(v))>1}
    specialist=None
    for tr in d.xpath('//tr[th]'):
        a=tr.xpath('./th');b=tr.xpath('./td')
        if a and b and txt(a[0])=='Mod Shop Specialist':specialist=txt(b[0]);break
    # Factual source fields, no display prose. Estimates separated, unknown delta != zero.
    parts=[];seen=set()
    for tr in d.xpath('//table[contains(@class,"veh-tun-p")]//tbody/tr'):
        c=tr.xpath('./td')
        if len(c)!=4:continue
        slot,name,p,eff=c
        deltas=[None]*5
        for e in eff.xpath('.//*[@data-s]'):
            key=LABELS.get(e.get('data-s'))
            if key:
                try:v=float(txt(e).replace('−','-'))
                except ValueError:continue
                if -10<=v<=10:deltas[STAT.index(key)]=v
        pr=price(txt(p));r=[txt(slot),txt(name),*pr,deltas]
        key=json.dumps(r,ensure_ascii=False)
        if key not in seen:seen.add(key);parts.append(r)
    slots=[]
    for li in d.xpath('//ul[contains(@class,"veh-tun-e")]/li'):
        a=li.xpath('./details/summary/span[1]|./p/span[1]');b=li.xpath('./details/summary/span[2]|./p/span[2]')
        if not a or not b:continue
        count=re.search(r'(\d+) options?',txt(b[0]))
        opts=[]
        for o in li.xpath('./details/ul/li'):
            x=o.xpath('./span[1]');y=o.xpath('./b[1]')
            if x:opts.append([txt(x[0]),*price(txt(y[0]) if y else '')])
        slots.append([txt(a[0]),int(count[1]) if count else None,*price(txt(b[0])),opts])
    return {'vehicle_id':id,'source_name':title,'match':method,'candidates':candidates,'source':url,'base_stats':stock,'source_conflicts':conflicting,'specialist_label':specialist,'specialist_shop_id':SHOP.get(specialist),
      'estimated_parts':parts,'specific_slots':slots,'game_version':None,'image_url':None,'needs_review':True}
def run(folder,baseline):
    original=json.loads(baseline.read_text()); vehicles=json.loads(baseline.read_text()); byid={v['id']:v for v in vehicles}
    urls=json.loads((folder/'urls.json').read_text())
    list_url='https://www.leonidakit.com/en/vehicules.html'
    cards=html.parse(str(folder/'list.html'));index_prices={}
    for a in cards.xpath('//a[contains(@class,"veh-link")]'):
        link=urljoin(list_url,a.get('href','')).split('#')[0]
        if link not in urls:continue
        row={}
        for span in a.xpath('.//p[contains(@class,"veh-px")]/span'):
            m=re.fullmatch(r'(Resale|Registration)\s+\$([\d,]+)',txt(span))
            if m:row['sell_value' if m[1]=='Resale' else 'register_price']=int(m[2].replace(',',''))
        if row:index_prices[link]=row
    out=ROOT/'public/data/profiles';out.mkdir(parents=True,exist_ok=True)
    rep=ROOT/'data-pipeline/reports/v0.6.0-alpha';rep.mkdir(parents=True,exist_ok=True)
    manifest={'schemaVersion':1,'dataVersion':'0.6.0-alpha','source':'Leonidakit','rights':RIGHTS,'lots':[],'vehicles':{},'total_profiles':0}
    all_profiles=[];conflicts=[];enrichments=[];fail=[]
    # Do not silently link two profiles to one ID.
    for i in range(0,len(urls),60):
        for url in urls[i:i+60]:
            p=folder/urlparse(url).path.split('/')[-1]
            if not p.exists():fail.append(url);continue
            profile=parse_profile(p,url,original)
            if profile:
                profile['index_prices']={k:index_prices.get(url,{}).get(k) for k in ('register_price','sell_value')}
                all_profiles.append((i//60+1,profile))
            else:fail.append(url)
    counts=collections.Counter(p['vehicle_id'] for _,p in all_profiles if p['vehicle_id'])
    for _,p in all_profiles:
        if p['vehicle_id'] and counts[p['vehicle_id']]>1:
            p['candidates']=[p['vehicle_id']];p['vehicle_id']=None;p['match']='multiple_profiles'
    for i in range(1,(len(urls)+59)//60+1):
        ps=[p for j,p in all_profiles if j==i]
        for p in ps:
            vid=p['vehicle_id']
            if vid:
                manifest['vehicles'][vid]=i
            if not vid or p['match'] not in ('exact','confirmed_identity_gtabase'):continue
            v=byid[vid];changes=[];source=p['source']
            for k,val in p['base_stats'].items():
                if val is None:continue
                old=v['base_stats'][k]
                if old is None:v['base_stats'][k]=val;changes.append(k)
                elif abs(old-val)>1e-8:
                    conflicts.append({'vehicle_id':vid,'field':k,'previous':old,'source_value':val,'source':source});v['base_stats'][k]=None
            for k,val in p['index_prices'].items():
                if val is None:continue
                old=v[k]
                if old is None:v[k]=val;changes.append(k)
                elif old!=val:
                    conflicts.append({'vehicle_id':vid,'field':k,'previous':old,'source_value':val,'source':list_url});v[k]=None
                if list_url not in v['sources']:v['sources'].append(list_url)
            shop=p['specialist_shop_id']
            if shop and v['specialist_shop_id'] is None:v['specialist_shop_id']=shop;changes.append('specialist_shop_id')
            elif shop and v['specialist_shop_id']!=shop:
                conflicts.append({'vehicle_id':vid,'field':'specialist_shop_id','previous':v['specialist_shop_id'],'source_value':shop,'source':source});v['specialist_shop_id']=None
            if any(val is not None for val in p['base_stats'].values()) or shop:
                for u in [source]+([SHOP_SOURCE] if shop else []):
                    if u not in v['sources']:v['sources'].append(u)
            if changes:enrichments.append({'vehicle_id':vid,'fields':changes,'source':source})
        # Store compact lot files, no third-party media. Each lot at most 60 profiles.
        name=f'lot_{i:03}.json'
        (out/name).write_text(json.dumps(ps,ensure_ascii=False,separators=(',',':'))+'\n')
        report={'lot':i,'attempted':len(urls[(i-1)*60:i*60]),'profiles':len(ps),'linked':sum(p['vehicle_id'] is not None for p in ps),'exact':sum(p['match'] in ('exact','confirmed_identity_gtabase') for p in ps),'provisional':sum(p['match']=='year_unconfirmed' for p in ps),'stock_fields':sum(sum(x is not None for x in p['base_stats'].values()) for p in ps),'estimated_part_rows':sum(len(p['estimated_parts']) for p in ps),'specific_slots':sum(len(p['specific_slots']) for p in ps),'named_options':sum(sum(len(s[-1]) for s in p['specific_slots']) for p in ps),'unmatched':[{'name':p['source_name'],'source':p['source'],'candidates':p['candidates'],'match':p['match']} for p in ps if not p['vehicle_id']]}
        (rep/name).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');manifest['lots'].append({'file':name,'profiles':len(ps)});manifest['total_profiles']+=len(ps)
    (out/'index.json').write_text(json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+'\n')
    summary={'downloaded':len(all_profiles),'failed':fail,'linked':len(manifest['vehicles']),'exact':sum(p['match'] in ('exact','confirmed_identity_gtabase') for _,p in all_profiles),'provisional':sum(p['match']=='year_unconfirmed' for _,p in all_profiles),'enriched_vehicles':len(enrichments),'new_stock_fields':sum(sum(k in STAT for k in e['fields']) for e in enrichments),'new_register_prices':sum('register_price' in e['fields'] for e in enrichments),'new_sell_values':sum('sell_value' in e['fields'] for e in enrichments),'register_prices':sum(v['register_price'] is not None for v in vehicles),'sell_values':sum(v['sell_value'] is not None for v in vehicles),'new_specialists':sum('specialist_shop_id' in e['fields'] for e in enrichments),'conflict_fields':len(conflicts),'vehicles_any_stats':sum(any(x is not None for x in v['base_stats'].values()) for v in vehicles),'vehicles_all_stats':sum(all(x is not None for x in v['base_stats'].values()) for v in vehicles),'specialist_links':sum(v['specialist_shop_id'] is not None for v in vehicles),'estimated_part_rows':sum(len(p['estimated_parts']) for _,p in all_profiles),'specific_slots':sum(len(p['specific_slots']) for _,p in all_profiles),'named_options':sum(sum(len(s[-1]) for s in p['specific_slots']) for _,p in all_profiles)}
    (rep/'summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
    (rep/'conflicts.json').write_text(json.dumps(conflicts,ensure_ascii=False,indent=2)+'\n')
    (rep/'enrichments.json').write_text(json.dumps(enrichments,ensure_ascii=False,indent=2)+'\n')
    (ROOT/'src/data/vehicles.json').write_text(json.dumps(vehicles,ensure_ascii=False,separators=(',',':'))+'\n')
    print(json.dumps(summary,ensure_ascii=False,indent=2))
if __name__=='__main__':run(Path(sys.argv[1]),Path(sys.argv[2]))

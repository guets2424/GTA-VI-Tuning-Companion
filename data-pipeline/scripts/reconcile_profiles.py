"""Reconcile v0.6 source profiles with the CC BY GTA6Gang vehicle table.

Explicit reviewed identity decisions; require exact brand/model/year evidence in
the cross-source export before writing anything. Preserve legacy IDs and avoid
propagating data from a historical alias. No HTML or game assets distributed.
"""
import collections,json,re,sys
from pathlib import Path
from lxml import html
from import_vehicle_profiles import split_year,norm,STAT
ROOT=Path(__file__).resolve().parents[2]
GANG='https://gta6gang.com/data/vehicles.json'
RIGHTS='https://gta6gang.com/pages/gta6-open-data.html'
LK_INDEX='https://www.leonidakit.com/en/vehicules.html'
# Explicit reviewed matches to legacy IDs, not fuzzy matches. Old aliases remain.
EXISTING={
 'Dingus Como':'dinghy','Calder Marquis':'marquis','Mer-Can Outlaw':'outlaw','Nagasaki Tao':'tao',
 'Granforma Zorrusso':'zorrusso','Principe Alvino V1':'alvino-v1','Principe Esskey':'esskey',
 'Del Perro Scorcher':'scorcher','Airgator Airboat 09':'airboat-09','Tuff BMX':'bmx',
 "'65 Albany Buccaneer":'buccaneer',"'50 Albany Hermes":'hermes',"'77 Albany Manana":'manana',
 "'85 Karin Futo":'futo',"'95 Annis Hellion":'hellion',"'84 Karin Rebel":'rebel',
 'Vapid Rumpo':'rumpo','Whiffler Bus':'bus','Brute Ripley':'ripley','Bottcher Buzzard':'buzzard',
 'Buckingham Swift':'swift',"'95 Grotti Cheetah":'cheetah95','Piccia Furia':'furia',
 'Hauners APC':'apc','Hauners Cargobob':'cargobob','Hauners P-996 LAZER':'p-996-lazer',
 'Cartright Biff':'biff','HVY Wastelander':'wastelander',"'77 Imponte Phoenix":'phoenix',
 "'82 Imponte Ruiner":'ruiner',"'64 Invetero Coquette":'coquette-1964',
 'Invetero Coquette D10':'coquette-d10','Cartright Hauler':'hauler','Lapwing Mammatus':'mammatus',
 'Lapwing 300-H':'300-h','Lapwing Mallard':'mallard','LCC Avarus':'avarus',
 "'97 Maibatsu Penumbra FF":'penumbra-ff','Vapid Caracara 4x4':'caracara-4x4',
 'Karin Contender':'contender',"'65 Vapid Dominator":'dominator-1965',
 "'67 Vapid Dominator Buggy":'dominator-buggy-1967','Vapid Dominator':'dominator',
 "'32 Vapid Hustler":'hustler','Vapid Marshall':'marshall',"'70 Vapid Reclaimer":'reclaimer-1970',
 'Vapid Reclaimer':'reclaimer','Vapid Riata':'riata',"'56 Vapid Slamvan":'slamvan',
 "'64 Declasse Mamba GT":'mamba-gt','Western Nightblade':'nightblade',
 'Western Sovereign 107':'sovereign-107',"'68 Classique Stallion":'stallion',
 'Crest Kayak':'kayak','Walter Cruiser':'cruiser','Declasse Granger 3600LX':'granger-3600lx',
 "'78 Declasse Tulip M-100":'tulip-m-100',"'72 Schyster Deviant":'deviant',
 'Buckingham Jubilee':'jubilee','Buckingham Windsor Drop':'windsor-drop',
 'Bravado Gauntlet Hellfire':'gauntlet-hellfire',
}
# New entries require two published matching full names in the base catalogues.
# Class normalization from the named source category; no stats guessed.
NEW={
 "'88 Pfister Comet":('comet-1988','Sports & supercars'),
 'Seashark Hydroblast':('seashark-hydroblast','Boats'),
 "'85 Albany Emperor":('emperor-1985','Sedans & station wagons'),
 "'73 BF Injection":('injection-1973','Pickup trucks & off-road'),
 "'95 Bravado Bison 900":('bison-900-1995','Vans'),
 "'74 Bravado Youga":('youga-1974','Vans'),
 'Buckingham Maverick':('maverick','Helicopters'),
 "'92 Willard Grouse":('grouse-1992','Sedans & station wagons'),
 'Invetero Coquette':('coquette-standard','Sports & supercars'),
 "'99 Jack Sheepe Fieldmaster":('fieldmaster-1999','Industrial, construction & public service'),
 "'82 Canis Crawler":('crawler-1982','Pickup trucks & off-road'),
 "'69 Bravado Gauntlet Custom":('gauntlet-custom-1969','Muscle & personal luxury cars'),
 "'98 Vapid Stanier":('stanier-1998','Sedans & station wagons'),
 'Bottcher Duster':('duster','Airplanes & airships'),
 'Declasse Granger':('granger-standard','SUVs'),
 "'80 Declasse Impaler":('impaler-1980','Muscle & personal luxury cars'),
 "'95 Declasse Impaler SZ":('impaler-sz-1995','Muscle & personal luxury cars'),
 "'71 Declasse Parkland":('parkland-1971','Sedans & station wagons'),
 "'86 Declasse Rancher":('rancher-1986','Pickup trucks & off-road'),
 "'72 Declasse Tulip":('tulip-1972','Muscle & personal luxury cars'),
 "'81 Declasse Walton":('walton-1981','Pickup trucks & off-road'),
 "'72 Dinka Enduro":('enduro-1972','Motorcycles'),
 'Gallivanter Baller':('baller','SUVs'),
}
ALIASES={'alvino':'alvino-v1','caracara':'caracara-4x4','gauntlet':'gauntlet-hellfire',
 'coquette':'coquette-d10','granger':'granger-3600lx','crest-kayak':'kayak',
 'buggy67':'dominator-buggy-1967','cheetah-1995':'cheetah95'}
MARKET={'Bravado Gauntlet Hellfire':'gauntlet-hellfire','Declasse ’72 Tulip':'tulip-1972',
 'Bravado ’95 Bison 900':'bison-900-1995','Canis ’82 Crawler':'crawler-1982'}
def dump(path,data,compact=False):
 path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':') if compact else None,indent=None if compact else 2)+'\n')
def key(name):
 n,y=split_year(name);return n,tuple(sorted(y))
def exact_cross(rows,title):
 matches=[r for r in rows if key(r['name'])==key(title)]
 return matches[0] if len(matches)==1 else None
def append_source(v,*urls):
 for u in urls:
  if u and u not in v['sources']:v['sources'].append(u)
def merge_value(v,k,val,source,blocked,conflicts,changes,stats=False):
 if val is None or (v['id'],k) in blocked:return
 obj=v['base_stats'] if stats else v;old=obj[k]
 if old is None:obj[k]=val;changes.append(k)
 elif old!=val:
  conflicts.append({'vehicle_id':v['id'],'field':k,'previous':old,'source_value':val,'source':source})
  obj[k]=None;changes.append(k+':conflict')
def read_workshop(path):
 d=html.parse(str(path));out=[]
 for el in d.xpath('//*[@data-at-cout]'):
  group=next((x for x in el.iterancestors('fieldset') if (x.get('id') or '').startswith('at-v-')),None)
  if group is None:continue
  # The Workshop explicitly uses the lowest recorded price where it varies.
  spans=el.xpath('.//span[@lang="en"]')
  label=' '.join((spans[-1] if spans else el).text_content().split())
  label=re.sub(r'(?:from\s*)?\$[\d,]+$','',label).strip()
  val=el.get('data-at-cout');price=int(val) if val and val.isdigit() else None
  out.append({'id':'lk-menu-'+str(len(out)+1).zfill(3),'name':label,'section':group.get('id')[5:],
   'slot':el.get('data-at-cles'),'minimum_observed_price':price,'maximum_price':None,
   'vehicle_id':None,'shop_id':None,'effects':None,'game_version':None,'image_url':None,
   'price_kind':'indicative_minimum' if price is not None else 'unknown',
   'confidence':'community','needs_review':True,'source':'https://www.leonidakit.com/en/atelier-3d.html'})
 return out
def run(base,gang_file,workshop_file):
 vehicles=json.loads((base/'vehicles.json').read_text());byid={v['id']:v for v in vehicles};oldids=set(byid)
 market=json.loads((base/'market_references.json').read_text())
 index=json.loads((base/'profiles/index.json').read_text());index['dataVersion']='0.7.0-alpha'
 gang=json.loads(gang_file.read_text());assert gang['license']=='https://creativecommons.org/licenses/by/4.0/'
 rows=gang['rows'];blocked={(x['vehicle_id'],x['field']) for x in json.loads((ROOT/'data-pipeline/reports/v0.6.0-alpha/conflicts.json').read_text())}
 review=[];conflicts=[];enriched=[];new=[];lot_reports=[];confirmed={}
 # The source reuses several model names across years; decisions above distinguish explicitly named years.
 for i,l in enumerate(index['lots'],1):
  ps=json.loads((base/'profiles'/l['file']).read_text());assert len(ps)<=60;lot=[]
  for p in ps:
   title=p['source_name'];oldmatch=p['match']
   if oldmatch in ('exact','confirmed_identity_gtabase'):continue
   cross=exact_cross(rows,title)
   target=EXISTING.get(title);newspec=NEW.get(title)
   action='unresolved';why='no exact corroborating row' if not cross else 'legacy identity ambiguous or brand/variant conflict'
   if cross and (target or newspec):
    if newspec:
     target,cls=newspec;assert target not in byid
     v={'id':target,'base_model_id':None,'is_standout':False,'name':cross['name'],'brand':cross['make'] or None,'class':cls,
      'register_price':None,'sell_value':None,'specialist_shop_id':None,'base_stats':{k:None for k in STAT},
      'image_url':None,'sources':[p['source'],GANG,cross['page']],'confidence':'partial','needs_review':True}
     vehicles.append(v);byid[target]=v;new.append(target);action='new_base'
    else:
     v=byid[target];assert not v['is_standout']
     if v['brand'] and norm(v['brand'])!=norm(cross['make']):raise ValueError((target,v['brand'],cross['make']))
     action='existing'
    # Existing vehicle display labels are kept to avoid breaking identification of saved builds.
    if v['brand'] is None:v['brand']=cross['make'] or None
    p['vehicle_id']=target;p['match']='cross_source_new' if newspec else 'cross_source_identity';p['candidates']=[]
    p['identity_sources']=[GANG,cross['page']];index['vehicles'][target]=i
    append_source(v,p['source'],GANG,cross['page'])
    changes=[]
    for k,val in p['base_stats'].items():merge_value(v,k,val,p['source'],blocked,conflicts,changes,True)
    for k,val in p['index_prices'].items():
     merge_value(v,k,val,LK_INDEX,blocked,conflicts,changes)
     if val is not None:append_source(v,LK_INDEX)
    merge_value(v,'specialist_shop_id',p['specialist_shop_id'],p['source'],blocked,conflicts,changes)
    enriched.append({'vehicle_id':target,'source':p['source'],'fields':changes})
    confirmed[title]=target;why='exact full source name corroborated; editorial decision with year/variant review'
   elif oldmatch=='year_unconfirmed':
    # Preserve the provisional association, never silently promote.
    action='provisional'
   row={'source_name':title,'source':p['source'],'previous_match':oldmatch,'action':action,
    'vehicle_id':p['vehicle_id'],'reason':why,'cross_reference':None if not cross else {'id':cross['id'],'name':cross['name'],'model':cross['model'],'make':cross['make'],'year':cross['model_year'],'page':cross['page'],'source_url':cross['source_url']}}
   lot.append(row);review.append(row)
  dump(ROOT/'public/data/profiles'/l['file'],ps,True)
  lot_reports.append({'lot':i,'profiles':len(ps),'actions':dict(collections.Counter(x['action'] for x in lot)),
   'missing_stock_fields':sum(sum(x is None for x in p['base_stats'].values()) for p in ps),'missing_images':len(ps),
   'missing_register_prices':sum(p['index_prices']['register_price'] is None for p in ps),
   'missing_sell_values':sum(p['index_prices']['sell_value'] is None for p in ps),'review':lot})
 # Ensure no duplicate target from several profiles, or stale old map entry.
 seen={}
 for i,l in enumerate(index['lots'],1):
  for p in json.loads((ROOT/'public/data/profiles'/l['file']).read_text()):
   if p['vehicle_id']:
    if p['vehicle_id'] in seen:raise ValueError(('duplicate target',p['vehicle_id']))
    seen[p['vehicle_id']]=i
 index['vehicles']=seen;dump(ROOT/'public/data/profiles/index.json',index,True)
 # Old observation IDs are preserved. No new or inferred shop, price or effect.
 market_links=[]
 for r in market['items']:
  wanted=MARKET.get(r['vehicle_name'])
  if r['vehicle_id'] is None and wanted in confirmed.values():
   r['vehicle_id']=wanted;r['vehicle_match']='cross_source_identity'
   market_links.append({'id':r['id'],'vehicle_id':wanted,'source':r['source'],'identity_source':GANG})
 market['dataVersion']='0.7.0-alpha';market['updatedAt']='2027-01-01'
 dump(ROOT/'src/data/market_references.json',market,True)
 # Alias candidates are explicit, not applied as changes to old records or parent relationships.
 duplicates=[{'historical_id':a,'preferred_profile_id':b,'status':'same_name_candidate','source':GANG,
  'note':'IDs retained; no transfer of disputed prices or workshop observations'} for a,b in ALIASES.items() if b in confirmed.values()]
 menu=read_workshop(workshop_file);assert len(menu)>0
 dump(ROOT/'src/data/menu_references.json',{'schemaVersion':1,'dataVersion':'0.7.0-alpha','source':'https://www.leonidakit.com/en/atelier-3d.html','rights':'https://www.leonidakit.com/presse.html','items':menu},True)
 assert oldids.issubset(byid)
 dump(ROOT/'src/data/vehicles.json',vehicles,True)
 rep=ROOT/'data-pipeline/reports/v0.7.0-alpha'
 for lot in lot_reports:dump(rep/f"lot_{lot['lot']:03d}.json",lot)
 dump(rep/'conflicts.json',conflicts);dump(rep/'enrichments.json',enriched);dump(rep/'market_links.json',market_links);dump(rep/'duplicate_candidates.json',duplicates);dump(ROOT/'src/data/identity_aliases.json',duplicates,True)
 counts=collections.Counter(x['action'] for x in review)
 summary={'reviewed':len(review),'actions':dict(counts),'new_vehicle_ids':new,'total_vehicles':len(vehicles),
  'base_models':sum(not v['is_standout'] for v in vehicles),'standout':sum(v['is_standout'] for v in vehicles),
  'profile_links':len(seen),'remaining_unlinked':index['total_profiles']-len(seen),'new_conflicts':len(conflicts),
  'vehicles_any_stats':sum(any(x is not None for x in v['base_stats'].values()) for v in vehicles),
  'vehicles_all_stats':sum(all(x is not None for x in v['base_stats'].values()) for v in vehicles),
  'specialists':sum(v['specialist_shop_id'] is not None for v in vehicles),
  'registration':sum(v['register_price'] is not None for v in vehicles),'resale':sum(v['sell_value'] is not None for v in vehicles),
  'market_links':len(market_links),'market_unlinked':sum(r['vehicle_id'] is None for r in market['items']),
  'menu_rows':len(menu),'menu_with_price':sum(x['minimum_observed_price'] is not None for x in menu),'duplicate_candidates':len(duplicates)}
 dump(rep/'summary.json',summary);print(json.dumps(summary,ensure_ascii=False,indent=2))
if __name__=='__main__':run(Path(sys.argv[1]),Path(sys.argv[2]),Path(sys.argv[3]))

"""Cross-check existing factual part labels against Kerosene preset membership.
No raw game data, presets, models, images, or new part names exported. Exact
normalized title (including year) and unique item-name/hash within one model.
The evidence establishes preset membership, NOT commercial compatibility.
"""
import collections,hashlib,json,re,sys
from pathlib import Path
from lxml import html
from import_vehicle_profiles import split_year,norm
ROOT=Path(__file__).resolve().parents[2]
COMMIT='fef54a72d5512cf4863bdad02caeb993939c16a6'
SOURCE=f'https://github.com/ACDevkit/Kerosene/blob/{COMMIT}/data/vehicle_model_parts.txt'
LICENSE=f'https://github.com/ACDevkit/Kerosene/blob/{COMMIT}/LICENSE'
BUILD='1.0.2.1'
def key(s):
 n,y=split_year(s);return (n,tuple(sorted(y)))
def hash8(s):
 if not re.fullmatch(r'[0-9A-Fa-f]{1,8}',s):raise ValueError(s)
 return s.upper().zfill(8)
def profile_model(p,cache):
 d=html.parse(str(cache/p['source'].split('/')[-1]))
 for row in d.xpath('//tr[th and td]'):
  if ' '.join(row.xpath('./th')[0].text_content().split())=='Model':
   return re.sub(r'\s*\((name verified in the game menu|community-given name)\)','',' '.join(row.xpath('./td')[0].text_content().split()))
 return None
def rows(path):
 return [l.split('|') for l in path.read_text().splitlines() if l and not l.startswith('#')]
def unique_links(labels,parts):
 # Strict label equality after case/diacritic/punctuation normalization; collision -> null.
 byname=collections.defaultdict(set)
 for h,label in parts:
  if label:byname[norm(label)].add(h)
 names=collections.defaultdict(set)
 for label in labels:
  if label:names[norm(label)].add(label)
 return [[sorted(names[n])[0],next(iter(byname[n]))] for n in sorted(names) if n and len(byname[n])==1]
def run(cache,folder):
 paths=[folder/f'pinned-{n}' for n in ('vehicles.txt','vehicle_parts.txt','vehicle_model_parts.txt')]
 sha256={p.name[7:]:hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}
 titles=collections.defaultdict(list)
 for r in rows(paths[0]):
  title=next((x[6:] for x in r[2:] if x.startswith('title=')),None)
  if title:titles[key(title)].append((r[1],title))
 names=collections.defaultdict(set)
 for r in rows(paths[1]):
  if r[0]=='P':names[hash8(r[1])].add('|'.join(r[2:]))
 membership={r[0]:{hash8(h) for h in r[1].split(',') if h} for r in rows(paths[2])}
 market=json.loads((ROOT/'src/data/market_references.json').read_text())['items']
 folder_out=ROOT/'public/data/profiles';index=json.loads((folder_out/'index.json').read_text())
 all_profiles=[(i,p) for i,l in enumerate(index['lots'],1) for p in json.loads((folder_out/l['file']).read_text())]
 model_names={p['source']:profile_model(p,cache) for _,p in all_profiles}
 source_counts=collections.Counter(key(m) for m in model_names.values() if m)
 stats=[];all_models=set()
 for i,l in enumerate(index['lots'],1):
  ps=[p for j,p in all_profiles if j==i];report={'lot':i,'profiles':len(ps),'matched_models':0,'models_with_named_links':0,'named_links':0,'details':[]}
  for p in ps:
   p['technical_evidence']=None
   if not p['vehicle_id'] or p['match']=='year_unconfirmed':continue
   model=model_names[p['source']]
   if not model:continue
   k=key(model);choices=titles[k]
   if source_counts[k]!=1 or len(choices)!=1:continue
   code,title=choices[0]
   if code not in membership:continue
   if code in all_models:raise ValueError(code)
   all_models.add(code)
   parts=[(h,next(iter(names[h]))) for h in membership[code] if len(names[h])==1]
   # Labels were already present in attributed Leonidakit records; no new game labels imported.
   labels={r[1] for r in p['estimated_parts']}|{o[0] for s in p['specific_slots'] for o in s[-1]}|{x['name'] for x in market if x['vehicle_id']==p['vehicle_id']}
   links=unique_links(labels,parts)
   evidence={'model_code':code,'model_title':title,'game_build':BUILD,'source':SOURCE,'licence':LICENSE,
    'preset_item_count':len(membership[code]),'links':links,'price':None,'shop_id':None,'effects':None,'availability':None,'needs_review':True}
   p['technical_evidence']=evidence
   report['matched_models']+=1;report['models_with_named_links']+=bool(links);report['named_links']+=len(links)
   report['details'].append({'vehicle_id':p['vehicle_id'],'model_code':code,'model_title':title,'links':len(links)})
  (folder_out/l['file']).write_text(json.dumps(ps,ensure_ascii=False,separators=(',',':'))+'\n')
  stats.append(report)
 index['technicalSource']={'source':SOURCE,'licence':LICENSE,'commit':COMMIT,'build':BUILD,'source_sha256':sha256}
 (folder_out/'index.json').write_text(json.dumps(index,ensure_ascii=False,separators=(',',':'))+'\n')
 rep=ROOT/'data-pipeline/reports/v0.7.0-alpha';summary={'source':SOURCE,'licence':LICENSE,'game_build':BUILD,'source_sha256':sha256,
  'matched_models':sum(r['matched_models'] for r in stats),'models_with_named_links':sum(r['models_with_named_links'] for r in stats),'named_links':sum(r['named_links'] for r in stats),'lots':stats}
 (rep/'technical_crosscheck.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
 print({k:v for k,v in summary.items() if k!='lots'})
if __name__=='__main__':run(Path(sys.argv[1]),Path(sys.argv[2]))

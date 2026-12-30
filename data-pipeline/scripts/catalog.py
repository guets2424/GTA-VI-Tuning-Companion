"""Conservative offline vehicle catalogue preparation. Python 3.10+, standard library only."""
import argparse, csv, json, re, unicodedata
from pathlib import Path
from urllib.parse import urlparse
from collections import Counter, defaultdict
from decimal import Decimal, InvalidOperation

ROOT=Path(__file__).resolve().parents[2]
PIPE=ROOT/'data-pipeline'
CATALOG=ROOT/'src/data/vehicles.json'
STATS=('speed','acceleration','handling','offroad','strength')
FIELDS=('base_model_id','brand','class','register_price','sell_value','specialist_shop_id','image_url',*STATS)
EXACT_KEYS={'id','base_model_id','is_standout','name','brand','class','register_price','sell_value','specialist_shop_id','base_stats','image_url','sources','confidence','needs_review'}
SLUG=re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')
NULLS={'','null','n/a','na','—','-'}
def nullable(v):
    if v is None or isinstance(v,str) and v.strip().lower() in NULLS:return None
    return v.strip() if isinstance(v,str) else v
def string(v):
    v=nullable(v)
    if v is not None and not isinstance(v,str):raise ValueError('texte attendu')
    return v
def slug(v):
    s=string(v)
    if not s:return None
    return re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()).strip('-') or None
def identifier(v):
    v=string(v)
    if v is not None and not SLUG.fullmatch(v):raise ValueError(f'identifiant non canonique: {v}')
    return v
def boolean(v):
    if type(v) is bool:return v
    if isinstance(v,str) and v.strip().lower() in ('true','false'):return v.strip().lower()=='true'
    raise ValueError('is_standout doit être explicitement true/false')
def number(v,stat=False):
    v=nullable(v)
    if v is None:return None
    if isinstance(v,bool) or not isinstance(v,(str,int,float)):raise ValueError('nombre invalide')
    s=str(v).replace(' ','').replace('\u202f','').replace('\xa0','')
    # A single comma in a fractional stat is decimal. Prices require unambiguous integer digits.
    if stat:s=s.replace(',','.')
    try:d=Decimal(s)
    except InvalidOperation as e:raise ValueError(f'nombre invalide: {v}') from e
    if not d.is_finite() or d<0 or (stat and d>10) or (not stat and d!=d.to_integral_value()):raise ValueError(f'nombre hors limites: {v}')
    return float(d) if stat else int(d)
def url(v):
    v=string(v)
    if v is None:return None
    p=urlparse(v)
    if p.scheme not in ('http','https') or not p.hostname or p.username or p.password:raise ValueError('URL HTTP(S) absolue attendue')
    return v
def read_rows(path):
    if path.suffix.lower()=='.json':
        rows=json.loads(path.read_text(encoding='utf-8-sig'))
    elif path.suffix.lower()=='.csv':
        with path.open(encoding='utf-8-sig',newline='') as f:
            sniff=csv.Sniffer().sniff(f.read(4096),delimiters=';,\t');f.seek(0)
            rows=list(csv.DictReader(f,dialect=sniff))
    else:raise ValueError('CSV ou JSON uniquement')
    if not isinstance(rows,list) or not all(isinstance(r,dict) for r in rows):raise ValueError('tableau JSON d’objets attendu')
    return rows
def normalize(r):
    name=string(r.get('name'));brand=string(r.get('brand'))
    if not name:raise ValueError('name manquant')
    standout=boolean(r.get('is_standout'))
    explicit=identifier(r.get('id'))
    # Standout IDs must be explicit, to avoid merging differently equipped vehicles.
    if standout and not explicit:raise ValueError('id explicite obligatoire pour une variante Standout')
    if not explicit and not brand:raise ValueError('id explicite obligatoire si brand est inconnu')
    id=explicit or slug(f'{brand} {name}')
    if not id:raise ValueError('id manquant')
    parent=identifier(r.get('base_model_id'))
    if not standout and parent:raise ValueError('un modèle de base ne peut avoir de parent')
    if parent==id:raise ValueError('un véhicule ne peut être son propre parent')
    src=r.get('sources')
    if src is None:src=[r.get('source_url')]
    if not isinstance(src,list) or not src:raise ValueError('source_url ou sources obligatoire')
    sources=sorted(set(url(s) for s in src if nullable(s) is not None))
    if not sources:raise ValueError('source manquante')
    kind=string(r.get('source_kind'))
    if kind not in ('reference','community'):raise ValueError('source_kind doit être reference ou community')
    bs=r.get('base_stats',{})
    if not isinstance(bs,dict):raise ValueError('base_stats doit être un objet')
    values=dict(base_model_id=parent,brand=brand,**{'class':string(r.get('class'))},register_price=number(r.get('register_price')),sell_value=number(r.get('sell_value')),specialist_shop_id=identifier(r.get('specialist_shop_id')),image_url=url(r.get('image_url')))
    values.update({k:number(bs.get(k,r.get(k)),True) for k in STATS})
    return dict(id=id,name=name,is_standout=standout,sources=sources,source_kind=kind,values=values)
def merge(observations):
    groups=defaultdict(list)
    for o in observations:groups[o['id']].append(o)
    if not 1<=len(groups)<=60:raise ValueError(f'Lot de 1 à 60 véhicules distincts attendu, reçu {len(groups)}')
    result=[];conflicts=[];duplicates=[]
    for id,rows in sorted(groups.items()):
        if len({(o['name'],o['is_standout']) for o in rows})!=1:raise ValueError(f'identité contradictoire: {id}, arbitrage manuel requis')
        values={}; evidence={}
        for field in FIELDS:
            seen=defaultdict(set)
            for o in rows:
                value=o['values'][field]
                if value is not None:seen[value].update(o['sources'])
            evidence[field]=[dict(value=v,sources=sorted(s)) for v,s in sorted(seen.items(),key=lambda x:str(x[0]))]
            if len(seen)>1:conflicts.append(dict(id=id,field=field,candidates=evidence[field]))
            values[field]=next(iter(seen)) if len(seen)==1 else None
        name=rows[0]['name'];standout=rows[0]['is_standout']
        sources=sorted({s for o in rows for s in o['sources']})
        missing=[f for f in FIELDS if values[f] is None and (f!='base_model_id' or standout)]
        # No automated "verified" claim: independent source checking is a human review step.
        confidence='community' if all(o['source_kind']=='community' for o in rows) else 'partial'
        result.append(dict(id=id,base_model_id=values['base_model_id'],is_standout=standout,name=name,brand=values['brand'],**{'class':values['class']},register_price=values['register_price'],sell_value=values['sell_value'],specialist_shop_id=values['specialist_shop_id'],base_stats={k:values[k] for k in STATS},image_url=values['image_url'],sources=sources,confidence=confidence,needs_review=bool(missing or confidence=='community')))
        if len(rows)>1:duplicates.append(dict(id=id,merged_rows=len(rows)-1,sources=sources))
    return result,conflicts,duplicates
def validate_catalog(rows):
    if not isinstance(rows,list):raise ValueError('catalogue doit être un tableau')
    byid={}
    for v in rows:
        if not isinstance(v,dict) or set(v)!=EXACT_KEYS:raise ValueError('schéma exact non respecté')
        if not identifier(v['id']) or v['id'] in byid:raise ValueError('identifiant dupliqué ou absent')
        byid[v['id']]=v
        if not isinstance(v['name'],str) or not v['name'].strip() or type(v['is_standout']) is not bool or type(v['needs_review']) is not bool:raise ValueError('nom ou booléen invalide')
        if v['confidence'] not in ('verified','partial','community'):raise ValueError('confiance invalide')
        if not isinstance(v['base_stats'],dict) or set(v['base_stats'])!=set(STATS):raise ValueError('statistiques invalides')
        for k in STATS:
            x=v['base_stats'][k]
            if x is not None and (type(x) not in (int,float) or not 0<=x<=10):raise ValueError('statistique invalide')
        for f in ('register_price','sell_value'):
            x=v[f]
            if x is not None and (type(x) is not int or x<0):raise ValueError('prix invalide')
        for f in ('brand','class'):
            if v[f] is not None and (not isinstance(v[f],str) or not v[f].strip()):raise ValueError('texte invalide')
        for f in ('base_model_id','specialist_shop_id'):
            if identifier(v[f])!=v[f]:raise ValueError('identifiant nullable non canonique')
        if v['image_url'] is not None and url(v['image_url'])!=v['image_url']:raise ValueError('image_url invalide')
        if not isinstance(v['sources'],list) or not v['sources'] or any(not isinstance(s,str) or not url(s) or url(s)!=s for s in v['sources']) or len(set(v['sources']))!=len(v['sources']):raise ValueError('sources invalides')
        missing=any(v[k] is None for k in ('brand','class','register_price','sell_value','specialist_shop_id','image_url')) or any(x is None for x in v['base_stats'].values()) or (v['is_standout'] and not v['base_model_id'])
        if missing and not v['needs_review']:raise ValueError('champ absent sans needs_review')
        if not v['is_standout'] and v['base_model_id'] is not None:raise ValueError('parent invalide')
    for v in rows:
        parent=v['base_model_id']
        if parent:
            if parent==v['id'] or parent in byid and byid[parent]['is_standout']:raise ValueError('parent Standout ou auto référence')
            if parent not in byid and not v['needs_review']:raise ValueError('parent non résolu sans needs_review')
    return byid
def read_json(p):return json.loads(p.read_text(encoding='utf-8'))
def save(p,obj):
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_text(json.dumps(obj,ensure_ascii=False,indent=2,allow_nan=False)+'\n',encoding='utf-8')
def batch_paths(n):
    if not re.fullmatch(r'\d{3}',n) or n=='000':raise ValueError('numéro de lot 001 à 999 attendu')
    stem=f'lot_{n}'
    return PIPE/'batches'/f'{stem}.json',PIPE/'reports'/f'{stem}_report.md',PIPE/'reports'/f'{stem}_conflicts.json',PIPE/'reports'/f'{stem}_evidence.json'
def prepare(n,inputs):
    batch,report,conflict,evidence=batch_paths(n)
    if any(p.exists() for p in (batch,report,conflict,evidence)):raise ValueError('lot déjà existant, choisir un nouveau numéro')
    observations=[normalize(row) for f in inputs for row in read_rows(Path(f))]
    rows,conflicts,duplicates=merge(observations)
    existing=validate_catalog(read_json(CATALOG))
    overlap=sorted({v['id'] for v in rows}&existing.keys())
    combined={**existing,**{v['id']:v for v in rows}}
    unresolved=[]
    for v in rows:
        if v['base_model_id'] and v['base_model_id'] not in combined:
            v['needs_review']=True;unresolved.append(v['id'])
    validate_catalog(list(combined.values()))
    missing=Counter()
    for v in rows:
        for f in FIELDS:
            if f=='base_model_id' and not v['is_standout']:continue
            if (v['base_stats'][f] if f in STATS else v[f]) is None:missing[f]+=1
    save(batch,rows);save(conflict,conflicts);save(evidence,dict(observations=observations,duplicates=duplicates,overlap=overlap,unresolved_parents=unresolved))
    lines=[f'# Lot {n} — à valider','',f'- Lignes sources : {len(observations)}',f'- Véhicules distincts : {len(rows)}',f'- Modèles de base : {sum(not v["is_standout"] for v in rows)}',f'- Variantes Standout : {sum(v["is_standout"] for v in rows)}',f'- Doublons fusionnés : {sum(x["merged_rows"] for x in duplicates)}',f'- Conflits : {len(conflicts)}',f'- Fiches à revoir : {sum(v["needs_review"] for v in rows)}',f'- Images absentes : {missing["image_url"]}',f'- Parents non résolus : {", ".join(unresolved) or "aucun"}',f'- IDs déjà présents au catalogue : {", ".join(overlap) or "aucun"}','','## Champs manquants','','| Champ | Nombre |','|---|---:|']+[f'| {f} | {missing[f]} |' for f in FIELDS]+['','## Doublons fusionnés']+[f'- {d["id"]} : {d["merged_rows"]} ligne(s) fusionnée(s)' for d in duplicates]+['','## Conflits','Voir le fichier conflicts.json et les observations normalisées dans evidence.json. Le catalogue n’a pas été modifié.']
    report.write_text('\n'.join(lines)+'\n',encoding='utf-8')
    print(report)
def apply(n):
    batch,_,_,_=batch_paths(n)
    rows=read_json(batch)
    if not 1<=len(rows)<=60:raise ValueError('lot invalide')
    current=read_json(CATALOG);existing=validate_catalog(current)
    incoming={v['id'] for v in rows}
    if len(incoming)!=len(rows) or incoming&existing.keys():raise ValueError('chevauchement : aucun écrasement automatique ; consolidation manuelle requise')
    combined=sorted(current+rows,key=lambda v:v['id'])
    validate_catalog(combined)
    # Atomic replacement on the same filesystem.
    tmp=CATALOG.with_suffix('.tmp');save(tmp,combined);tmp.replace(CATALOG)
    print(f'{len(rows)} véhicules ajoutés, total {len(combined)}')
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    sub=parser.add_subparsers(dest='command',required=True)
    p=sub.add_parser('prepare');p.add_argument('lot');p.add_argument('files',nargs='+')
    p=sub.add_parser('apply');p.add_argument('lot');p.add_argument('--approved',action='store_true',required=True)
    sub.add_parser('validate')
    args=parser.parse_args()
    try:
        if args.command=='prepare':prepare(args.lot,args.files)
        elif args.command=='apply':apply(args.lot)
        else:print(f'{len(validate_catalog(read_json(CATALOG)))} véhicules valides')
    except (ValueError,OSError,KeyError,TypeError) as e:parser.error(str(e))
if __name__=='__main__':main()

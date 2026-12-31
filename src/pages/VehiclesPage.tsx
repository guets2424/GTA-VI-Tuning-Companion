import {useMemo,useState} from 'react';
import {CarFront,ChevronRight} from 'lucide-react';
import {datasets} from '../data';
import SearchBar from '../components/ui/SearchBar';
import FilterChips from '../components/ui/FilterChips';
import StatBar from '../components/ui/StatBar';
import PriceTag from '../components/ui/PriceTag';
import {STAT_KEYS} from '../constants';
import {searchVehicles,STAT_LABELS} from '../utils/catalogue';
import VehicleMeta from '../components/ui/VehicleMeta';
import type {Vehicle} from '../types';
const classes=[...new Set(datasets.vehicles.map(v=>v.class).filter((v):v is string=>!!v))].sort();
export default function VehiclesPage({onSelect}:{onSelect:(v:Vehicle)=>void}){
 const [view,setView]=useState<'catalogue'|'meta'>('catalogue');
 const [query,setQuery]=useState(''),[category,setCategory]=useState('all'),[kind,setKind]=useState('all'),[limit,setLimit]=useState(24),[hideAliases,setHideAliases]=useState(false);
 const filtered=useMemo(()=>searchVehicles(datasets.vehicles,query,category,kind).filter(v=>!hideAliases||!datasets.aliases.some(a=>a.historical_id===v.id)),[query,category,kind,hideAliases]);
 return <section className="space-y-4"><div><h2 className="text-2xl font-bold">Véhicules</h2><p className="text-sm text-app-muted">Catalogue communautaire · {datasets.vehicles.length} fiches · données incomplètes</p></div>
 <div className="grid grid-cols-2 gap-2">{(['catalogue','meta'] as const).map(x=><button key={x} aria-pressed={view===x} className={'min-h-11 rounded-xl border border-app-border font-semibold '+(view===x?'bg-accent text-app-bg':'bg-app-surface')} onClick={()=>setView(x)}>{x==='catalogue'?'Catalogue':'Comparatif / META'}</button>)}</div>
 {view==='meta'?<VehicleMeta onSelect={onSelect}/>:<>
 <SearchBar value={query} onChange={v=>{setQuery(v);setLimit(24)}} label="Nom, marque ou classe"/>
 <label className="block text-sm text-app-muted">Classe<select className="mt-1 min-h-11 w-full rounded-xl border border-app-border bg-app-surface px-3 text-app-text" value={category} onChange={e=>{setCategory(e.target.value);setLimit(24)}}><option value="all">Toutes les classes</option>{classes.map(c=><option key={c}>{c}</option>)}</select></label>
 <FilterChips label="Type de véhicule" options={[{value:'all',label:'Tous'},{value:'base',label:'Modèles de base'},{value:'standout',label:'Standout'}]} value={kind} onChange={v=>{setKind(v);setLimit(24)}}/>
 <label className="flex items-center gap-2 min-h-11 text-sm"><input type="checkbox" checked={hideAliases} onChange={e=>{setHideAliases(e.target.checked);setLimit(24)}}/> Masquer les identifiants en doublon potentiel</label>
 <p className="text-sm text-app-muted" aria-live="polite">{filtered.length} résultats</p>
 <div className="grid gap-3 md:grid-cols-2">{filtered.slice(0,limit).map(v=><article key={v.id} className="rounded-2xl border border-app-border bg-app-surface p-4"><div className="flex items-start gap-3"><div className="grid size-12 shrink-0 place-items-center rounded-xl bg-app-elevated text-accent"><CarFront aria-hidden="true"/></div><div className="min-w-0 flex-1"><h3 className="font-bold break-words">{v.name}</h3><p className="text-xs text-app-muted">{v.brand??'Marque inconnue'} · {v.class??'Classe inconnue'}</p><p className="text-xs text-accent">{v.is_standout?(v.base_model_id?'Standout · '+(datasets.vehicles.find(p=>p.id===v.base_model_id)?.name??'modèle lié'):'Standout · modèle à confirmer'):'Modèle de base'}</p></div></div>{datasets.aliases.filter(a=>a.historical_id===v.id).map(a=><p key={a.historical_id} className="mt-2 text-xs text-accent">Doublon potentiel · <button className="underline min-h-11" onClick={()=>{const target=datasets.vehicles.find(x=>x.id===a.preferred_profile_id);if(target)onSelect(target);}}>Consulter la fiche rapprochée</button></p>)}<div className="mt-4 flex justify-between text-sm"><span>Enregistrement</span><PriceTag value={v.register_price}/></div><div className="flex justify-between text-sm"><span>Revente</span><PriceTag value={v.sell_value}/></div><p className="mt-2 text-xs text-app-muted">Spécialiste : {datasets.shops.items.find(s=>s.id===v.specialist_shop_id)?.name??'Inconnu'}</p><details className="mt-3"><summary className="cursor-pointer text-sm font-medium">Statistiques et sources</summary><div className="mt-3 space-y-3">{STAT_KEYS.map(k=><StatBar key={k} label={STAT_LABELS[k]} base={v.base_stats[k]}/>)}</div><p className="mt-3 text-xs text-app-muted">Confiance : {v.confidence} · à vérifier</p><ul className="mt-2 space-y-1 text-xs">{v.sources.map((s,i)=><li key={s}><a className="break-all text-accent underline" href={s} target="_blank" rel="noreferrer">Source {i+1} · {new URL(s).hostname}</a></li>)}</ul></details><button onClick={()=>onSelect(v)} className="mt-4 flex min-h-11 w-full items-center justify-between rounded-xl bg-app-elevated px-3 font-semibold text-accent">Ouvrir dans l’atelier<ChevronRight size={18}/></button></article>)}</div>
 {filtered.length===0&&<p className="rounded-xl border border-app-border p-4 text-app-muted">Aucun véhicule correspondant.</p>}{filtered.length>limit&&<button className="min-h-11 w-full rounded-xl border border-app-border text-accent" onClick={()=>setLimit(n=>n+24)}>Afficher 24 de plus</button>}</>}</section>
}

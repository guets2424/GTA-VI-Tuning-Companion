import {useMemo,useState} from 'react';
import {datasets} from '../../data';
import {STAT_KEYS} from '../../constants';
import type {Vehicle,BuildObjective} from '../../types';
import {STAT_LABELS,normalize} from '../../utils/catalogue';
import {rankVehicles,statsFor,objectiveScore} from '../../utils/meta';
import type {MetaMode} from '../../utils/meta';
import RacingAttribution from './RacingAttribution';
import PriceTag from './PriceTag';
import StatBar from './StatBar';
const measurements=new Map(datasets.racing.items.map(m=>[m.vehicle_id,m]));
const aliases=new Set(datasets.aliases.map(a=>a.historical_id));
const field='min-h-11 w-full rounded-xl border border-app-border bg-app-surface px-3 py-2';
export default function VehicleMeta({onSelect}:{onSelect:(v:Vehicle)=>void}){
 const [mode,setMode]=useState<MetaMode>('stock'),[objective,setObjective]=useState<BuildObjective>('race'),[category,setCategory]=useState(''),[query,setQuery]=useState(''),[selected,setSelected]=useState<string[]>([]),[limit,setLimit]=useState(24);
 const preset=datasets.presets.items.find(p=>p.objective===objective)!;
 const choices=useMemo(()=>datasets.vehicles.filter(v=>!v.is_standout&&!aliases.has(v.id)),[]);
 const classes=[...new Set(choices.map(v=>v.class).filter((c):c is string=>c!==null))].sort();
 const universe=choices.filter(v=>!category||v.class===category);
 const ranked=rankVehicles(universe,mode,preset,measurements);
 const filtered=ranked.map((r,i)=>({...r,rank:i+1})).filter(r=>normalize([r.vehicle.name,r.vehicle.brand].join(' ')).includes(normalize(query)));
 const compared=selected.map(id=>choices.find(v=>v.id===id)!).filter(Boolean);
 function toggle(id:string){setSelected(s=>s.includes(id)?s.filter(x=>x!==id):s.length<3?[...s,id]:s);}
 return <div className="space-y-4">
  <div className="rounded-2xl border border-app-border bg-app-surface p-4 space-y-3">
   <h3 className="font-bold">Comparatif & META indicatif</h3>
   <label className="block text-sm">Jeu de mesures<select className={field} value={mode} onChange={e=>{setMode(e.target.value as MetaMode);setLimit(24)}}><option value="stock">Leonida Racing · origine</option><option value="tuned">Leonida Racing · entièrement préparé</option><option value="catalogue">Catalogue croisé · origine</option></select></label>
   <label className="block text-sm">Objectif META<select className={field} value={objective} onChange={e=>setObjective(e.target.value as BuildObjective)}>{datasets.presets.items.map(p=><option key={p.id} value={p.objective}>{p.name}</option>)}</select></label>
   <label className="block text-sm">Classe META<select className={field} value={category} onChange={e=>{setCategory(e.target.value);setLimit(24)}}><option value="">Toutes les classes</option>{classes.map(c=><option key={c}>{c}</option>)}</select></label>
   <label className="block text-sm">Rechercher dans le classement<input type="search" className={field} value={query} onChange={e=>{setQuery(e.target.value);setLimit(24)}}/></label>
   <p className="text-xs text-app-muted">Score sur 10 : moyenne pondérée des statistiques. {STAT_KEYS.map(k=>STAT_LABELS[k]+' '+preset.statWeights[k]+' %').join(' · ')}. Une statistique pondérée inconnue rend le score inconnu. Ni chrono, ni classement officiel. Standout et doublons potentiels exclus ; aucune donnée héritée.</p>
   <p className="text-xs text-app-muted">{mode==='tuned'?'Mesures entièrement préparées de la source, pas de configuration de pièces reproductible ni de coût total garanti.':mode==='stock'?'Mesures d’origine de la source, séparées des valeurs contestées du catalogue.':'Données croisées, contradictions non résolues exclues.'} Version individuelle inconnue.</p>
   <RacingAttribution/>
  </div>
  <div className="rounded-2xl border border-app-border bg-app-surface p-4 space-y-3"><h3 className="font-bold">Comparer {compared.length}/3</h3>
   {!compared.length&&<p className="text-sm text-app-muted">Sélectionnez jusqu’à trois modèles dans le classement.</p>}
   {compared.map(v=>{const stats=statsFor(v,mode,measurements),score=objectiveScore(stats,preset),m=measurements.get(v.id);return <article key={v.id} className="rounded-xl border border-app-border p-3 space-y-2"><div className="flex items-start justify-between gap-2"><h4 className="font-bold">{v.name}</h4><button className="min-h-11 text-accent text-sm" onClick={()=>toggle(v.id)}>Retirer</button></div><p className="text-sm">Score : {score===null?'Inconnu':score.toFixed(2)} / 10</p><p className="text-sm">Enregistrement : <PriceTag value={mode==='catalogue'?v.register_price:m?.register_price??null}/></p>{STAT_KEYS.map(k=><StatBar key={k} label={STAT_LABELS[k]} base={stats?.[k]??null}/>)}{mode!=='catalogue'&&m&&<a href={m.source} className="text-accent underline text-xs" target="_blank" rel="noreferrer">Fiche de mesure</a>}<button onClick={()=>onSelect(v)} className="block min-h-11 text-accent underline text-sm">Ouvrir dans l’atelier</button></article>})}
  </div>
  <p className="text-sm text-app-muted" aria-live="polite">{ranked.filter(r=>r.score!==null).length} modèles classables sur {universe.length} · {filtered.length} résultats</p>
  <div className="space-y-2">{filtered.slice(0,limit).map(({vehicle:v,score,rank})=><article key={v.id} className="flex items-center gap-3 rounded-xl border border-app-border bg-app-surface p-3"><div className="w-9 shrink-0 text-center text-sm text-app-muted">{score===null?'—':'#'+rank}</div><div className="flex-1 min-w-0"><h4 className="font-semibold break-words">{v.name}</h4><p className="text-xs text-app-muted">{v.class??'Classe inconnue'}</p><p className="text-sm text-accent">{score===null?'Score inconnu':score.toFixed(2)+' / 10'}</p></div><button disabled={selected.length>=3&&!selected.includes(v.id)} aria-pressed={selected.includes(v.id)} onClick={()=>toggle(v.id)} className="min-h-11 rounded-lg border border-app-border px-2 text-sm text-accent disabled:opacity-40">{selected.includes(v.id)?'Retirer':'Comparer'}</button></article>)}</div>
  {filtered.length>limit&&<button className={field+' text-accent'} onClick={()=>setLimit(n=>n+24)}>Afficher 24 de plus</button>}
 </div>
}

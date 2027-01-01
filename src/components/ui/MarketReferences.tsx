import {useState} from 'react';
import {datasets} from '../../data';
import {normalize,STAT_LABELS} from '../../utils/catalogue';
import {STAT_KEYS} from '../../constants';
import PriceTag from './PriceTag';
import {marketObservation} from '../../utils/market';
import {shopAllowed,shopVisible} from '../../utils/compatibility';
import type {GameEdition} from '../../utils/compatibility';
import type {TuningObservation} from '../../types';
export default function MarketReferences({vehicleId,onQuote,edition='all'}:{vehicleId?:string;edition?:GameEdition;onQuote?:(o:TuningObservation)=>void}){
 const [query,setQuery]=useState('');const [limit,setLimit]=useState(12);
 const rows=datasets.market.items.filter(r=>(!vehicleId||r.vehicle_id===vehicleId)&&(!r.shop_id||shopVisible(r.shop_id,edition))&&normalize([r.name,r.vehicle_name,r.shop_name].join(' ')).includes(normalize(query)));
 return <details className="rounded-2xl border border-app-border bg-app-surface p-4"><summary className="cursor-pointer font-bold">Prix relevés en jeu · {rows.length}</summary>
 <p className="my-2 text-sm text-app-muted">Données communautaires : <a className="text-accent underline" href="https://www.leonidakit.com/en/perso-vehicules/" target="_blank" rel="noreferrer">Leonidakit</a>. Version, remises et configuration non garanties. Les gains sont affichés tels que relevés, jamais cumulés.</p>
 <input type="search" aria-label="Rechercher un prix relevé" className="min-h-11 w-full rounded-xl border border-app-border bg-app-bg px-3" value={query} onChange={e=>{setQuery(e.target.value);setLimit(12)}} placeholder="Pièce, modèle ou atelier"/>
 <div className="mt-2 space-y-2">{rows.slice(0,limit).map(r=>{const o=marketObservation(r);return <article key={r.id} className="rounded-xl border border-app-border p-3"><div className="flex items-start justify-between gap-2"><h4 className="min-w-0 break-words font-semibold">{r.name}</h4><PriceTag value={r.observed_price}/></div><p className="text-xs text-app-muted">{r.vehicle_name??'Modèle inconnu'} · {r.shop_id?r.shop_name:'Atelier non identifié'+(r.shop_name?' ('+r.shop_name+')':'')}</p>{r.base_price!==null&&<p className="text-xs">Hors remise : <PriceTag value={r.base_price}/></p>}
 {STAT_KEYS.some(k=>r.deltas[k]!==null)&&<p className="mt-1 text-xs">{STAT_KEYS.filter(k=>r.deltas[k]!==null).map(k=>STAT_LABELS[k]+' '+(r.deltas[k]!>0?'+':'')+r.deltas[k]).join(' · ')}</p>}
 {!r.vehicle_id&&<p className="text-xs text-accent">Modèle non rapproché</p>}{o&&onQuote&&shopAllowed(o.shopId,edition)&&<button className="mt-2 min-h-11 rounded-xl border border-app-border px-3 text-accent" onClick={()=>onQuote(o)}>Utiliser ce prix de référence</button>}</article>})}</div>
 {rows.length>limit&&<button className="mt-2 min-h-11 w-full rounded-xl border border-app-border" onClick={()=>setLimit(n=>n+24)}>Afficher plus</button>}{!rows.length&&<p className="mt-3 text-sm text-app-muted">Aucun relevé correspondant.</p>}
 </details>;
}

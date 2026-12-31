import {useEffect,useState} from 'react';
import {datasets} from '../../data';
import {STAT_KEYS} from '../../constants';
import {STAT_LABELS,normalize} from '../../utils/catalogue';
import {getProfile,groupCandidates,marketCandidates,profileCandidates} from '../../utils/profileGuide';
import type {VehicleProfile,PriceKind,GuideCandidate} from '../../utils/profileGuide';
import type {BuildPreset,Vehicle,MarketReference} from '../../types';
const price=(min:number|null,max:number|null,kind:PriceKind)=>min===null?'Prix inconnu':(kind==='other_vehicle'?'≈ autre véhicule : ':'')+min.toLocaleString('fr-FR')+(max!==null&&max!==min?' – '+max.toLocaleString('fr-FR'):'')+' GTA$';
const delta=(n:number|null)=>n===null?'?':(n>0?'+':'')+n;
export default function VehicleProfilePanel({vehicle,preset,owned,budget,onQuote}:{vehicle:Vehicle;preset?:BuildPreset;owned:boolean;budget:number|null;onQuote?:(r:MarketReference)=>void}){
 const [profile,setProfile]=useState<VehicleProfile|null|undefined>(null);
 const [failed,setFailed]=useState(false);const [query,setQuery]=useState('');const [showEstimated,setShowEstimated]=useState(false);
 const [retry,setRetry]=useState(0);
 useEffect(()=>{let cancelled=false;getProfile(vehicle.id).then(p=>{if(!cancelled)setProfile(p)}).catch(()=>{if(!cancelled)setFailed(true)});return()=>{cancelled=true}},[vehicle.id,retry]);
 const observed=marketCandidates(datasets.market.items,vehicle.id);
 const candidates:GuideCandidate[]=[...observed,...(showEstimated&&profile&&profile.match!=='year_unconfirmed'?profileCandidates(profile):[])];
 const prepBudget=budget===null?null:owned?budget:vehicle.register_price===null?null:budget-vehicle.register_price;
 const groups=preset?groupCandidates(candidates,preset,prepBudget):[];
 const filtered=profile?.specific_slots.filter(s=>normalize([s[0],...s[5].map(o=>o[0])].join(' ')).includes(normalize(query)))??[];
 return <div className="space-y-3">
  {preset&&<section className="rounded-2xl border border-app-border bg-app-surface p-4 space-y-3">
   <h3 className="font-bold">Pistes à vérifier en jeu</h3><p className="text-sm text-app-muted">Classement par gains partiels sur les mêmes statistiques renseignées. Pas de combinaison automatique, ni de promesse de compatibilité. Les objectifs restent des pondérations choisies pour le Companion.</p>
   <label className="flex items-center gap-2 min-h-11 text-sm"><input type="checkbox" checked={showEstimated} onChange={e=>setShowEstimated(e.target.checked)}/> Afficher séparément les estimations de Leonidakit</label>{profile?.match==='year_unconfirmed'&&<p className="text-xs text-app-muted">Rapprochement provisoire : estimations exclues du classement.</p>}
   {budget!==null&&prepBudget===null&&<p className="text-xs text-accent">Budget préparation non vérifiable : coût d’enregistrement inconnu.</p>}
   {!groups.length&&<p className="text-sm text-app-muted">Aucun relevé de gain comparable pour cet objectif.</p>}
   {groups.map(g=><details key={g.kind+':'+g.keys.join(',')} className="rounded-xl border border-app-border p-3"><summary className="cursor-pointer font-semibold text-sm">{g.kind==='community'?'Relevés communautaires':'Estimations de source'} · {g.weight}% du poids · {g.rows.length} piste(s)</summary><p className="text-xs text-app-muted mt-2">Statistiques renseignées : {g.keys.map(k=>STAT_LABELS[k]).join(', ')}. Le reste est inconnu.</p>{g.rows.slice(0,8).map(({candidate:c,partialGain,budget:b})=><article key={c.id} className="mt-2 border-t border-app-border pt-2"><p className="font-semibold">{c.name} <span className={partialGain>0?'text-positive':'text-app-muted'}>{delta(Math.round(partialGain*100)/100)}</span></p><p className="text-xs text-app-muted">{price(c.priceMin,c.priceMax,c.priceKind)} · {b==='within'?'dans le budget indicatif':b==='exceeds'?'hors budget':'budget indéterminé'}</p><p className="text-xs">{g.keys.map(k=>STAT_LABELS[k]+' '+delta(c.deltas[k])).join(' · ')}</p>{c.ref&&onQuote&&<button className="min-h-11 mt-1 text-accent text-sm" onClick={()=>onQuote(c.ref!)}>Consulter ce devis</button>}<a className="block text-xs text-accent underline" href={c.source} target="_blank" rel="noreferrer">Source Leonidakit</a></article>)}</details>)}
  </section>}
  <details className="rounded-2xl border border-app-border bg-app-surface p-4"><summary className="cursor-pointer font-bold">Catalogue par véhicule {profile?'· '+profile.specific_slots.length+' emplacements spécifiques':''}</summary>
   {failed?<button className="min-h-11 text-accent" onClick={()=>{setFailed(false);setRetry(n=>n+1)}}>Réessayer le chargement</button>:profile===null?<p role="status">Chargement du catalogue…</p>:!profile?<p className="mt-2 text-sm text-app-muted">Pas de fiche de source rapprochée pour ce modèle exact.</p>:<>
   <p className="mt-2 text-sm text-app-muted"><a className="text-accent underline" href={profile.source} target="_blank" rel="noreferrer">Leonidakit · {profile.source_name}</a> · {profile.match==='year_unconfirmed'?'année à confirmer, rapprochement provisoire':'modèle rapproché'} · prix et disponibilités à vérifier.</p>
   <p className="text-xs text-app-muted">Spécialité indiquée par la fiche : {profile.specialist_label??'inconnue'}. Ce n’est pas une preuve de disponibilité de chaque pièce.</p>
   <input type="search" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Rechercher un emplacement ou une pièce" placeholder="Emplacement ou pièce" className="mt-2 min-h-11 w-full rounded-xl border border-app-border bg-app-bg px-3"/>
   {filtered.map(([slot,count,min,max,kind,options])=><details key={slot} className="mt-2 rounded-xl border border-app-border p-3"><summary className="cursor-pointer font-semibold text-sm">{slot} · {count??'?'} options</summary><p className="text-sm text-app-muted">{price(min,max,kind)}</p>{options.length?options.map(([name,a,b,k],i)=><p key={name+i} className="flex justify-between gap-2 border-t border-app-border py-2 text-sm"><span>{name}</span><span className="text-right text-accent">{price(a,b,k)}</span></p>):<p className="text-xs">Détail des options non renseigné.</p>}</details>)}
   {!filtered.length&&<p className="text-sm text-app-muted">Aucun emplacement spécifique correspondant.</p>}
   <details className="mt-3"><summary className="cursor-pointer font-semibold">Effets estimés par la source ({profile.estimated_parts.length})</summary><p className="text-xs">Gains du meilleur niveau, non vérifiés ; pas de calcul cumulé.</p>{profile.estimated_parts.filter(p=>normalize(p[0]+' '+p[1]).includes(normalize(query))).map(([slot,name,a,b,k,ds],i)=><article key={slot+name+i} className="border-t border-app-border py-2 text-sm"><p className="font-semibold">{name}</p><p>{slot} · {price(a,b,k)}</p><p className="text-xs text-app-muted">{STAT_KEYS.map((key,j)=>ds[j]!==null?STAT_LABELS[key]+' '+delta(ds[j]):null).filter(Boolean).join(' · ')||'Gains inconnus'}</p></article>)}</details>
   </>}
  </details>
 </div>;
}

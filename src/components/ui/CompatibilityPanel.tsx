import {useState} from 'react';
import {datasets} from '../../data';
import {contextData,evidenceRows,findEvidence,editionStatus,shopVehicleStatus,studyRecommendations,shopVisible} from '../../utils/compatibility';
import type {GameEdition} from '../../utils/compatibility';
import type {Vehicle,BuildPreset} from '../../types';
import {STAT_LABELS} from '../../utils/catalogue';
import {STAT_KEYS} from '../../constants';
import PriceTag from './PriceTag';
const evidence=evidenceRows();
const names=new Map(datasets.vehicles.map(v=>[v.id,v.name]));
const shops=new Map(datasets.shops.items.map(s=>[s.id,s.name]));
export function EditionNotice({shopId}:{shopId:string}){
 const s=editionStatus(shopId);
 return <p className="text-xs text-app-muted">{s==='ultimate'?'Ultimate confirmé · Rockstar':s==='disputed'?'Édition contradictoire · accès à confirmer':'Restriction d’édition non documentée'}</p>;
}
export function EvidenceMatrix({edition,vehicle,shopId}:{edition:GameEdition;vehicle?:Vehicle;shopId?:string}){
 const [query,setQuery]=useState(''),[only,setOnly]=useState(false),[limit,setLimit]=useState(12),[filterShop,setFilterShop]=useState(''),[kind,setKind]=useState('all');
 const rows=findEvidence(evidence,{vehicleId:vehicle?.id,shopId:shopId||filterShop||undefined,query,exclusive:only,edition}).filter(r=>kind==='all'||(kind==='cosmetic'?r.category==='cosmetic':kind==='unknown'?r.category===null:r.category!==null&&r.category!=='cosmetic'));
 return <details className="rounded-2xl border border-app-border bg-app-surface p-4"><summary className="cursor-pointer font-bold">Compatibilités et exclusivités · {rows.length} relevés</summary>
 <p className="mt-2 text-xs text-app-muted">Relevés communautaires exacts, pas une preuve d’offre actuelle. Aucun héritage entre modèle et Standout. « Exclusif » = indication source à confirmer. Un atelier inconnu reste inconnu.</p>
 <input className="my-2 min-h-11 w-full rounded-xl border border-app-border bg-app-bg px-3" type="search" aria-label="Rechercher une compatibilité" placeholder="Pièce, modèle ou atelier" value={query} onChange={e=>{setQuery(e.target.value);setLimit(12)}}/>
 {!shopId&&<label className="block text-sm">Atelier du relevé<select aria-label="Atelier du relevé" className="my-1 min-h-11 w-full rounded-xl border border-app-border bg-app-bg px-3" value={filterShop} onChange={e=>{setFilterShop(e.target.value);setLimit(12)}}><option value="">Tous, y compris inconnus</option>{datasets.shops.items.filter(s=>shopVisible(s.id,edition)).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>}
 <label className="block text-sm">Type de modification<select className="my-1 min-h-11 w-full rounded-xl border border-app-border bg-app-bg px-3" value={kind} onChange={e=>{setKind(e.target.value);setLimit(12)}}><option value="all">Tous</option><option value="cosmetic">Esthétique (catégorie source)</option><option value="mechanical">Autres catégories renseignées</option><option value="unknown">Non classé</option></select></label>
 <label className="flex items-center gap-2 min-h-11 text-sm"><input type="checkbox" checked={only} onChange={e=>{setOnly(e.target.checked);setLimit(12)}}/> Exclusivités signalées</label>
 {rows.slice(0,limit).map(r=><article key={r.origin+':'+r.id} className="my-2 rounded-xl border border-app-border p-3 text-sm"><div className="flex justify-between gap-2"><h4 className="font-semibold break-words">{r.name}</h4><PriceTag value={r.price}/></div><p>{r.vehicle_id?names.get(r.vehicle_id)??r.vehicle_id:'Modèle inconnu'} · {r.shop_id?shops.get(r.shop_id):'Atelier inconnu'}</p><p className="text-xs text-app-muted">{r.availability===true?'Observé pendant l’essai':r.availability===false?'Non proposé lors de l’essai':'Disponibilité actuelle inconnue'} · {r.context}</p>{r.exclusive_claim&&<p className="text-xs text-accent">Exclusivité signalée, non vérifiée</p>}{r.shop_id&&<EditionNotice shopId={r.shop_id}/>}<a className="text-xs text-accent underline" href={r.source} target="_blank" rel="noreferrer">Source du relevé</a></article>)}
 {!rows.length&&<p className="text-sm text-app-muted">Aucun relevé correspondant.</p>}{rows.length>limit&&<button className="min-h-11 text-accent" onClick={()=>setLimit(n=>n+24)}>Afficher plus</button>}
 </details>;
}
export function ShopLeads({shopId}:{shopId:string}){
 const rows=contextData.shop_leads.filter(r=>r.shop_id===shopId);
 return <details className="mt-3 text-sm"><summary className="cursor-pointer font-semibold">Produits à rechercher ({rows.length})</summary><p className="text-xs text-app-muted mt-2">Pistes recoupées au niveau de l’atelier ; véhicule, prix et version inconnus.</p>{rows.map(r=><p key={r.name} className="mt-2">{r.name}{r.kind==='cosmetic'?' · esthétique':''}{r.exclusive_claim?' · exclusivité signalée':''} · <a className="text-accent underline text-xs" href={r.source==='study'?contextData.source_study:contextData.source_shop} target="_blank" rel="noreferrer">Source</a></p>)}{!rows.length&&<p className="text-xs text-app-muted">Pas de nouvelle piste recoupée ; consulter les relevés.</p>}</details>;
}
export default function CompatibilityPanel({vehicle,preset,edition,budget}:{vehicle:Vehicle;preset:BuildPreset;edition:GameEdition;budget:number|null}){
 const wheels=contextData.wheel_measurements.filter(r=>r.vehicle_id===vehicle.id);
 const groups=studyRecommendations(datasets.study.items,vehicle.id,preset,budget,edition);
 const specialist=datasets.shops.items.find(s=>s.id===vehicle.specialist_shop_id);
 return <div className="space-y-3">
 <section className="rounded-2xl border border-app-border bg-app-surface p-4 space-y-3"><h3 className="font-bold">Interactions et préparation</h3>
 {specialist&&<div className="text-sm">Spécialiste indiqué : {specialist.name} <EditionNotice shopId={specialist.id}/></div>}
 {vehicle.is_standout&&<p className="text-sm text-accent">Standout : privilégier la conservation des pièces d’origine. Un kit peut les remplacer. Aucun équipement exclusif n’est déduit du modèle parent.</p>}
 {vehicle.id===contextData.hidden_variant.base_vehicle_id&&<div className="rounded-xl border border-app-border p-3 text-sm"><p className="font-semibold">Variante cachée Deep Pockets (test distinct du modèle standard)</p><p>Indice routier observé : {contextData.hidden_variant.road_as_found} à la découverte ; {contextData.hidden_variant.road_individual_parts} après montage individuel ; aperçu Elite {contextData.hidden_variant.road_elite_preview}. Pièce spéciale non identifiée, prix et version inconnus.</p><a className="text-accent underline" href={contextData.source_variant} target="_blank" rel="noreferrer">Essai du 19 décembre 2026</a></div>}
 <p className="text-sm">Ordre prudent : mesurer moteur puis transmission ; si un kit de roues est prévu, vérifier les pneus après le montage du kit. Ne jamais additionner des gains mesurés dans des configurations indépendantes.</p>
 {!!wheels.length&&<details><summary className="font-semibold cursor-pointer">Mesures de kits de roues ({wheels.length})</summary>{wheels.map(w=><p className="mt-2 text-sm" key={w.kit}>{w.kit} · Tout-terrain après montage : {w.offroad_after}/10 · {w.context}{w.tire_fitted?' · Pneus installés automatiquement : '+w.tire_fitted:''}</p>)}<p className="text-xs text-app-muted">Valeurs absolues, pas des deltas. Prix et version par mesure inconnus ; pas d’extrapolation aux pneus différents.</p></details>}
 <details><summary className="font-semibold cursor-pointer">Pistes de gains · {preset.name}</summary><p className="mt-2 text-xs text-app-muted">Scores partiels, par contexte et mêmes statistiques connues. Aucun assemblage ni prix d’un autre relevé imputé. Budget préparation : {budget===null?'inconnu':budget.toLocaleString('fr-FR')+' GTA$'}.</p>
 {groups.map(g=><div key={JSON.stringify([g.context,g.keys])} className="mt-3 rounded-xl border border-app-border p-3"><p className="text-xs text-app-muted">{g.context} · {STAT_KEYS.filter(k=>g.keys.includes(k)).map(k=>STAT_LABELS[k]).join(', ')}</p>{g.rows.map(({row,gain,efficiency,budget})=><div key={row.id} className="border-t border-app-border py-2 text-sm"><p>{row.name} · {gain>0?'+':''}{gain.toFixed(2)} (score partiel)</p><PriceTag value={row.price}/><p className="text-xs text-app-muted">Budget {budget==='unknown'?'indéterminé':budget==='within'?'indicativement respecté':'dépassé'} · rendement {efficiency===null?'inconnu':efficiency.toFixed(2)+' / 1 000 GTA$'}</p></div>)}</div>)}
 {!groups.length&&<p className="mt-2 text-sm text-app-muted">Pas de mesure comparable pour cet objectif et ce modèle.</p>}</details>
 <p className="text-xs text-app-muted">Data by <a className="text-accent underline" href={contextData.source_study} target="_blank" rel="noreferrer">Leonida Racing</a> · <a className="text-accent underline" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a> · données sélectionnées et traduites, vérifiées le {contextData.checked_at}. <a className="text-accent underline" href={contextData.guide_url} target="_blank" rel="noreferrer">Guide communautaire (consultation)</a>.</p>
 <details><summary className="font-semibold cursor-pointer">Ateliers pour ce véhicule</summary>{datasets.shops.items.map(s=><div className="border-t border-app-border py-2 text-sm" key={s.id}>{s.name} · {shopVehicleStatus(vehicle,s.id)==='excluded'?'Atelier moto : classe voiture exclue':'Compatibilité exacte non établie'}<EditionNotice shopId={s.id}/></div>)}</details>
 </section><EvidenceMatrix vehicle={vehicle} edition={edition}/>
 </div>;
}

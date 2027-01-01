import EditionSelect from '../components/ui/EditionSelect';
import CompatibilityPanel from '../components/ui/CompatibilityPanel';
import {eligibleObservation,interactionWarnings,shopAllowed,shopVehicleStatus} from '../utils/compatibility';
import type {GameEdition} from '../utils/compatibility';
import {useState} from 'react';
import {datasets} from '../data';
import StatBar from '../components/ui/StatBar';
import PriceTag from '../components/ui/PriceTag';
import TechnicalSearch from '../components/ui/TechnicalSearch';
import {STAT_KEYS} from '../constants';
import {STAT_LABELS} from '../utils/catalogue';
import {availableObservations,calculateBuild,CATEGORIES,defaultDraft,optimize,unknownStats} from '../utils/tuning';
import type {Vehicle,TuningState,TuningDraft,TuningObservation,PartCategory,BuildObjective} from '../types';
const field='min-h-11 w-full rounded-xl border border-app-border bg-app-surface px-3 py-2';
const panel='rounded-2xl border border-app-border bg-app-surface p-4';
const action='min-h-11 rounded-xl border border-app-border px-3 py-2 font-semibold';
import {publishedObservations as published} from '../utils/market';
import MarketReferences from '../components/ui/MarketReferences';
import VehicleProfilePanel from '../components/ui/VehicleProfilePanel';
import RacingStudyPanel from '../components/ui/RacingStudyPanel';
import MenuReferences from '../components/ui/MenuReferences';
import BudgetComparison from '../components/ui/BudgetComparison';
import {marketObservation} from '../utils/market';
const shopName=(id:string)=>datasets.shops.items.find(s=>s.id===id)?.name??'Atelier inconnu';

function ObservationForm({vehicle,draft,selected,onAdd,edition}:{edition:GameEdition;vehicle:Vehicle;draft:TuningDraft;selected:TuningObservation[];onAdd:(o:TuningObservation)=>void}){
 const [message,setMessage]=useState('');
 return <form className="space-y-3" onSubmit={e=>{
  e.preventDefault();const form=e.currentTarget;const f=new FormData(form);
  const name=String(f.get('name')??'').trim(),note=String(f.get('note')??'').trim(),version=draft.version.trim();
  const shopId=String(f.get('shop')),category=String(f.get('category')) as PartCategory;
  if(!name||!note||!version||!datasets.shops.items.some(s=>s.id===shopId&&shopAllowed(s.id,edition)&&shopVehicleStatus(vehicle,s.id)!=='excluded')||!Object.hasOwn(CATEGORIES,category)){setMessage('Nom, atelier, version et preuve du relevé obligatoires.');return;}
  const priceStr=String(f.get('price')??'');const price=priceStr===''?null:Number(priceStr);
  const deltas=unknownStats();for(const k of STAT_KEYS){const s=String(f.get(k)??'');deltas[k]=s===''?null:Number(s);}
  const id='local:'+crypto.randomUUID();
  const context=f.get('context')==='current'?selected.map(o=>o.partId):[];
  // Same part identity for repeated readings of a part in the same category.
  const partId='local-part:'+JSON.stringify([vehicle.id,category,name.toLocaleLowerCase('fr').normalize('NFC')]);
  onAdd({id,partId,vehicleId:vehicle.id,shopId,name,category,price,deltas,context,gameVersion:version,date:new Date().toISOString().slice(0,10),note,source:'personal'});
  form.reset();setMessage('Relevé personnel enregistré sur cet appareil.');
 }}>
  <p className="text-sm text-app-muted">Saisissez uniquement ce que vous voyez ou mesurez en jeu. Laissez vide ce qui est inconnu. Ces relevés restent privés et ne deviennent pas des données vérifiées du catalogue.</p>
  <label className="block text-sm">Nom exact de la pièce<input name="name" required maxLength={120} className={field}/></label>
  <label className="block text-sm">Catégorie<select name="category" className={field}>{Object.entries(CATEGORIES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
  <label className="block text-sm">Atelier observé<select name="shop" required className={field}><option value="">Choisir</option>{datasets.shops.items.filter(s=>shopAllowed(s.id,edition)&&shopVehicleStatus(vehicle,s.id)!=='excluded').map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
  <label className="block text-sm">Prix observé (GTA$)<input name="price" type="number" min="0" max={Number.MAX_SAFE_INTEGER} step="1" className={field} placeholder="Inconnu"/></label>
  <label className="block text-sm">Configuration avant la mesure<select name="context" className={field}><option value="stock">Véhicule d’origine</option>{selected.length>0&&<option value="current">Pièces actuellement sélectionnées ({selected.length})</option>}</select></label>
  <fieldset className="grid grid-cols-2 gap-2"><legend className="mb-2 text-sm">Deltas mesurés sur 10 (après − avant)</legend>{STAT_KEYS.map(k=><label key={k} className="min-w-0 text-xs">{STAT_LABELS[k]}<input aria-label={STAT_LABELS[k]+' delta'} name={k} type="number" min="-10" max="10" step="0.01" placeholder="Inconnu" className={field}/></label>)}</fieldset>
  <label className="block text-sm">Note de preuve / contexte<input name="note" required maxLength={300} placeholder="Ex. menu atelier, avant/après…" className={field}/></label>
  <button disabled={!draft.version.trim()} className={action+' bg-accent text-app-bg'} type="submit">Enregistrer le relevé</button>
  {!draft.version.trim()&&<p className="text-sm text-app-muted">Renseignez d’abord la version du jeu ci-dessus.</p>}
  {message&&<p role="status" className="text-sm text-positive">{message}</p>}
 </form>
}

export default function ConfiguratorPage({selected:vehicle,onBrowse,state,onChange,error,onSave,edition,onEdition}:{edition:GameEdition;onEdition:(e:GameEdition)=>void;selected:Vehicle|undefined;onBrowse:()=>void;state:TuningState;onChange:(fn:(s:TuningState)=>TuningState)=>void;error:string|null;onSave:(name:string,vehicleId:string,draft:TuningDraft,observations:TuningObservation[])=>void}){
 const [message,setMessage]=useState('');
 const [buildName,setBuildName]=useState('');
 const [preserveRare,setPreserveRare]=useState(!!vehicle?.is_standout||vehicle?.id==='coquette-d10');
 if(!vehicle)return <section className="space-y-4"><h2 className="text-2xl font-bold">Atelier</h2><div className={panel}><p>Sélectionnez un véhicule dans le catalogue.</p><button className={action+' mt-3 bg-accent text-app-bg'} onClick={onBrowse}>Choisir un véhicule</button></div></section>;
 const draft=state.drafts[vehicle.id]??defaultDraft();
 const update=(patch:Partial<TuningDraft>)=>{setMessage('');onChange(s=>({...s,drafts:{...s.drafts,[vehicle.id]:{...(s.drafts[vehicle.id]??defaultDraft()),...patch}}}));};
 const all=[...published,...state.observations];
 const candidates=all.filter(o=>eligibleObservation(o,vehicle,edition,preserveRare||vehicle.is_standout));
 const available=availableObservations(all,vehicle.id,draft.version);
 const offers=available.filter(o=>eligibleObservation(o,vehicle,edition));
 const selected=draft.selected.map(id=>available.find(o=>o.id===id)).filter((o):o is TuningObservation=>!!o);
 const result=calculateBuild(vehicle,selected,draft.owned,draft.version);
 const blocked=selected.some(o=>!eligibleObservation(o,vehicle,edition));
 const stale=selected.length!==draft.selected.length;
 const warnings=interactionWarnings(vehicle,selected);
 const subtotal=stale||blocked?null:result.preparation;
 const total=stale||blocked?null:result.total;
 const preset=datasets.presets.items.find(p=>p.objective===draft.objective)!;
 const personal=selected.some(o=>o.source==='personal');
 const community=selected.some(o=>o.source==='community');
 function applyQuote(o:TuningObservation){if(!eligibleObservation(o,vehicle!,edition)){setMessage('Atelier incompatible ou accès non confirmé pour cette édition.');return;}update({mode:'free',version:'',selected:[o.id]});}
 function toggle(o:TuningObservation){
  if(draft.selected.includes(o.id))update({selected:draft.selected.filter(id=>id!==o.id)});
  else if(o.source==='community'||o.category==='kit')update({selected:[o.id]});
  else update({selected:[...selected.filter(x=>x.source!=='community'&&x.category!=='kit'&&x.category!==o.category&&x.partId!==o.partId).map(x=>x.id),o.id]});
 }
 return <section className="space-y-4">
  <h2 className="text-2xl font-bold">Atelier</h2>
  {error&&<p role="alert" className="text-negative">{error}</p>}
  <div className={panel+' sticky top-[calc(76px+var(--safe-top))] z-20 shadow-lg'}>
   <div className="flex items-start justify-between gap-2"><h3 className="min-w-0 break-words font-bold">{vehicle.name}</h3><button className="shrink-0 rounded-lg border border-app-border px-2 py-2 text-xs" onClick={onBrowse}>Changer</button></div>
   <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">{STAT_KEYS.map(k=><StatBar key={k} label={STAT_LABELS[k]} base={vehicle.base_stats[k]} modified={selected.length||stale?(stale||blocked?null:result.modified[k]):undefined}/>)}</div>
   <div className="mt-3 grid grid-cols-3 gap-1 text-xs"><div>Enregistrement<br className=""/><PriceTag value={result.purchase}/></div><div>Prépa<br className=""/><PriceTag value={subtotal}/></div><div>Total<br className=""/><PriceTag value={total}/></div></div>
   {community&&<p className="mt-2 text-xs text-accent">Prix communautaire observé, non garanti. Un seul relevé à la fois.</p>}
   {personal&&<p className="mt-2 text-xs text-accent">Calcul à partir de relevés personnels, non vérifiés.</p>}
   {(stale||!result.chainValid)&&<p className="mt-2 text-xs text-app-muted">Gains inconnus : configuration ou version de mesure non compatible.</p>}
  </div>
  <div className="grid grid-cols-2 gap-2">{(['free','guided'] as const).map(m=><button key={m} aria-pressed={draft.mode===m} onClick={()=>update({mode:m})} className={action+' '+(draft.mode===m?'bg-accent text-app-bg':'bg-app-surface')}>{m==='free'?'Libre':'Guidé'}</button>)}</div>
  <div className={panel+' space-y-3'}>
   <label className="block text-sm">Version du jeu<input className={field} value={draft.version} placeholder="Ex. version affichée en jeu" onChange={e=>update({version:e.target.value,selected:[]})}/></label>
   <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={draft.owned} onChange={e=>update({owned:e.target.checked})}/> Véhicule déjà enregistré</label>
   <label className="block text-sm">Budget total (facultatif)<input type="number" min="0" step="1" max={Number.MAX_SAFE_INTEGER} className={field} value={draft.budget??''} onChange={e=>{const s=e.target.value,n=Number(s);if(s===''||(Number.isSafeInteger(n)&&n>=0))update({budget:s===''?null:n});}}/></label>
   {draft.budget!==null&&<p className="text-sm">{total===null?'Budget non vérifiable':total>draft.budget?'Budget dépassé : '+(total-draft.budget)+' GTA$':'Budget restant : '+(draft.budget-total)+' GTA$'}</p>}
  </div>
  <EditionSelect value={edition} onChange={onEdition}/>
  <label className="flex items-center min-h-11 gap-2 text-sm"><input type="checkbox" checked={preserveRare||vehicle.is_standout} disabled={vehicle.is_standout} onChange={e=>setPreserveRare(e.target.checked)}/> Préserver les pièces rares (exclure les kits du mode guidé)</label>
  {message.startsWith('Atelier incompatible')&&<p role="alert" className="text-accent text-sm">{message}</p>}
  {blocked&&<div role="alert" className={panel}>La sélection inclut un atelier exclu ou non confirmé pour cette édition. Elle est conservée, mais ne peut pas être appliquée ou sauvegardée. <button className={action} onClick={()=>update({selected:[]})}>Vider la sélection</button></div>}
  {warnings.map(w=><p key={w} className="text-sm text-accent">{w}</p>)}
  {draft.mode==='guided'&&<div className={panel+' space-y-3'}><label className="block">Objectif<select className={field} value={draft.objective} onChange={e=>update({objective:e.target.value as BuildObjective})}>{datasets.presets.items.map(p=><option value={p.objective} key={p.id}>{p.name}</option>)}</select></label><p className="text-sm text-app-muted">{preset.description} Les pondérations sont des choix de conception, pas une mesure officielle de l’aptitude au drift ou à la course.</p><button className={action+' bg-accent text-app-bg'} onClick={()=>{const r=optimize(vehicle,candidates,preset,draft);if(r.selected.length)update({selected:r.selected});setMessage(r.reason);}}>Chercher une combinaison documentée</button>{message&&<p role="status" className="text-sm">{message}</p>}</div>}
  {draft.mode==='guided'&&<BudgetComparison key={"budget:"+vehicle.id} vehicle={vehicle} observations={candidates} preset={preset} draft={draft} onApply={(selected,budget)=>update({selected,budget})}/>}
  <div className={panel+' space-y-3'}><h3 className="font-bold">Pièces compatibles documentées</h3><p className="text-sm text-app-muted">{offers.filter(o=>o.source==='verified').length} offres vérifiées · {offers.filter(o=>o.source==='community').length} prix communautaires · {offers.filter(o=>o.source==='personal').length} relevés personnels pour cette version.</p>
   {!offers.length&&<p className="text-sm">Aucune offre exploitable pour ce modèle et cette version. Les références techniques ne suffisent pas à établir une compatibilité.</p>}
   {Object.entries(CATEGORIES).map(([category,label])=>{const group=offers.filter(o=>o.category===category);return group.length>0&&<div key={category}><h4 className="mb-1 text-sm font-bold">{label}</h4>{group.map(o=><div key={o.id} className="mb-2 rounded-xl border border-app-border p-3"><button className="flex w-full items-start justify-between gap-2 text-left" aria-pressed={draft.selected.includes(o.id)} onClick={()=>toggle(o)}><span className="min-w-0 break-words"><span className="font-semibold">{o.name}</span><span className="block text-sm text-app-muted">{shopName(o.shopId)} · {o.source==='personal'?'Personnel':o.source==='community'?'Communautaire':'Vérifié'}</span><span className="block text-xs text-app-muted">{o.context===null?'Contexte inconnu':o.context.length?'Après '+o.context.length+' pièce(s)':'Origine'}</span></span><span className="shrink-0 text-right"><PriceTag value={o.price}/><span className="block text-sm">{draft.selected.includes(o.id)?'✓ Retirer':'Ajouter'}</span></span></button><details className="mt-2 text-xs text-app-muted"><summary>Preuve et gains</summary><p className="break-words">{o.note}</p><p>{STAT_KEYS.map(k=>STAT_LABELS[k]+': '+(o.deltas[k]??'inconnu')).join(' · ')}</p></details>{o.source==='personal'&&<button className="mt-2 min-h-10 text-sm text-negative" onClick={()=>{onChange(s=>({...s,observations:s.observations.filter(x=>x.id!==o.id),drafts:{...s.drafts,[vehicle.id]:{...draft,selected:draft.selected.filter(id=>id!==o.id)}}}));}}>Supprimer le relevé</button>}</div>)}</div>})}
   {selected.length>0&&<button className={action} onClick={()=>update({selected:[]})}>Réinitialiser la préparation</button>}
  </div>
  {selected.length>0&&<div className={panel}><h3 className="mb-2 font-bold">Ateliers à visiter</h3>{[...new Set(selected.map(o=>o.shopId))].map(id=><div key={id} className="border-t border-app-border py-2"><p className="font-semibold">{shopName(id)}</p>{selected.filter(o=>o.shopId===id).map(o=><p key={o.id} className="flex justify-between gap-2 text-sm"><span>{o.name}</span><PriceTag value={o.price}/></p>)}</div>)}<p className="text-xs text-app-muted">Regroupement par atelier, pas un itinéraire ni un ordre de montage garanti.</p></div>}
  <details className={panel}><summary className="cursor-pointer font-bold">Ajouter un relevé personnel</summary><div className="mt-3"><ObservationForm key={vehicle.id+draft.version} vehicle={vehicle} draft={draft} selected={selected} edition={edition} onAdd={o=>onChange(s=>({...s,observations:[...s.observations,o]}))}/></div></details>
  <VehicleProfilePanel key={"profile:"+vehicle.id} vehicle={vehicle} preset={draft.mode==='guided'?preset:undefined} owned={draft.owned} budget={draft.budget} onQuote={r=>{const quote=marketObservation(r);if(quote)applyQuote(quote);else setMessage('Atelier ou catégorie inconnus : consultez le relevé source.');}}/>
  <CompatibilityPanel vehicle={vehicle} preset={preset} edition={edition} budget={draft.budget===null||(!draft.owned&&vehicle.register_price===null)?null:draft.budget-(draft.owned?0:vehicle.register_price!)}/>
  <RacingStudyPanel vehicle={vehicle}/>
  <MenuReferences/>
  <MarketReferences vehicleId={vehicle.id} edition={edition} onQuote={applyQuote}/>
  <form className={panel+' space-y-2'} onSubmit={e=>{e.preventDefault();if(!stale&&!blocked&&buildName.trim()){try{onSave(buildName.trim(),vehicle.id,draft,selected);setBuildName('');setMessage('Build sauvegardé dans Mon Garage.');}catch(e){setMessage('Sauvegarde refusée : '+(e instanceof Error?e.message:'build invalide'));}}}}>
   <label className="block text-sm">Nom du build<input className={field} value={buildName} maxLength={100} required onChange={e=>setBuildName(e.target.value)} placeholder="Ma préparation"/></label>
   <button className={action+' bg-accent text-app-bg'} type="submit" disabled={stale||blocked||result.invalid}>Sauvegarder dans Mon Garage</button>
   {(message==='Build sauvegardé dans Mon Garage.'||message.startsWith('Sauvegarde refusée'))&&<p role="status">{message}</p>}
  </form>
  <TechnicalSearch/>
 </section>;
}

import {useState,useMemo} from 'react';
import {compareBudgets} from '../../utils/budgetScenarios';
import type {BuildPreset,TuningDraft,TuningObservation,Vehicle} from '../../types';
import PriceTag from './PriceTag';

export default function BudgetComparison({vehicle,observations,preset,draft,onApply}:{vehicle:Vehicle;observations:TuningObservation[];preset:BuildPreset;draft:TuningDraft;onApply:(selected:string[],budget:number)=>void}){
 const [open,setOpen]=useState(false);
 const scenarios=useMemo(()=>open?compareBudgets(vehicle,observations,preset,draft):[],[open,vehicle,observations,preset,draft]);
 return <section className="rounded-2xl border border-app-border bg-app-surface p-4 space-y-3">
  <h3 className="font-bold">Comparer plusieurs budgets</h3>
  <p className="text-sm text-app-muted">50 %, 75 % et 100 % du budget total saisi. Seuls les parcours de mesures compatibles avec la version et le contexte sont comparés.</p>
  {draft.budget===null?<p className="text-sm text-app-muted">Saisissez un budget total pour activer la comparaison.</p>:<button aria-expanded={open} className="min-h-11 w-full rounded-xl border border-app-border text-accent font-semibold" onClick={()=>setOpen(x=>!x)}>{open?'Masquer la comparaison':'Comparer les budgets'}</button>}
  {open&&scenarios.map(s=><article key={s.budget} className="rounded-xl border border-app-border p-3 space-y-2">
   <h4 className="font-bold">Budget <PriceTag value={s.budget}/></h4>
   {s.selected.length?<><p className="text-sm">{s.selected.length} pièce(s) · total <PriceTag value={s.total}/></p><p className="text-sm">Préparation <PriceTag value={s.preparation}/> · gain pondéré {s.gain===null?'inconnu':(s.gain>0?'+':'')+s.gain.toFixed(2)}</p><button className="min-h-11 w-full rounded-xl bg-accent text-app-bg font-semibold" onClick={()=>onApply(s.selected,s.budget)}>Appliquer ce scénario</button></>:<p className="text-sm text-app-muted">{s.reason}</p>}
   {s.limited&&<p className="text-xs text-accent">Limite de recherche atteinte : résultat non exhaustif.</p>}
  </article>)}
 </section>;
}

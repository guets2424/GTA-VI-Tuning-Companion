import type {BuildPreset,TuningDraft,TuningObservation,Vehicle} from '../types';
import {STAT_KEYS} from '../constants';
import {calculateBuild,optimize} from './tuning';

// Each result uses the strict version/context optimizer. No estimated or
// community effects are promoted; budgets are user-planning scenarios only.
export function compareBudgets(vehicle:Vehicle,observations:TuningObservation[],preset:BuildPreset,draft:TuningDraft,limit=5000){
 if(draft.budget===null||!Number.isSafeInteger(draft.budget)||draft.budget<0)return [];
 const budgets=[...new Set([Math.floor(draft.budget/2),Math.floor(draft.budget*0.75),draft.budget])];
 return budgets.map(budget=>{
  const result=optimize(vehicle,observations,preset,{...draft,budget},limit);
  const selected=result.selected.map(id=>observations.find(o=>o.id===id)).filter((o):o is TuningObservation=>!!o);
  const calculation=selected.length?calculateBuild(vehicle,selected,draft.owned,draft.version):null;
  const keys=STAT_KEYS.filter(k=>preset.statWeights[k]>0);
  const totalWeight=keys.reduce((sum,k)=>sum+preset.statWeights[k],0);
  const gain=calculation&&totalWeight&&keys.every(k=>calculation.delta[k]!==null)?keys.reduce((sum,k)=>sum+calculation.delta[k]!*preset.statWeights[k],0)/totalWeight:null;
  return {budget,selected:result.selected,total:calculation?.total??null,preparation:calculation?.preparation??null,gain,limited:result.limited,reason:result.reason};
 });
}

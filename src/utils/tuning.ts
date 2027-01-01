import {STAT_KEYS} from '../constants';
import type {BuildPreset, PartCategory, TuningDraft, TuningObservation, TuningState, Vehicle, StatKey, Part, ShopOffer, PerformanceEffect} from '../types';
export const CATEGORIES: Record<PartCategory,string> = {kit:'Kit complet',boost:'Boost',intake:'Admission',engine:'Moteur',turbo:'Turbo',transmission:'Transmission',brakes:'Freins',suspension:'Suspension',tires:'Pneus',differential:'Différentiel',armor:'Blindage',weight_reduction:'Allègement',aerodynamics:'Aérodynamique',exhaust:'Échappement',cosmetic:'Esthétique'};
export const EMPTY_TUNING: TuningState = {schemaVersion:1,observations:[],drafts:{}};
export const defaultDraft = (): TuningDraft => ({selected:[],mode:'free',objective:'race',owned:false,budget:null,version:''});
export const unknownStats = ():Record<StatKey,number|null> => ({speed:null,acceleration:null,handling:null,offroad:null,strength:null});
const record = (v:unknown): v is Record<string,unknown> => !!v && typeof v==='object' && !Array.isArray(v);
const money=(v:unknown):v is number|null => v===null || (typeof v==='number' && Number.isSafeInteger(v) && v>=0);
const stringArray=(x:unknown):x is string[]=>Array.isArray(x)&&x.every(y=>typeof y==='string')&&new Set(x).size===x.length;
const textOrNull=(x:unknown)=>x===null||typeof x==='string';
export function isObservation(x:unknown):x is TuningObservation {
 if(!record(x)||!record(x.deltas))return false;
 const d=x.deltas;
 return ['id','partId','vehicleId','shopId','name','note'].every(k=>typeof x[k]==='string'&&Boolean(x[k])) &&
  typeof x.category==='string'&&Object.hasOwn(CATEGORIES,x.category)&&money(x.price)&&
  (x.context===null||stringArray(x.context))&&textOrNull(x.gameVersion)&&textOrNull(x.date)&&
  (x.source==='personal'||x.source==='verified'||x.source==='community')&&STAT_KEYS.every(k=>d[k]===null||(typeof d[k]==='number'&&Number.isFinite(d[k])&&Math.abs(d[k])<=10));
}
export function isTuningState(x:unknown):x is TuningState {
 if(!record(x)||x.schemaVersion!==1||!Array.isArray(x.observations)||!record(x.drafts))return false;
 if(!x.observations.every(y=>isObservation(y)&&y.source==='personal')||new Set(x.observations.map(y=>y.id)).size!==x.observations.length)return false;
 return Object.values(x.drafts).every(d=>record(d)&&stringArray(d.selected)&&['free','guided'].includes(String(d.mode))&&['race','drift','offroad','drag','armored'].includes(String(d.objective))&&typeof d.owned==='boolean'&&money(d.budget)&&typeof d.version==='string');
}
// Only explicitly verified offer + verified part. No inference from technical names or specialties.
export function catalogueObservations(parts:Part[],offers:ShopOffer[],effects:PerformanceEffect[]):TuningObservation[] {
 return offers.flatMap(o=>{
  const p=parts.find(p=>p.id===o.part_id&&p.provenance.status==='verified');
  if(!p||o.confidence!=='verified'||o.needs_review||!o.sources.length)return [];
  const matches=effects.filter(e=>e.part_id===p.id&&e.vehicle_id===o.vehicle_id&&e.game_version===o.game_version&&e.confidence==='verified'&&!e.needs_review&&e.sources.length&&e.installed_part_ids!==null);
  const variants=matches.length?matches:[null];
  return variants.map(e=>({id:o.id+(e?':'+e.id:''),partId:p.id,vehicleId:o.vehicle_id,shopId:o.shop_id,name:p.name,category:p.category,price:o.observed_price??o.base_price,deltas:e?.deltas??unknownStats(),context:e?.installed_part_ids??null,gameVersion:o.game_version,date:o.date_observed,note:[...new Set([...o.sources,...(e?.sources??[])])].join(' · '),source:'verified' as const}));
 }).filter(isObservation);
}
const sameSet=(a:string[],b:string[])=>a.length===b.length&&a.every((k,i)=>k===b[i]);
export function availableObservations(all:TuningObservation[],vehicleId:string,version:string){
 return all.filter(o=>o.vehicleId===vehicleId&&o.gameVersion=== (version.trim()||null));
}
export function calculateBuild(vehicle:Vehicle,selected:TuningObservation[],owned:boolean,version:string){
 const mismatched=selected.some(o=>o.vehicleId!==vehicle.id||o.gameVersion!==(version.trim()||null));
 const duplicate=new Set(selected.map(o=>o.category)).size!==selected.length||new Set(selected.map(o=>o.partId)).size!==selected.length;
 const incompatible=selected.length>1&&selected.some(o=>o.source==='community'||o.category==='kit');
 const invalid=mismatched||duplicate||incompatible;
 const preparation=invalid||selected.some(o=>o.price===null)?null:selected.reduce((n,o)=>n+(o.price??0),0);
 const purchase=owned?0:vehicle.register_price;
 const total=preparation===null||purchase===null?null:preparation+purchase;
 let modified={...vehicle.base_stats};const installed:string[]=[];
 let chainValid=!invalid;
 for(const o of selected){
  if(o.source==='community'||o.context===null||!sameSet(o.context,installed)||!o.gameVersion){chainValid=false;break;}
  for(const k of STAT_KEYS){
   const b=modified[k],d=o.deltas[k],n=b===null||d===null?null:b+d;
   modified[k]=n===null||n< -1e-8||n>10+1e-8?null:Math.round(Math.max(0,Math.min(10,n))*1000)/1000;
  }
  installed.push(o.partId);
 }
 if(!chainValid)modified=unknownStats();
 const delta=unknownStats();
 for(const k of STAT_KEYS){const b=vehicle.base_stats[k],m=modified[k];delta[k]=b===null||m===null?null:Math.round((m-b)*1000)/1000;}
 return {purchase,preparation,total,modified,delta,chainValid,invalid};
}
export function optimize(vehicle:Vehicle,observations:TuningObservation[],preset:BuildPreset,draft:TuningDraft,limit=5000){
 const relevant=STAT_KEYS.filter(k=>preset.statWeights[k]>0);
 if(!draft.version.trim())return {selected:[],limited:false,reason:'Renseignez la version du jeu pour comparer des relevés homogènes.'};
 if(relevant.some(k=>vehicle.base_stats[k]===null))return {selected:[],limited:false,reason:'Statistiques de base insuffisantes pour cet objectif.'};
 const candidates=availableObservations(observations,vehicle.id,draft.version).filter(o=>o.context!==null&&o.price!==null&&!preset.excludedCategories.includes(o.category)&&!(vehicle.is_standout&&o.category==='kit')&&o.category!=='boost');
 const baseScore=relevant.reduce((s,k)=>s+(vehicle.base_stats[k]??0)*preset.statWeights[k],0);
 let best:TuningObservation[]=[];let bestScore=baseScore;let bestPrice=Infinity;let examined=0;let limited=false;
 function visit(path:TuningObservation[]){
  if(++examined>limit){limited=true;return;}
  const result=calculateBuild(vehicle,path,draft.owned,draft.version);
  if(!result.chainValid||result.preparation===null)return;
  if(draft.budget!==null&&(result.total===null||result.total>draft.budget))return;
  const known=relevant.every(k=>result.modified[k]!==null);
  const minimum=Object.entries(preset.minimumStats??{}).every(([k,v])=>result.modified[k as StatKey]!==null&&result.modified[k as StatKey]!>=v);
  if(path.length&&known&&minimum&&preset.requiredCategories.every(c=>path.some(o=>o.category===c))){
   const score=relevant.reduce((s,k)=>s+(result.modified[k]??0)*preset.statWeights[k],0);
   if(score>baseScore&&(score>bestScore||(score===bestScore&&result.preparation<bestPrice))){best=path;bestScore=score;bestPrice=result.preparation;}
  }
  const installed=path.map(o=>o.partId);
  for(const o of candidates){if(limited)break;if(!path.some(p=>p.category===o.category||p.partId===o.partId)&&sameSet(o.context!,installed))visit([...path,o]);}
 }
 visit([]);
 return {selected:best.map(o=>o.id),limited,reason:best.length?(limited?'Meilleur parcours documenté parmi les parcours examinés (limite atteinte).':'Meilleur parcours documenté selon les pondérations de cet objectif, pas un optimum du jeu.'):'Aucun parcours documenté améliorant cet objectif avec les contraintes et données disponibles.'};
}

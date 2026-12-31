import type {BuildPreset,MarketReference,StatKey} from '../types';
import {STAT_KEYS} from '../constants';
export type PriceKind='unknown'|'listed'|'range'|'other_vehicle';
export type ProfilePart=[slot:string,name:string,min:number|null,max:number|null,kind:PriceKind,deltas:(number|null)[]];
export type ProfileSlot=[slot:string,count:number|null,min:number|null,max:number|null,kind:PriceKind,options:[name:string,min:number|null,max:number|null,kind:PriceKind][]];
export interface TechnicalPresetEvidence {model_code:string;model_title:string;game_build:string;source:string;licence:string;preset_item_count:number;links:[name:string,itemHash:string][];price:null;shop_id:null;effects:null;availability:null;needs_review:true}
export interface VehicleProfile {vehicle_id:string|null;source_name:string;match:string;candidates:string[];source:string;identity_sources?:string[];technical_evidence?:TechnicalPresetEvidence|null;base_stats:Record<StatKey,number|null>;index_prices:{register_price:number|null;sell_value:number|null};specialist_label:string|null;specialist_shop_id:string|null;estimated_parts:ProfilePart[];specific_slots:ProfileSlot[];game_version:null;image_url:null;needs_review:true}
interface ProfileIndex {vehicles:Record<string,number>;lots:{file:string;profiles:number}[];total_profiles:number}
let indexPromise:Promise<ProfileIndex>|undefined;
const cache=new Map<number,Promise<VehicleProfile[]>>();
async function read<T>(path:string):Promise<T>{const r=await fetch(import.meta.env.BASE_URL+'data/profiles/'+path);if(!r.ok)throw Error('Profil indisponible');return r.json() as Promise<T>;}
export async function getProfile(vehicleId:string):Promise<VehicleProfile|undefined>{
 if(!indexPromise){indexPromise=read<ProfileIndex>('index.json');indexPromise.catch(()=>{indexPromise=undefined});}
 const index=await indexPromise;const lot=index.vehicles[vehicleId];if(!lot)return undefined;
 if(!cache.has(lot)){const p=read<VehicleProfile[]>(index.lots[lot-1].file);cache.set(lot,p);p.catch(()=>cache.delete(lot));}
 return (await cache.get(lot)!).find(p=>p.vehicle_id===vehicleId);
}
export interface GuideCandidate {id:string;name:string;slot:string|null;deltas:Record<StatKey,number|null>;priceMin:number|null;priceMax:number|null;priceKind:PriceKind;source:string;kind:'community'|'estimated';ref?:MarketReference}
export function marketCandidates(rows:MarketReference[],vehicleId:string):GuideCandidate[]{
 return rows.filter(r=>r.vehicle_id===vehicleId&&Object.values(r.deltas).some(x=>x!==null)).map(r=>({id:r.id,name:r.name,slot:r.category,deltas:r.deltas,priceMin:r.observed_price,priceMax:r.observed_price,priceKind:r.observed_price===null?'unknown':'listed',source:r.source,kind:'community',ref:r}));
}
export function profileCandidates(profile:VehicleProfile):GuideCandidate[]{
 return profile.estimated_parts.map(([slot,name,min,max,kind,deltas],i)=>({id:profile.source+':'+i,name,slot,priceMin:min,priceMax:max,priceKind:kind,deltas:Object.fromEntries(STAT_KEYS.map((k,j)=>[k,deltas[j]??null])) as Record<StatKey,number|null>,source:profile.source,kind:'estimated'}));
}
// Compare only candidates with identical known weighted-stat masks and identical evidence class.
// Incomplete and estimated effects are never coerced to zero or stacked. No recommendation of compatibility.
export function groupCandidates(candidates:GuideCandidate[],preset:BuildPreset,preparationBudget:number|null){
 const groups=new Map<string,{kind:GuideCandidate['kind'];keys:StatKey[];weight:number;rows:{candidate:GuideCandidate;partialGain:number;budget:'within'|'exceeds'|'unknown'}[]}>();
 for(const c of candidates){
  const keys=STAT_KEYS.filter(k=>preset.statWeights[k]>0&&c.deltas[k]!==null);
  const weight=keys.reduce((s,k)=>s+preset.statWeights[k],0);if(!weight)continue;
  const partialGain=keys.reduce((s,k)=>s+c.deltas[k]!*preset.statWeights[k],0)/weight;
  const budget=preparationBudget===null||c.priceMin===null||c.priceMax===null||c.priceKind==='other_vehicle'?'unknown':c.priceMin>preparationBudget?'exceeds':c.priceMax<=preparationBudget?'within':'unknown';
  const key=c.kind+':'+keys.join(',');if(!groups.has(key))groups.set(key,{kind:c.kind,keys,weight,rows:[]});
  groups.get(key)!.rows.push({candidate:c,partialGain,budget});
 }
 return [...groups.values()].sort((a,b)=>a.kind===b.kind?b.weight-a.weight:a.kind==='community'?-1:1).map(g=>({...g,rows:g.rows.sort((a,b)=>b.partialGain-a.partialGain||(a.candidate.priceMin??Infinity)-(b.candidate.priceMin??Infinity)||a.candidate.name.localeCompare(b.candidate.name))}));
}

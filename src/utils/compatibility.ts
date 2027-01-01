import data from '../data/tuning_context.json';
import {datasets} from '../data';
import type {BuildPreset,PartCategory,Vehicle,TuningObservation,RacingStudyObservation} from '../types';
import {STAT_KEYS} from '../constants';
import {normalize} from './catalogue';

export type GameEdition='all'|'standard'|'ultimate';
export const isEdition=(x:unknown):x is GameEdition=>x==='all'||x==='standard'||x==='ultimate';
export const contextData=data;
export function editionStatus(shopId:string):'ultimate'|'disputed'|'unknown' {
 return data.ultimate_confirmed.includes(shopId)?'ultimate':data.edition_disputed.includes(shopId)?'disputed':'unknown';
}
// Standard mode excludes confirmed Ultimate shops, and disputed access from selection;
// unknown access stays visible as unconfirmed, never promoted to guaranteed.
export function shopAllowed(shopId:string|null,edition:GameEdition):boolean {
 return edition!=='standard'||shopId===null||editionStatus(shopId)==='unknown';
}
export function shopVisible(shopId:string,edition:GameEdition):boolean{
 return edition!=='standard'||editionStatus(shopId)!=='ultimate';
}
const carClasses=new Set(['Muscle & personal luxury cars','Sports & supercars','Pickup trucks & off-road','Sedans & station wagons','SUVs','Vans','Compacts & hatchbacks','Off-road & pickups','American muscle cars','Sedans']);
export function shopVehicleStatus(vehicle:Vehicle,shopId:string):'excluded'|'unknown' {
 return data.motorcycle_only.includes(shopId)&&vehicle.class!==null&&carClasses.has(vehicle.class)?'excluded':'unknown';
}
export function eligibleObservation(o:TuningObservation,vehicle:Vehicle,edition:GameEdition,preserveRare=false){
 return o.vehicleId===vehicle.id&&shopAllowed(o.shopId,edition)&&shopVehicleStatus(vehicle,o.shopId)!=='excluded'&&!(preserveRare&&o.category==='kit');
}
export type EvidenceRow={
 id:string;vehicle_id:string|null; name:string; category:PartCategory|null; shop_id:string|null; price:number|null;
 availability:boolean|null; exclusive_claim:true|null; source:string; context:string; origin:'market'|'study';
};
export function evidenceRows():EvidenceRow[]{
 return [
 ...datasets.market.items.map(r=>({id:r.id,vehicle_id:r.vehicle_id,name:r.name,category:r.category,shop_id:r.shop_id,price:r.observed_price,availability:null,exclusive_claim:r.exclusive,source:r.source,context:'Prix communautaire · configuration et version inconnues',origin:'market' as const})),
 ...datasets.study.items.map(r=>({id:r.id,vehicle_id:r.vehicle_id,name:r.name,category:r.category,shop_id:r.shop_id,price:r.price,availability:r.availability,exclusive_claim:null,source:r.source,context:r.context,origin:'study' as const}))
 ];
}
export function findEvidence(rows:EvidenceRow[],opts:{vehicleId?:string;shopId?:string;query?:string;exclusive?:boolean;edition:GameEdition}){
 return rows.filter(r=>(!opts.vehicleId||r.vehicle_id===opts.vehicleId)&&(!opts.shopId||r.shop_id===opts.shopId)&&(!opts.exclusive||r.exclusive_claim===true)&&(!opts.query||normalize([r.name,r.vehicle_id,r.shop_id,r.category].join(' ')).includes(normalize(opts.query)))&&(!r.shop_id||shopVisible(r.shop_id,opts.edition)));
}
// No merging across contexts or evidence classes. Scores only compare same known weighted keys
// and exact context. No implied price from another row, no automatic application.
export function studyRecommendations(rows:RacingStudyObservation[],vehicleId:string,preset:BuildPreset,budget:number|null,edition:GameEdition){
 const groups=new Map<string,{context:string;keys:string[];rows:{row:RacingStudyObservation;gain:number;efficiency:number|null;budget:'unknown'|'within'|'exceeds'}[]}>();
 for(const row of rows){
  if(row.vehicle_id!==vehicleId||row.availability!==true||!shopAllowed(row.shop_id,edition))continue;
  const keys=STAT_KEYS.filter(k=>preset.statWeights[k]>0&&row.deltas[k]!==null);
  if(!keys.length)continue;
  const gain=keys.reduce((s,k)=>s+row.deltas[k]!*preset.statWeights[k],0)/keys.reduce((s,k)=>s+preset.statWeights[k],0);
  const key=JSON.stringify([row.context,keys]);
  const group=groups.get(key)??{context:row.context,keys,rows:[]};
  group.rows.push({row,gain,efficiency:row.price!==null&&row.price>0?gain*1000/row.price:null,budget:budget===null||row.price===null?'unknown':row.price<=budget?'within':'exceeds'});
  groups.set(key,group);
 }
 return [...groups.values()].map(g=>({...g,rows:g.rows.sort((a,b)=>b.gain-a.gain||a.row.name.localeCompare(b.row.name))}));
}
export function interactionWarnings(vehicle:Vehicle,selected:TuningObservation[]){
 const warnings:string[]=[];
 if(vehicle.is_standout&&selected.some(o=>o.category==='kit'))warnings.push('Kit complet : risque de remplacement des pièces d’origine particulières. Vérifier avant achat.');
 if(selected.some(o=>o.category==='boost'))warnings.push('Boost : ne pas confondre effet temporaire et gain permanent.');
 const tires=selected.findIndex(o=>o.category==='tires'),suspension=selected.findIndex(o=>o.category==='suspension');
 if(tires>=0&&suspension>tires)warnings.push('Pneus avant suspension : vérifier si le kit de roues remplace les pneus. Ne pas additionner des aperçus indépendants.');
 if(selected.some(o=>o.category==='transmission')&&!selected.some(o=>o.category==='engine'))warnings.push('Transmission : vérifier avec la motorisation réellement installée.');
 return warnings;
}

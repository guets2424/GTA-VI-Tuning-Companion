import {STAT_KEYS} from '../constants';
import type {NullableStats,BuildPreset,Vehicle,RacingMeasurement} from '../types';
export type MetaMode='catalogue'|'stock'|'tuned';
export function statsFor(v:Vehicle,mode:MetaMode,measurements:ReadonlyMap<string,RacingMeasurement>):NullableStats|null {
 return mode==='catalogue'?v.base_stats:measurements.get(v.id)?.[mode]??null;
}
export function objectiveScore(stats:NullableStats|null,preset:BuildPreset):number|null {
 if(!stats)return null;
 const keys=STAT_KEYS.filter(k=>preset.statWeights[k]>0);
 if(!keys.length||keys.some(k=>stats[k]===null))return null;
 return keys.reduce((sum,k)=>sum+stats[k]!*preset.statWeights[k],0)/keys.reduce((sum,k)=>sum+preset.statWeights[k],0);
}
export function rankVehicles(vehicles:Vehicle[],mode:MetaMode,preset:BuildPreset,measurements:ReadonlyMap<string,RacingMeasurement>){
 return vehicles.map(vehicle=>({vehicle,score:objectiveScore(statsFor(vehicle,mode,measurements),preset)}))
 .sort((a,b)=>(b.score??-1)-(a.score??-1)||a.vehicle.name.localeCompare(b.vehicle.name)||a.vehicle.id.localeCompare(b.vehicle.id));
}

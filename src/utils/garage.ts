import {datasets} from '../data';
import {publishedObservations} from './market';
import {calculateBuild,isObservation,isTuningState} from './tuning';
import type {SavedBuild,SavedGarage,TuningDraft,TuningObservation,TuningState} from '../types';
const record=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
export const EMPTY_SAVED_GARAGE:SavedGarage={schemaVersion:1,builds:[]};
export function validPersonal(o:TuningObservation){
 return o.source==='personal'&&datasets.vehicles.some(v=>v.id===o.vehicleId)&&datasets.shops.items.some(s=>s.id===o.shopId)&&!!o.gameVersion?.trim()&&o.note.length<=2000&&o.name.length<=120&&o.id.length<=200&&o.partId.length<=600;
}
export function isSavedBuild(x:unknown):x is SavedBuild{
 if(!record(x)||typeof x.id!=='string'||!x.id||typeof x.name!=='string'||!x.name.trim()||x.name.length>100||typeof x.vehicleId!=='string'||typeof x.createdAt!=='string'||!Array.isArray(x.observations)||!Array.isArray(x.completed)||!isTuningState({schemaVersion:1,observations:[],drafts:{fixture:x.draft}}))return false;
 const v=datasets.vehicles.find(v=>v.id===x.vehicleId);if(!v)return false;
 const d=x.draft as TuningDraft;
 if(x.observations.length>50||x.observations.length!==d.selected.length)return false;
 if(!x.observations.every((o,i)=>isObservation(o)&&o.id===d.selected[i]&&o.vehicleId===v.id&&(o.source==='personal'?validPersonal(o):publishedObservations.some(p=>p.id===o.id&&same(p,o)))))return false;
 if(!x.completed.every(id=>typeof id==='string'&&d.selected.includes(id))||new Set(x.completed).size!==x.completed.length)return false;
 return !calculateBuild(v,x.observations,d.owned,d.version).invalid;
}
export function isSavedGarage(x:unknown):x is SavedGarage{
 return record(x)&&x.schemaVersion===1&&Array.isArray(x.builds)&&x.builds.length<=1000&&x.builds.every(isSavedBuild)&&new Set(x.builds.map(b=>b.id)).size===x.builds.length;
}
export function newBuild(name:string,vehicleId:string,draft:TuningDraft,observations:TuningObservation[],id:string,createdAt:string):SavedBuild{
 const b={id,name,vehicleId,draft:{...draft,selected:[...draft.selected]},observations:structuredClone(observations),completed:[],createdAt};
 if(!isSavedBuild(b))throw Error('Build incompatible ou données non valides.');return b;
}
export function roadmap(b:SavedBuild){
 const groups=new Map<string,TuningObservation[]>();
 for(const o of b.observations)groups.set(o.shopId,[...(groups.get(o.shopId)??[]),o]);
 return [...groups].map(([shopId,parts])=>({shopId,parts,subtotal:parts.some(o=>o.price===null)?null:parts.reduce((s,o)=>s+(o.price??0),0),done:parts.every(o=>b.completed.includes(o.id))}));
}
export function mergeUnique<T extends {id:string}>(current:T[],incoming:T[]):T[]{
 const result=[...current];for(const item of incoming){const old=result.find(x=>x.id===item.id);if(old&&!same(old,item))throw Error('Identifiant déjà présent avec un contenu différent : '+item.id);if(!old)result.push(item);}return result;
}
export function restoreBuild(state:TuningState,b:SavedBuild):TuningState{
 if(!isSavedBuild(b))throw Error('Build incompatible.');
 return {...state,observations:mergeUnique(state.observations,b.observations.filter(o=>o.source==='personal')),drafts:{...state.drafts,[b.vehicleId]:{...b.draft,selected:[...b.draft.selected]}}};
}
interface Backup {format:'gtavi-tuning-companion';schemaVersion:1;garage:SavedGarage;observations:TuningObservation[]}
export function makeBackup(garage:SavedGarage,state:TuningState):Backup{return {format:'gtavi-tuning-companion',schemaVersion:1,garage,observations:state.observations};}
export function parseBackup(text:string):Backup{
 if(text.length>2_000_000)throw Error('Fichier trop volumineux.');
 const x:unknown=JSON.parse(text);
 if(!record(x)||x.format!=='gtavi-tuning-companion'||x.schemaVersion!==1||!isSavedGarage(x.garage)||!Array.isArray(x.observations)||x.observations.length>5000||!x.observations.every(o=>isObservation(o)&&validPersonal(o))||new Set(x.observations.map(o=>o.id)).size!==x.observations.length)throw Error('Sauvegarde incompatible ou invalide.');
 return x as unknown as Backup;
}
export function mergeBackup(garage:SavedGarage,state:TuningState,backup:Backup){
 const nextGarage:SavedGarage={schemaVersion:1,builds:mergeUnique(garage.builds,backup.garage.builds)};
 const nextState={...state,observations:mergeUnique(state.observations,backup.observations)};
 if(!isSavedGarage(nextGarage)||nextState.observations.length>5000)throw Error('Limite de stockage atteinte.');
 return {garage:nextGarage,state:nextState};
}
// CSV uses JSON strings in every cell for a deterministic, formula-safe round trip.
// Quoting each JSON token as RFC4180 prevents CSV field/line injection.
const cols=['id','partId','vehicleId','shopId','name','category','price','speed','acceleration','handling','offroad','strength','context','gameVersion','date','note'] as const;
function csvCell(value:unknown){return '"'+JSON.stringify(value).replaceAll('"','""')+'"';}
export function exportObservationsCsv(observations:TuningObservation[]){
 return cols.join(',')+'\r\n'+observations.filter(o=>o.source==='personal').map(o=>cols.map(k=>csvCell(k in o.deltas?o.deltas[k as keyof typeof o.deltas]:o[k as keyof TuningObservation])).join(',')).join('\r\n')+'\r\n';
}
function parseCsvRow(line:string){
 const cells:string[]=[];let i=0;
 while(i<line.length){if(line[i++]!=='"')throw Error('CSV invalide : cellule JSON attendue.');let value='',closed=false;
  while(i<line.length){const c=line[i++];if(c==='"'){if(line[i]==='"'){value+='"';i++;}else{closed=true;break;}}else value+=c;}
  if(!closed)throw Error('CSV invalide : guillemet manquant.');cells.push(value);
  if(i<line.length&&line[i++]!==',')throw Error('CSV invalide : séparateur.');
 }
 return cells;
}
export function importObservationsCsv(text:string):TuningObservation[]{
 if(text.length>2_000_000)throw Error('Fichier trop volumineux.');
 const [header,...lines]=text.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/);
 if(header!==cols.join(','))throw Error('CSV incompatible : utiliser le format exporté par le Companion.');
 if(lines.length>5000)throw Error('Trop de relevés.');
 const data=lines.map(line=>{
  const cells=parseCsvRow(line);if(cells.length!==cols.length)throw Error('CSV invalide : colonnes.');
  const raw=Object.fromEntries(cols.map((k,i)=>[k,JSON.parse(cells[i])]));
  const {speed,acceleration,handling,offroad,strength,...rest}=raw;
  const o={...rest,deltas:{speed,acceleration,handling,offroad,strength},source:'personal'};
  if(!isObservation(o)||!validPersonal(o))throw Error('Relevé CSV invalide.');return o;
 });
 if(new Set(data.map(o=>o.id)).size!==data.length)throw Error('Relevés dupliqués.');
 return data;
}

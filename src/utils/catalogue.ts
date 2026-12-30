import type {Vehicle, StatKey} from '../types';
export const STAT_LABELS:Record<StatKey,string>={speed:'Vitesse',acceleration:'Accélération',handling:'Maniabilité',offroad:'Tout-terrain',strength:'Résistance'};
export const normalize=(text:string)=>text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
export const searchVehicles=(vehicles:Vehicle[],query:string,category:string,kind:string)=>vehicles.filter(v=>(!query||normalize([v.name,v.brand,v.class].join(' ')).includes(normalize(query)))&&(category==='all'||v.class===category)&&(kind==='all'||v.is_standout===(kind==='standout')));

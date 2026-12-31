import {datasets} from '../data';
import {catalogueObservations} from './tuning';
import type {MarketReference,TuningObservation} from '../types';
export function marketObservation(r:MarketReference):TuningObservation|null{
 if(!r.vehicle_id||!r.shop_id||!r.category||r.observed_price===null)return null;
 return {id:r.id,partId:'market:'+JSON.stringify([r.vehicle_id,r.name,r.category]),vehicleId:r.vehicle_id,shopId:r.shop_id,name:r.name,category:r.category,price:r.observed_price,deltas:r.deltas,context:null,gameVersion:null,date:null,source:'community',note:'Leonidakit · prix relevé '+r.observed_price+' GTA$'+(r.base_price===null?'':' (hors remise : '+r.base_price+' GTA$)')+'. Version et configuration inconnues ; prix à confirmer. '+r.source};
}
export const marketObservations=datasets.market.items.map(marketObservation).filter((o):o is TuningObservation=>o!==null);
export const publishedObservations=[...catalogueObservations(datasets.parts.items,datasets.offers.items,datasets.effects.items),...marketObservations];

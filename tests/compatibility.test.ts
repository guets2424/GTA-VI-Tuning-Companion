import {describe,it,expect} from 'vitest';
import {datasets} from '../src/data';
import {contextData,editionStatus,shopAllowed,shopVisible,shopVehicleStatus,evidenceRows,findEvidence,studyRecommendations,interactionWarnings,eligibleObservation} from '../src/utils/compatibility';
import {calculateBuild,defaultDraft,optimize,unknownStats} from '../src/utils/tuning';
import type {TuningObservation} from '../src/types';
const v=datasets.vehicles.find(v=>v.id==='blista-1985')!;
const preset=datasets.presets.items.find(p=>p.objective==='race')!;
const fixture=(patch:Partial<TuningObservation>={}):TuningObservation=>({id:'a',partId:'a',vehicleId:v.id,shopId:'vice-auto-customs',name:'Test',category:'engine',price:1,deltas:{speed:1,acceleration:0,handling:0,offroad:0,strength:0},context:[],gameVersion:'fixture',date:null,note:'fixture',source:'personal',...patch});
describe('v0.9 contextual evidence',()=>{
 it('preserves edition conflict and blocks only confirmed or disputed references in Standard selection',()=>{
  expect(contextData.ultimate_confirmed).toHaveLength(2);expect(editionStatus('vice-vinyl')).toBe('disputed');
  expect(shopVisible('vice-vinyl','standard')).toBe(true);expect(shopAllowed('vice-vinyl','standard')).toBe(false);
  expect(shopAllowed('rideout-customs','standard')).toBe(false);expect(shopAllowed('rideout-customs','ultimate')).toBe(true);
  expect(shopVisible('rideout-customs','standard')).toBe(false);
  expect(editionStatus('vice-auto-customs')).toBe('unknown');
 });
 it('does not equate compatible shop type with exact vehicle compatibility',()=>{
  expect(shopVehicleStatus(v,'dirt-merchants')).toBe('excluded');
  expect(shopVehicleStatus(v,'vice-auto-customs')).toBe('unknown');
  expect(eligibleObservation(fixture({shopId:'dirt-merchants'}),v,'all')).toBe(false);
  expect(eligibleObservation(fixture({shopId:'rideout-customs'}),v,'standard')).toBe(false);
 });
 it('preserves exact IDs, prices and availability, never inherits from parents',()=>{
  const rows=evidenceRows();expect(rows).toHaveLength(304);
  const a=findEvidence(rows,{vehicleId:v.id,shopId:'vice-auto-customs',edition:'all'});
  expect(a.find(r=>r.name==='Drift Setup'&&r.origin==='study')?.availability).toBe(false);
  expect(a.find(r=>r.name==='Drift Setup'&&r.origin==='study')?.category).toBe('suspension');
  const standout=datasets.vehicles.find(x=>x.is_standout&&x.base_model_id===v.id);
  if(standout)expect(findEvidence(rows,{vehicleId:standout.id,edition:'all'}).every(r=>r.vehicle_id===standout.id)).toBe(true);
  expect(findEvidence(rows,{exclusive:true,edition:'all'}).every(r=>r.exclusive_claim===true)).toBe(true);
  expect(findEvidence(rows,{shopId:'rideout-customs',edition:'standard'})).toEqual([]);
 });
 it('records absolute wheel measurements and explicit unavailable data',()=>{
  expect(contextData.wheel_measurements).toHaveLength(12);
  for(const x of contextData.wheel_measurements){expect(x.offroad_after).toBeGreaterThan(0);expect(x.price).toBeNull();expect(x.shop_id).toBeNull();expect(x.game_version).toBeNull();expect(datasets.vehicles.some(v=>v.id===x.vehicle_id)).toBe(true);}
  expect(contextData.wheel_measurements.filter(x=>x.tire_fitted!==null)).toHaveLength(2);
  expect(contextData.hidden_variant.part_name).toBeNull();expect(contextData.hidden_variant.road_individual_parts-contextData.hidden_variant.road_elite_preview).toBe(4);
  expect(new Set(contextData.shop_leads.map(r=>r.shop_id)).size).toBe(14);
  expect(contextData.shop_leads.every(r=>r.price===null&&r.vehicle_id===null&&r.needs_review)).toBe(true);
 });
 it('separates contexts, does not graft a price onto a delta, and does not rank unavailable parts',()=>{
  const g=studyRecommendations(datasets.study.items,v.id,preset,10000,'all');
  const transmission=g.flatMap(x=>x.rows).filter(x=>x.row.name==='Transmission Level 3');
  expect(transmission).toHaveLength(2);expect(transmission.map(x=>x.gain).some(x=>x<0)).toBe(true);
  expect(transmission.every(x=>x.efficiency===null&&x.budget==='unknown')).toBe(true);
  expect(g.flatMap(x=>x.rows).every(x=>x.row.availability===true)).toBe(true);
 });
 it('checks exact ordered contexts, avoids automatic boosts and Standout kits, warns on wheel order',()=>{
  const a=fixture(),b=fixture({id:'b',partId:'b',category:'tires',context:['a']}),c=fixture({id:'c',partId:'c',category:'suspension',context:['b','a']});
  expect(calculateBuild(v,[a,b,c],true,'fixture').modified).toEqual(unknownStats());
  expect(interactionWarnings(v,[b,c]).some(w=>w.includes('Pneus'))).toBe(true);
  expect(optimize(v,[fixture({category:'boost'})],preset,{...defaultDraft(),version:'fixture'}).selected).toEqual([]);
  expect(optimize({...v,is_standout:true},[fixture({category:'kit'})],preset,{...defaultDraft(),version:'fixture'}).selected).toEqual([]);
 });
});

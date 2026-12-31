import {describe,it,expect} from 'vitest';
import {availableObservations,calculateBuild,defaultDraft,isTuningState,optimize,unknownStats,catalogueObservations} from '../src/utils/tuning';
import {compareBudgets} from '../src/utils/budgetScenarios';
import type {Vehicle,TuningObservation} from '../src/types';
import {datasets} from '../src/data';
const vehicle:Vehicle={...datasets.vehicles[0],id:'fixture',register_price:1000,base_stats:{speed:5,acceleration:5,handling:5,offroad:5,strength:5}};
const obs=(patch:Partial<TuningObservation>={}):TuningObservation=>({id:'a',partId:'part-a',vehicleId:vehicle.id,shopId:'shop',name:'Test only',category:'engine',price:100,deltas:{speed:1,acceleration:0,handling:0,offroad:0,strength:0},context:[],gameVersion:'fixture-v',date:'2026-12-31',note:'synthetic test',source:'personal',...patch});
const second=obs({id:'b',partId:'part-b',category:'brakes',context:['part-a'],price:200,deltas:{speed:0,acceleration:0,handling:1,offroad:0,strength:0}});
const preset=datasets.presets.items.find(p=>p.objective==='race')!;
const draft={...defaultDraft(),version:'fixture-v'};
describe('Evidence-first tuning',()=>{
 it('calculates empty and measured builds, including owned vehicles',()=>{
  expect(calculateBuild(vehicle,[],false,'fixture-v').total).toBe(1000);
  const x=calculateBuild(vehicle,[obs(),second],true,'fixture-v');
  expect(x.total).toBe(300);expect(x.modified.speed).toBe(6);expect(x.modified.handling).toBe(6);
 });
 it('does not add effects measured independently or in a different order',()=>{
  expect(calculateBuild(vehicle,[obs(),{...second,context:[]}],true,'fixture-v').modified).toEqual(unknownStats());
  expect(calculateBuild(vehicle,[second,obs()],true,'fixture-v').chainValid).toBe(false);
 });
 it('does not turn unknown into zero or clamp implausible measurements',()=>{
  expect(calculateBuild(vehicle,[obs({price:null,deltas:{...unknownStats(),speed:8}})],true,'fixture-v').total).toBeNull();
  expect(calculateBuild(vehicle,[obs({deltas:{...unknownStats(),speed:8}})],true,'fixture-v').modified.speed).toBeNull();
  expect(calculateBuild({...vehicle,register_price:null},[obs()],false,'fixture-v').total).toBeNull();
 });
 it('rejects duplicate category and wrong vehicle/version',()=>{
  expect(calculateBuild(vehicle,[obs(),obs({id:'x',partId:'x'})],true,'fixture-v').invalid).toBe(true);
  expect(calculateBuild(vehicle,[obs({vehicleId:'wrong'})],true,'fixture-v').total).toBeNull();
  expect(availableObservations([obs(),obs({gameVersion:null})],vehicle.id,'fixture-v')).toHaveLength(1);
 });
 it('selects best documented chain with budget and does not invent alternatives',()=>{
  expect(optimize(vehicle,[obs(),second],preset,draft).selected).toEqual(['a','b']);
  expect(optimize(vehicle,[obs(),second],preset,{...draft,budget:1150}).selected).toEqual(['a']);
  expect(optimize(vehicle,[obs(),second],preset,{...draft,budget:900}).selected).toEqual([]);
  expect(optimize(vehicle,[],preset,draft).selected).toEqual([]);
  expect(optimize(vehicle,[obs()],preset,{...draft,version:''}).selected).toEqual([]);
 });
 it('requires known objective stats, required categories and actual improvement',()=>{
  expect(optimize({...vehicle,base_stats:unknownStats()},[obs()],preset,draft).selected).toEqual([]);
  expect(optimize(vehicle,[obs()],{...preset,requiredCategories:['tires']},draft).selected).toEqual([]);
  expect(optimize(vehicle,[obs({deltas:{...obs().deltas,speed:-1}})],preset,draft).selected).toEqual([]);
  expect(optimize(vehicle,[obs({deltas:unknownStats()})],preset,draft).selected).toEqual([]);
 });
 it('marks a bounded search honestly',()=>expect(optimize(vehicle,[obs(),second],preset,draft,1).limited).toBe(true));
 it('validates storage and refuses manufactured verified personal records',()=>{
  expect(isTuningState({schemaVersion:1,observations:[obs()],drafts:{fixture:draft}})).toBe(true);
  expect(isTuningState({schemaVersion:1,observations:[obs({price:-10})],drafts:{}})).toBe(false);
  expect(isTuningState({schemaVersion:1,observations:[obs({source:'verified'})],drafts:{}})).toBe(false);
 });
 it('production does not report any offers from technical IDs',()=>expect(catalogueObservations(datasets.parts.items,datasets.offers.items,datasets.effects.items)).toEqual([]));
});

describe('Budget comparison',()=>{
 it('compares three total budget levels without exceeding them',()=>{
  const scenarios=compareBudgets(vehicle,[obs(),second],preset,{...draft,budget:1600});
  expect(scenarios.map(s=>s.budget)).toEqual([800,1200,1600]);
  expect(scenarios.map(s=>s.selected)).toEqual([[],['a'],['a','b']]);
  expect(scenarios.map(s=>s.total)).toEqual([null,1100,1300]);
  expect(scenarios[2].gain).toBeGreaterThan(scenarios[1].gain!);
 });
 it('deduplicates small budgets and rejects unknown purchase and community-only effects',()=>{
  expect(compareBudgets(vehicle,[obs()],preset,{...draft,budget:null})).toEqual([]);
  expect(compareBudgets(vehicle,[obs()],preset,{...draft,budget:0})).toHaveLength(1);
  expect(compareBudgets({...vehicle,register_price:null},[obs()],preset,{...draft,budget:1000}).every(s=>!s.selected.length)).toBe(true);
  expect(compareBudgets(vehicle,[obs({source:'community',context:null})],preset,{...draft,budget:1000,owned:true}).every(s=>!s.selected.length)).toBe(true);
 });
});

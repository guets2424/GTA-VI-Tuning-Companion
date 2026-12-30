import {describe,it,expect} from 'vitest';
import {datasets} from '../src/data';
import {searchVehicles} from '../src/utils/catalogue';
describe('Catalogue 0.3.0',()=>{
 it('validates identities and references',()=>{
  expect(datasets.vehicles.length).toBe(570);
  expect(new Set(datasets.vehicles.map(v=>v.id)).size).toBe(datasets.vehicles.length);
  expect(datasets.shops.items.length).toBe(14);
  for(const v of datasets.vehicles){
   expect(v.needs_review).toBe(true);
   expect(v.sources.length).toBeGreaterThan(0);
   expect(v.image_url).toBeNull();
   if(v.base_model_id) expect(datasets.vehicles.find(p=>p.id===v.base_model_id)?.is_standout).toBe(false);
   if(v.specialist_shop_id) expect(datasets.shops.items.some(s=>s.id===v.specialist_shop_id)).toBe(true);
   for(const s of Object.values(v.base_stats))expect(s===null||(s>=0&&s<=10)).toBe(true);
  }
 });
 it('removes demo sales and does not infer offers',()=>{
  expect(datasets.parts.items).toHaveLength(0);expect(datasets.offers.items).toHaveLength(0);expect(datasets.effects.items).toHaveLength(0);
  expect(datasets.technical.items).toHaveLength(18);
  expect(datasets.technical.items.every(x=>x.price===null&&x.effects===null&&x.availability===null)).toBe(true);
  expect(datasets.shops.items.every(x=>x.provenance.status!=='demo')).toBe(true);
 });
 it('searches and filters by class and variant',()=>{
  const base=searchVehicles(datasets.vehicles,'','all','base');expect(base.length).toBe(288);
  expect(searchVehicles(datasets.vehicles,'','all','standout').length).toBe(282);
  expect(searchVehicles(datasets.vehicles,'cheetah','all','all').length).toBeGreaterThan(0);
  expect(searchVehicles(datasets.vehicles,'zzzzzzzz','all','all')).toEqual([]);
 });
 it('uses 100% weight per objective',()=>{for(const p of datasets.presets.items)expect(Object.values(p.statWeights).reduce((a,b)=>a+b,0)).toBe(100);});
});

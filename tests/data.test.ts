import {describe,it,expect} from 'vitest';
import {datasets} from '../src/data';
import {STAT_KEYS} from '../src/constants';
describe('Approved demo dataset',()=>{
 it('has the approved counts and unique IDs',()=>{
  expect([datasets.vehicles.items.length,datasets.shops.items.length,datasets.parts.items.length,datasets.presets.items.length]).toEqual([5,14,17,5]);
  for(const dataset of Object.values(datasets))expect(new Set(dataset.items.map(i=>i.id)).size).toBe(dataset.items.length);
 });
 it('marks all game records as demo',()=>{
  for(const item of [...datasets.vehicles.items,...datasets.shops.items,...datasets.parts.items])expect(item.provenance.status).toBe('demo');
 });
 it('has valid stat ranges and recommendations',()=>{
  for(const v of datasets.vehicles.items){for(const k of STAT_KEYS){expect(v.baseStats?.[k]).toBeGreaterThanOrEqual(0);expect(v.baseStats?.[k]).toBeLessThanOrEqual(10)}
   for(const id of v.recommendedShopIds)expect(datasets.shops.items.some(s=>s.id===id)).toBe(true);
  }
 });
 it('links parts only to known shops supporting their category',()=>{
  for(const p of datasets.parts.items)for(const id of p.availability.shopIds)expect(datasets.shops.items.find(s=>s.id===id)?.supportedCategories).toContain(p.category);
 });
 it('has valid compatibility references',()=>{
  for(const p of datasets.parts.items)for(const id of [...(p.compatibility.requiredPartIds??[]),...(p.compatibility.incompatiblePartIds??[])])expect(datasets.parts.items.some(x=>x.id===id)).toBe(true);
 });
 it('uses 100% weight per objective',()=>{
  for(const p of datasets.presets.items)expect(Object.values(p.statWeights).reduce((a,b)=>a+b,0)).toBe(100);
 });
});

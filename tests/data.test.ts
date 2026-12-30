import {describe,it,expect} from 'vitest';
import {datasets} from '../src/data';
describe('Production catalogue and remaining demo datasets',()=>{
 it('keeps unique catalogue IDs and other fixtures',()=>{
  expect(new Set(datasets.vehicles.map(v=>v.id)).size).toBe(datasets.vehicles.length);
  expect([datasets.shops.items.length,datasets.parts.items.length,datasets.presets.items.length]).toEqual([14,17,5]);
  for(const dataset of [datasets.shops,datasets.parts,datasets.presets])expect(new Set(dataset.items.map(i=>i.id)).size).toBe(dataset.items.length);
 });
 it('marks remaining game records as demo',()=>{
  for(const item of [...datasets.shops.items,...datasets.parts.items])expect(item.provenance.status).toBe('demo');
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

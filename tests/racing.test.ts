import {describe,expect,it} from 'vitest';
import {datasets} from '../src/data';
import {objectiveScore,rankVehicles,statsFor} from '../src/utils/meta';
import {unknownStats} from '../src/utils/tuning';
describe('Leonida Racing evidence and META',()=>{
 const map=new Map(datasets.racing.items.map(m=>[m.vehicle_id,m]));
 const p=datasets.presets.items.find(x=>x.objective==='race')!;
 it('preserves independent measurements without inheritance or version guessing',()=>{
  expect(map.size).toBe(146);expect(datasets.racing.items.filter(m=>Object.values(m.tuned).some(x=>x!==null))).toHaveLength(11);
  for(const m of map.values()){
   expect(datasets.vehicles.find(v=>v.id===m.vehicle_id)?.is_standout).toBe(false);
   expect(m.game_version).toBeNull();expect(m.image_url).toBeNull();
   for(const n of [...Object.values(m.stock),...Object.values(m.tuned)])expect(n===null||(n>=0&&n<=10)).toBe(true);
  }
  expect(statsFor(datasets.vehicles.find(v=>v.is_standout)!,'stock',map)).toBeNull();
  expect(datasets.vehicles.filter(v=>v.is_standout&&v.base_model_id)).toHaveLength(202);
  for(const id of ['darkling-dominator','kinetic-dominator','peppermint-stanier'])expect(datasets.vehicles.find(v=>v.id===id)?.base_model_id).toBeNull();
 });
 it('keeps test price, effects and context separate from offers',()=>{
  expect(datasets.study.items).toHaveLength(84);expect(datasets.study.kit_comparisons).toHaveLength(4);
  expect(new Set(datasets.study.items.map(x=>x.id)).size).toBe(84);
  for(const r of datasets.study.items){expect(r.game_version).toBeNull();expect(r.image_url).toBeNull();expect(r.needs_review).toBe(true);expect(datasets.vehicles.some(v=>v.id===r.vehicle_id)).toBe(true);if(r.shop_id)expect(datasets.shops.items.some(s=>s.id===r.shop_id)).toBe(true);}
  const rows=datasets.study.items.filter(r=>r.vehicle_id==='blista-1985'&&r.name==='Transmission Level 3');
  expect(rows.map(r=>r.deltas.speed)).toEqual([null,-0.1,2.1]);
  expect(datasets.study.items.find(r=>r.vehicle_id==='sultan'&&r.name==='Drift Setup')?.availability).toBe(true);
  expect(datasets.study.items.find(r=>r.vehicle_id==='penumbra'&&r.name==='Drift Setup')?.availability).toBe(false);
  expect(datasets.offers.items).toHaveLength(0);
 });
 it('scores only complete weighted measures, ranks unknown last, keeps source modes distinct',()=>{
  expect(objectiveScore(unknownStats(),p)).toBeNull();
  expect(objectiveScore({speed:7,acceleration:7,handling:7,offroad:7,strength:7},p)).toBe(7);
  const ranked=rankVehicles(datasets.vehicles,'stock',p,map);
  expect(ranked[0].score).not.toBeNull();expect(ranked.at(-1)?.score).toBeNull();
  expect(map.get('emerus')?.stock.speed).toBe(8.3);expect(map.get('emerus')?.tuned.speed).toBe(9.1);
 });
});

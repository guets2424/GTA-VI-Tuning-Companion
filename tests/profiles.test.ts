import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {datasets} from '../src/data';
import {groupCandidates,profileCandidates} from '../src/utils/profileGuide';
import type {GuideCandidate,VehicleProfile} from '../src/utils/profileGuide';
import {unknownStats} from '../src/utils/tuning';
const read=(p:string)=>JSON.parse(readFileSync(new URL('../public/data/profiles/'+p,import.meta.url),'utf8'));
const preset=datasets.presets.items.find(p=>p.objective==='race')!;
const c=(patch:Partial<GuideCandidate>={}):GuideCandidate=>({id:'a',name:'test',slot:'engine',deltas:{...unknownStats(),speed:1},priceMin:100,priceMax:200,priceKind:'range',kind:'estimated',source:'fixture',...patch});
describe('Source profiles',()=>{
 it('has unique source URLs, bounded lots, valid references and null unverified assets',()=>{
  const idx=read('index.json');let all:VehicleProfile[]=[];
  for(const [i,l] of idx.lots.entries()){
   const p=read(l.file) as VehicleProfile[];expect(p.length).toBe(l.profiles);expect(p.length).toBeLessThanOrEqual(60);
   for(const v of p){if(v.vehicle_id){expect(idx.vehicles[v.vehicle_id]).toBe(i+1);expect(datasets.vehicles.find(x=>x.id===v.vehicle_id)?.is_standout).toBe(false);}expect(v.game_version).toBeNull();expect(v.image_url).toBeNull();expect(v.needs_review).toBe(true);for(const n of Object.values(v.base_stats))expect(n===null||(n>=0&&n<=10)).toBe(true);for(const part of v.estimated_parts)expect(part[5]).toHaveLength(5);}
   all=all.concat(p);
  }
  expect(all.length).toBe(281);expect(new Set(all.map(p=>p.source)).size).toBe(281);expect(Object.keys(idx.vehicles)).toHaveLength(256);
  expect(profileCandidates(all.find(p=>p.estimated_parts.length>0)!).every(x=>x.kind==='estimated')).toBe(true);
 });
 it('does not compare different evidence levels or different known stat masks',()=>{
  const groups=groupCandidates([c(),c({id:'b',kind:'community'}),c({id:'c',deltas:{...unknownStats(),handling:2}})],preset,150);
  expect(groups).toHaveLength(3);expect(groups[0].kind).toBe('community');expect(groups.flatMap(g=>g.rows).find(r=>r.candidate.id==='a')?.partialGain).toBe(1);
 });
 it('does not equate missing gain with zero or a price range with guaranteed affordability',()=>{
  const groups=groupCandidates([c(),c({id:'b',priceKind:'other_vehicle'}),c({id:'c',priceMin:500,priceMax:700}),c({id:'d',priceMin:10,priceMax:30}),c({id:'e',deltas:unknownStats()})],preset,150);
  expect(Object.fromEntries(groups.flatMap(g=>g.rows).map(r=>[r.candidate.id,r.budget]))).toEqual({a:'unknown',b:'unknown',c:'exceeds',d:'within'});
 });
});

describe('v0.7 cross-source references',()=>{
 it('keeps new menu prices indicative and detached from real offers',()=>{
  expect(datasets.menu.items).toHaveLength(54);
  expect(datasets.menu.items.filter(r=>r.minimum_observed_price!==null)).toHaveLength(53);
  for(const r of datasets.menu.items){
   expect(r.vehicle_id).toBeNull();expect(r.shop_id).toBeNull();expect(r.effects).toBeNull();expect(r.maximum_price).toBeNull();expect(r.image_url).toBeNull();expect(r.needs_review).toBe(true);
  }
  expect(datasets.aliases).toHaveLength(8);
  for(const a of datasets.aliases)for(const id of [a.historical_id,a.preferred_profile_id])expect(datasets.vehicles.find(v=>v.id===id)).toBeDefined();
  expect(datasets.market.items.filter(r=>r.vehicle_id===null)).toHaveLength(3);
  expect(datasets.market.items.filter(r=>r.vehicle_match==='cross_source_identity')).toHaveLength(26);
 });
 it('links only existing named options to model-specific preset technical evidence',()=>{
  const idx=read('index.json');let models=0,withLinks=0,links=0;
  for(const lot of idx.lots)for(const p of read(lot.file) as VehicleProfile[]){
   const e=p.technical_evidence;if(!e)continue;
   models++;withLinks+=Number(e.links.length>0);links+=e.links.length;
   expect(p.vehicle_id).not.toBeNull();expect(p.match).not.toBe('year_unconfirmed');
   expect(e.game_build).toBe('1.0.2.1');expect(e.price).toBeNull();expect(e.shop_id).toBeNull();expect(e.effects).toBeNull();expect(e.availability).toBeNull();
   const known=new Set([...p.estimated_parts.map(r=>r[1]),...p.specific_slots.flatMap(s=>s[5].map(o=>o[0])),...datasets.market.items.filter(r=>r.vehicle_id===p.vehicle_id).map(r=>r.name)]);
   for(const [name,hash] of e.links){expect(known.has(name)).toBe(true);expect(hash).toMatch(/^[0-9A-F]{8}$/);}
  }
  expect(models).toBe(245);expect(withLinks).toBe(133);expect(links).toBe(1939);
 });
});

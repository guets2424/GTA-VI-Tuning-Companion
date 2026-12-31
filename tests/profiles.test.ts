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
  expect(all.length).toBe(281);expect(new Set(all.map(p=>p.source)).size).toBe(281);expect(Object.keys(idx.vehicles)).toHaveLength(187);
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

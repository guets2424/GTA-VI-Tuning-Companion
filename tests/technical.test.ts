import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {datasets} from '../src/data';
const read=(p:string)=>JSON.parse(readFileSync(new URL('../public/data/technical/'+p,import.meta.url),'utf8'));
describe('Technical references',()=>{
 it('validates shard identity, uniqueness, type and absence of commercial data',()=>{
  const keys=new Set<string>();let items=0,slots=0;
  for(const shard of '0123456789abcdef')for(const [hash,name] of read(shard+'.json') as [string,string][]){
   expect(hash).toMatch(new RegExp('^'+shard+'[0-9a-f]{7}$'));expect(keys.has(hash)).toBe(false);keys.add(hash);
   if(name.startsWith('vehiclemod_'))items++;else{expect(name.startsWith('slotid_vmod_')).toBe(true);slots++;}
  }
  expect(items).toBe(5024);expect(slots).toBe(1395);expect(read('manifest.json')).toMatchObject({items,slots,price:null,effects:null,image_url:null,needs_review:true});
  expect(datasets.technical.items.every(x=>!keys.has(x.id))).toBe(true);
 });
 it('keeps native map coordinate units separate and never claims shop offers',()=>{
  expect(datasets.shops.items.filter(x=>x.native_position!==null)).toHaveLength(12);
  expect(datasets.shops.items.filter(x=>x.county!==null)).toHaveLength(13);
  expect(datasets.shops.items.every(x=>x.supportedCategories.length===0)).toBe(true);
 });
});

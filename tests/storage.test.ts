import {describe,it,expect} from 'vitest';
import {readStored,writeStored,type StoragePort} from '../src/utils/storage';
import {isAppSettings,isGarageState} from '../src/utils/migrations';
import {DEFAULT_SETTINGS,EMPTY_GARAGE} from '../src/constants';
const mem=():StoragePort=>{const values=new Map<string,string>();return {getItem:k=>values.get(k)??null,setItem:(k,v)=>{values.set(k,v)}}};
describe('Local storage',()=>{
 it('uses fallback when empty',()=>{expect(readStored(mem(),'settings',DEFAULT_SETTINGS,isAppSettings)).toEqual({value:DEFAULT_SETTINGS,error:null,blocked:false})});
 it('persists and restores settings',()=>{const s=mem();const value={...DEFAULT_SETTINGS,allowDemoData:true};expect(writeStored(s,'settings',value)).toBeNull();expect(readStored(s,'settings',DEFAULT_SETTINGS,isAppSettings).value).toEqual(value)});
 it('preserves malformed content',()=>{const s=mem();s.setItem('x','{');expect(readStored(s,'x',DEFAULT_SETTINGS,isAppSettings).blocked).toBe(true);expect(s.getItem('x')).toBe('{')});
 it('does not silently reset future versions',()=>{const s=mem();s.setItem('g',JSON.stringify({...EMPTY_GARAGE,schemaVersion:9}));expect(readStored(s,'g',EMPTY_GARAGE,isGarageState).blocked).toBe(true)});
 it('handles quota or blocked writes',()=>{const s={getItem:()=>null,setItem:()=>{throw new Error('quota')}};expect(writeStored(s,'x',{})).toContain('impossible')});
 it('validates empty garage and rejects malformed records',()=>{expect(isGarageState(EMPTY_GARAGE)).toBe(true);expect(isGarageState({...EMPTY_GARAGE,builds:[null]})).toBe(false)});
});

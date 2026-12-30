import { useState, useCallback, useEffect } from 'react';
import { readStored, writeStored, type Validator } from '../utils/storage';
export function useLocalStorage<T>(key:string, fallback:T, validate:Validator<T>) {
  const [initial] = useState(() => {
    try { return readStored(window.localStorage,key,fallback,validate); }
    catch { return {value:fallback,error:'Stockage local inaccessible.',blocked:true}; }
  });
  const [value,setValue] = useState(initial.value);
  const [error,setError] = useState(initial.error);
  const [changed,setChanged] = useState(false);
  const update = useCallback((next:T | ((prev:T)=>T)) => {
    setValue(next); setChanged(true);
  },[]);
  useEffect(() => {
    if (!changed || initial.blocked) return;
    try { setError(writeStored(window.localStorage,key,value)); }
    catch { setError('Stockage local inaccessible.'); }
  },[changed,initial.blocked,key,value]);
  return {value,setValue:update,error};
}

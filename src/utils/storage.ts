export type Validator<T> = (value: unknown) => value is T;
export type StoragePort = Pick<Storage, 'getItem' | 'setItem'>;
export type ReadResult<T> = { value:T; error: string | null; blocked:boolean };
export function readStored<T>(storage: StoragePort, key:string, fallback:T, validate:Validator<T>): ReadResult<T> {
  try {
    const raw = storage.getItem(key);
    if (raw === null) return {value:fallback,error:null,blocked:false};
    const parsed:unknown = JSON.parse(raw);
    if (!validate(parsed)) return {value:fallback,error:'Sauvegarde incompatible : original conservé.',blocked:true};
    return {value:parsed,error:null,blocked:false};
  } catch { return {value:fallback,error:'Stockage inaccessible ou sauvegarde illisible : original conservé.',blocked:true}; }
}
export function writeStored<T>(storage:StoragePort,key:string,value:T): string|null {
  try { storage.setItem(key,JSON.stringify(value)); return null; }
  catch { return 'Sauvegarde locale impossible. Les modifications restent en mémoire.'; }
}

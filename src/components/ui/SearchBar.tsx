import {useId} from 'react';
import {Search,X} from 'lucide-react';
export default function SearchBar({value,onChange,label='Rechercher'}:{value:string;onChange:(v:string)=>void;label?:string}){
 const id=useId();
 return <div><label htmlFor={id} className="sr-only">{label}</label><div className="flex items-center rounded-xl border border-app-border bg-app-surface px-3"><Search size={18} aria-hidden="true"/><input id={id} type="search" value={value} onChange={e=>onChange(e.target.value)} placeholder={label} className="min-w-0 flex-1 min-h-11 bg-transparent px-3 outline-none"/>{value&&<button type="button" onClick={()=>onChange('')} aria-label="Effacer la recherche" className="size-11 grid place-items-center"><X size={18}/></button>}</div></div>;
}

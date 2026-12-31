import {useState} from 'react';
type Row=[string,string];
type Manifest={items:number;slots:number;source:string};
export default function TechnicalSearch(){
 const [query,setQuery]=useState('');const [rows,setRows]=useState<Row[]|null>(null);const [manifest,setManifest]=useState<Manifest|null>(null);const [status,setStatus]=useState('');
 async function load(){
  if(rows)return;setStatus('Chargement…');
  try{
   const base=import.meta.env.BASE_URL+'data/technical/';
   const read=async(name:string)=>{const r=await fetch(base+name+'.json');if(!r.ok)throw Error('fetch');return r.json();};
   const [meta,...shards]=await Promise.all([read('manifest'),...'0123456789abcdef'.split('').map(read)]);
   setManifest(meta);setRows(shards.flat());setStatus('');
  }catch{setStatus('Index indisponible. Réessayez après une première installation complète.');}
 }
 const q=query.trim().toLowerCase();const found=q.length>=3&&rows?rows.filter(([h,n])=>h.includes(q)||n.includes(q)):[];
 return <details className="rounded-2xl border border-app-border bg-app-surface p-4" onToggle={e=>{if(e.currentTarget.open)void load();}}><summary className="cursor-pointer font-bold">Index des références techniques</summary><p className="my-2 text-sm text-app-muted">Identifiants internes uniquement. Aucun prix, effet, image ou atelier n’en est déduit.</p>{manifest&&<p className="mb-2 text-sm">{manifest.items.toLocaleString('fr-FR')} pièces + {manifest.slots.toLocaleString('fr-FR')} emplacements · <a href={manifest.source} className="underline" target="_blank" rel="noreferrer">NotHGM (MIT)</a></p>}{status&&<p role="status">{status}</p>}{rows&&<><input aria-label="Rechercher une référence technique" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nom interne ou hash (3 caractères)" className="min-h-11 w-full rounded-lg border border-app-border bg-app-bg px-3"/>{q.length>=3&&<p className="my-2 text-xs">{found.length} résultats · 30 premiers affichés</p>}<ul className="space-y-2">{found.slice(0,30).map(([h,n])=><li key={h} className="break-all border-t border-app-border py-2 text-xs"><code>{n}</code><span className="block text-app-muted">{h}</span></li>)}</ul></>}</details>;
}

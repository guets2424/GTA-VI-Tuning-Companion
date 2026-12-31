import {useState} from 'react';
import {datasets} from '../../data';
import {normalize} from '../../utils/catalogue';
import PriceTag from './PriceTag';
const SECTIONS:Record<string,string>={perf:'Performances',paint:'Peinture',rims:'Jantes',susp:'Suspension',body:'Carrosserie',seats:'Habitacle',lights:'Éclairage',plate:'Plaques',neon:'Néons',stripes:'Motifs',tint:'Vitres',tyres:'Pneus'};
export default function MenuReferences(){
 const [query,setQuery]=useState(''),[section,setSection]=useState('all');
 const sections=[...new Set(datasets.menu.items.map(r=>r.section))];
 const rows=datasets.menu.items.filter(r=>(section==='all'||r.section===section)&&normalize(r.name+' '+r.slot).includes(normalize(query)));
 return <details className="rounded-2xl border border-app-border bg-app-surface p-4"><summary className="cursor-pointer font-bold">Tarifs indicatifs généraux · {datasets.menu.items.length}</summary>
 <p className="my-2 text-sm text-app-muted">Minimum indicatif issu du menu de <a href={datasets.menu.source} target="_blank" rel="noreferrer" className="text-accent underline">Leonidakit</a>. Le prix peut varier selon le véhicule et l’atelier. Ni compatibilité, ni disponibilité, ni gain garanti ; ces tarifs ne sont pas ajoutés au build.</p>
 <input type="search" aria-label="Rechercher un tarif indicatif" className="min-h-11 w-full rounded-xl border border-app-border bg-app-bg px-3" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nom de la pièce"/>
 <label className="block my-2 text-sm">Section <select className="min-h-11 w-full rounded-xl border border-app-border bg-app-bg px-3" value={section} onChange={e=>setSection(e.target.value)}><option value="all">Toutes</option>{sections.map(s=><option key={s} value={s}>{SECTIONS[s]??s}</option>)}</select></label>
 <div className="divide-y divide-app-border">{rows.map(r=><article key={r.id} className="flex items-start justify-between gap-3 py-3"><span className="min-w-0 break-words text-sm">{r.name}<span className="block text-xs text-app-muted">{SECTIONS[r.section]??r.section} · atelier inconnu</span></span><span className="shrink-0 text-right text-sm">{r.minimum_observed_price!==null&&<span className="block text-xs text-app-muted">Dès (indicatif)</span>}<PriceTag value={r.minimum_observed_price}/></span></article>)}</div>
 {!rows.length&&<p className="text-sm text-app-muted">Aucun tarif correspondant.</p>}
 </details>;
}

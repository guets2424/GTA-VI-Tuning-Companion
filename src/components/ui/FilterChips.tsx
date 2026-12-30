export default function FilterChips<T extends string>({label,options,value,onChange}:{label:string;options:readonly {value:T;label:string}[];value:T;onChange:(v:T)=>void}){
 return <div role="group" aria-label={label} className="flex flex-wrap gap-2">{options.map(o=><button type="button" key={o.value} aria-pressed={value===o.value} onClick={()=>onChange(o.value)} className={`min-h-11 rounded-full border px-4 text-sm ${value===o.value?'border-accent bg-accent text-app-bg':'border-app-border bg-app-surface text-app-text'}`}>{o.label}</button>)}</div>;
}

const clamp=(v:number)=>Math.max(0,Math.min(10,v));
export default function StatBar({label,base,modified}:{label:string;base:number|null;modified?:number|null}){
 if(base===null||modified===null) return <div className="flex justify-between"><span>{label}</span><span className="text-app-muted">Inconnue</span></div>;
 const b=clamp(base),m=clamp(modified??base),delta=m-b;
 return <div><div className="flex justify-between gap-2 text-sm"><span>{label}</span><span className="tabular">{m.toFixed(1)} / 10 {modified!==undefined&&<span className={delta>0?'text-positive':delta<0?'text-negative':'text-app-muted'}>({delta>0?'+':''}{delta.toFixed(1)})</span>}</span></div><div role="img" aria-label={`${label}: base ${b}, modifiée ${m} sur 10`} className="relative mt-2 h-2 rounded-full bg-app-elevated overflow-hidden"><div className="absolute inset-y-0 left-0 bg-app-muted" style={{width:Math.min(b,m)*10+'%'}}/><div className={`absolute inset-y-0 ${delta>=0?'bg-positive':'bg-negative'}`} style={{left:Math.min(b,m)*10+'%',width:Math.abs(delta)*10+'%'}}/></div></div>;
}

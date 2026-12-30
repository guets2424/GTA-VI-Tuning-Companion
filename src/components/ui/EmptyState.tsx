import type {LucideIcon} from 'lucide-react';
export default function EmptyState({icon:Icon,title,description}:{icon:LucideIcon;title:string;description:string}){
 return <section className="rounded-2xl border border-app-border bg-app-surface p-8 text-center"><Icon className="mx-auto mb-4 text-accent" size={40} strokeWidth={1.5} aria-hidden="true"/><h2 className="text-xl font-semibold">{title}</h2><p className="mt-2 text-sm leading-relaxed text-app-muted">{description}</p></section>;
}

import {Wrench,Moon} from 'lucide-react';
import OfflineBadge from '../ui/OfflineBadge';
import {useGarage} from '../../hooks/useGarage';
export default function AppHeader(){
 const {settings,setSettings}=useGarage();
 return <header className="sticky top-0 z-40 safe-top safe-horizontal border-b border-app-border bg-app-bg"><div className="mx-auto max-w-5xl flex items-center justify-between gap-3 px-4 py-4"><div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-app-elevated text-accent"><Wrench size={22} aria-hidden="true"/></div><div><h1 className="text-lg font-bold tracking-tight">VI Tuning Companion</h1><p className="text-xs text-app-muted">v0.6.0-alpha · données en validation</p></div></div><div className="flex items-center gap-1"><OfflineBadge/><button type="button" aria-label="Thème OLED" aria-pressed={settings.theme==='oled'} title="Basculer entre sombre et OLED" onClick={()=>setSettings({...settings,theme:settings.theme==='oled'?'dark':'oled'})} className="grid size-11 shrink-0 place-items-center rounded-lg border border-app-border text-accent"><Moon size={20} aria-hidden="true"/></button></div></div></header>;
}

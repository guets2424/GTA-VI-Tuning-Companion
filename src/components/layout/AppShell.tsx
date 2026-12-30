import type {ReactNode} from 'react';
import type {AppTab} from '../../types';
import AppHeader from './AppHeader';
import BottomNav from './BottomNav';
import {useGarage} from '../../hooks/useGarage';
export default function AppShell({activeTab,onTabChange,children}:{activeTab:AppTab;onTabChange:(tab:AppTab)=>void;children:ReactNode}){
 const {storageError,settings}=useGarage();
 return <div data-theme={settings.theme} className="min-h-dvh bg-app-bg"><AppHeader/><main id="main-content" className="safe-horizontal mx-auto max-w-5xl"><div className="px-4 pt-6 pb-[calc(var(--nav-height)+var(--safe-bottom)+24px)]">{storageError&&<p role="alert" className="mb-4 rounded-lg border border-negative p-3 text-negative">{storageError}</p>}{children}</div></main><BottomNav activeTab={activeTab} onTabChange={onTabChange}/></div>;
}

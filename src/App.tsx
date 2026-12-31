import {useState} from 'react';
import AppShell from './components/layout/AppShell';
import VehiclesPage from './pages/VehiclesPage';
import ConfiguratorPage from './pages/ConfiguratorPage';
import ShopsPage from './pages/ShopsPage';
import GaragePage from './pages/GaragePage';
import {datasets} from './data';
import {useLocalStorage} from './hooks/useLocalStorage';
import {EMPTY_TUNING,isTuningState} from './utils/tuning';
import type {AppTab} from './types';
export default function App(){
 const [tab,setTab]=useState<AppTab>('vehicles');
 const selected=useLocalStorage<string>('gtavi-tuning:selected-vehicle','',(x):x is string=>typeof x==='string');
 const tuning=useLocalStorage('gtavi-tuning:tuning-alpha',EMPTY_TUNING,isTuningState);
 const v=datasets.vehicles.find(x=>x.id===selected.value);
 return <AppShell activeTab={tab} onTabChange={setTab}>{tab==='vehicles'?<VehiclesPage onSelect={x=>{selected.setValue(x.id);setTab('configurator')}}/>:tab==='configurator'?<ConfiguratorPage key={v?.id??'empty'} selected={v} onBrowse={()=>setTab('vehicles')} state={tuning.value} onChange={tuning.setValue} error={tuning.error}/>:tab==='shops'?<ShopsPage/>:<GaragePage/>}<p className="mt-5 text-xs leading-relaxed text-app-muted">Catalogue indépendant · données communautaires à valider · aucun prix ni gain inventé.</p></AppShell>;
}

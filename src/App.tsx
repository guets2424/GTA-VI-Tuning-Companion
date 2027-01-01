import {lazy,Suspense,useState} from 'react';
import AppShell from './components/layout/AppShell';
const VehiclesPage=lazy(()=>import('./pages/VehiclesPage'));
const ConfiguratorPage=lazy(()=>import('./pages/ConfiguratorPage'));
const ShopsPage=lazy(()=>import('./pages/ShopsPage'));
const GaragePage=lazy(()=>import('./pages/GaragePage'));
import {datasets} from './data';
import {useLocalStorage} from './hooks/useLocalStorage';
import {EMPTY_TUNING,isTuningState} from './utils/tuning';
import {EMPTY_SAVED_GARAGE,isSavedGarage,newBuild,restoreBuild} from './utils/garage';
import {isEdition} from './utils/compatibility';
import type {GameEdition} from './utils/compatibility';
import type {AppTab} from './types';
export default function App(){
 const [tab,setTab]=useState<AppTab>('vehicles');
 const edition=useLocalStorage<GameEdition>('gtavi-tuning:edition','all',isEdition);
 const selected=useLocalStorage<string>('gtavi-tuning:selected-vehicle','',(x):x is string=>typeof x==='string');
 const tuning=useLocalStorage('gtavi-tuning:tuning-alpha',EMPTY_TUNING,isTuningState);
 const garage=useLocalStorage('gtavi-tuning:garage-alpha',EMPTY_SAVED_GARAGE,isSavedGarage);
 const v=datasets.vehicles.find(x=>x.id===selected.value);
 return <AppShell activeTab={tab} onTabChange={setTab}><Suspense fallback={<p role="status">Chargement…</p>}>{tab==='vehicles'?<VehiclesPage onSelect={x=>{selected.setValue(x.id);setTab('configurator')}}/>:tab==='configurator'?<ConfiguratorPage edition={edition.value} onEdition={edition.setValue} key={v?.id??'empty'} selected={v} onBrowse={()=>setTab('vehicles')} state={tuning.value} onChange={tuning.setValue} error={tuning.error||garage.error} onSave={(name,id,draft,obs)=>{if(garage.value.builds.length>=1000)throw Error('Limite de 1 000 builds atteinte.');const build=newBuild(name,id,draft,obs,crypto.randomUUID(),new Date().toISOString());garage.setValue(g=>({...g,builds:[...g.builds,build]}));}}/>:tab==='shops'?<ShopsPage edition={edition.value} onEdition={edition.setValue}/>:<GaragePage edition={edition.value} garage={garage.value} state={tuning.value} onGarage={garage.setValue} onState={tuning.setValue} error={garage.error||tuning.error} onBrowse={()=>setTab('vehicles')} onOpen={b=>{const next=restoreBuild(tuning.value,b);tuning.setValue(next);selected.setValue(b.vehicleId);setTab('configurator');}}/>}</Suspense><p className="mt-5 text-xs leading-relaxed text-app-muted">Catalogue indépendant · données communautaires à valider · aucun prix ni gain inventé.</p></AppShell>;
}

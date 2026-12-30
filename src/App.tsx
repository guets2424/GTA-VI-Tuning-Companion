import {useState} from 'react';
import AppShell from './components/layout/AppShell';
import VehiclesPage from './pages/VehiclesPage';
import ConfiguratorPage from './pages/ConfiguratorPage';
import ShopsPage from './pages/ShopsPage';
import GaragePage from './pages/GaragePage';
import {datasets} from './data';
import type {AppTab} from './types';
const screens={vehicles:VehiclesPage,configurator:ConfiguratorPage,shops:ShopsPage,garage:GaragePage};
export default function App(){
 const [tab,setTab]=useState<AppTab>('vehicles');
 const Page=screens[tab];
 return <AppShell activeTab={tab} onTabChange={setTab}><Page/><p className="mt-5 text-xs leading-relaxed text-app-muted">{datasets.vehicles.length} véhicules importés. {datasets.shops.items.length} ateliers et {datasets.parts.items.length} pièces restent des données de démonstration non vérifiées. Aucun calcul de tuning n’est disponible à ce stade.</p></AppShell>;
}

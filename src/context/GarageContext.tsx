import { createContext, type ReactNode } from 'react';
import { DEFAULT_SETTINGS, EMPTY_GARAGE, STORAGE_KEYS } from '../constants';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { isAppSettings, isGarageState } from '../utils/migrations';
import type { AppSettings, GarageState } from '../types';
export interface GarageContextValue { garage:GarageState; settings:AppSettings; setSettings:(next:AppSettings)=>void; storageError:string|null }
export const GarageContext = createContext<GarageContextValue|null>(null);
export function GarageProvider({children}:{children:ReactNode}) {
  const garage=useLocalStorage(STORAGE_KEYS.garage,EMPTY_GARAGE,isGarageState);
  const settings=useLocalStorage(STORAGE_KEYS.settings,DEFAULT_SETTINGS,isAppSettings);
  return <GarageContext.Provider value={{garage:garage.value,settings:settings.value,setSettings:settings.setValue,storageError:garage.error||settings.error}}>{children}</GarageContext.Provider>;
}

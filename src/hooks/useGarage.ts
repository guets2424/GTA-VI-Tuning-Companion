import {useContext} from 'react';
import {GarageContext} from '../context/GarageContext';
export function useGarage() {
  const value=useContext(GarageContext);
  if (!value) throw new Error('GarageProvider manquant');
  return value;
}

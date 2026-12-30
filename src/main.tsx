import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {GarageProvider} from './context/GarageContext';
import App from './App';
import './index.css';
createRoot(document.getElementById('root')!).render(<StrictMode><GarageProvider><App/></GarageProvider></StrictMode>);

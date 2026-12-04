import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { advanceBeaconSplash } from './lib/beaconSplash';
import './index.css';

advanceBeaconSplash('bundle', 34);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { Capacitor } from '@capacitor/core';
import { App } from './App.tsx';
import './styles.css';
import './components/TrainingComposition.css';
import { initializeAppearance } from './lib/appearance.ts';
import './components/AppearanceSettings.css';
import './components/AtlasVisual.css';
import './components/TrainingBench.css';
import './components/TrainingIdentity.css';
initializeAppearance();
ReactDOM.render(<App />, document.getElementById('root'));
if ('serviceWorker' in navigator) {
    if (Capacitor.isNativePlatform()) {
        // Upgrades may still have the Web worker registered over packaged assets.
        void navigator.serviceWorker.getRegistration().then(registration => registration?.unregister()).catch(() => {});
    } else {
        window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
    }
}

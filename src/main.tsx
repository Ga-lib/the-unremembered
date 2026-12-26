import '@fontsource/averia-serif-libre/latin-400.css';
import '@fontsource/averia-serif-libre/latin-400-italic.css';
import '@fontsource/averia-serif-libre/latin-700.css';
import '@fontsource/waiting-for-the-sunrise/latin-400.css';
import '@fontsource/vt323/latin-400.css';
import './styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import { prepareOffline } from './ui/offline';

void prepareOffline();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/atkinson-hyperlegible-next';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/jetbrains-mono/600.css';
import './index.css';
import App from './app/App';

const root = document.getElementById('root');
if (!root) throw new Error('index.html sem o elemento #root');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

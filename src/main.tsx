import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './app/App';

const root = document.getElementById('root');
if (!root) throw new Error('index.html sem o elemento #root');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

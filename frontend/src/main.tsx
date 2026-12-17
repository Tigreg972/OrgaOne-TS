import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './style.css';

const root: HTMLElement | null = document.getElementById('root');
if (root === null) throw new Error('Élément root introuvable');
createRoot(root).render(<StrictMode><App /></StrictMode>);

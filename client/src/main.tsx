import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// @ts-ignore
import App from './App.tsx';
import './main.css';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);

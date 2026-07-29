import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const rootElement = document.getElementById('root');

if (rootElement) {
  try {
    createRoot(rootElement).render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  } catch (err) {
    console.error('Error rendering React app:', err);
    rootElement.innerHTML = `<div style="color:white;background:#0f172a;padding:20px;text-align:center;font-family:sans-serif;">
      <h2>ControlDriver</h2>
      <p>Ocorreu um erro ao carregar no dispositivo. Por favor, recarregue a página.</p>
    </div>`;
  }
}

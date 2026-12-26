import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register(`${import.meta.env.BASE_URL}service-worker.js`, {
      scope: import.meta.env.BASE_URL,
    })
    .then((registration) => registration.update())
    .catch(() => {
      // Service-worker registration is optional; the app remains usable without it.
    });
}

createRoot(document.getElementById('root')!).render(<App />);

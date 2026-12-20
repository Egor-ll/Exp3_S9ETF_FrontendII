import { createRoot } from 'react-dom/client';
import { worker } from './mocks/browser';
import { getBasePath } from './appBase';
import App from './App.jsx';
import './library.css';
async function start(){await worker.start({serviceWorker:{url:`${getBasePath()}mockServiceWorker.js`},onUnhandledRequest:'bypass'});createRoot(document.getElementById('root')).render(<App/>)}
start();

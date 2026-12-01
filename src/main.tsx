import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(<App/>);
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load',()=>{
    const base = new URL(import.meta.env.BASE_URL,document.baseURI);
    navigator.serviceWorker.register(new URL('sw.js',base)).catch(()=>{});
  });
}

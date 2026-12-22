import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/global.css';
import App from './App';

// Activate preloaded Google Fonts stylesheet without inline HTML handlers or render-blocking
const googleFontsLink = document.getElementById('ttt-google-fonts');
if (googleFontsLink && googleFontsLink.rel !== 'stylesheet') {
  googleFontsLink.rel = 'stylesheet';
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

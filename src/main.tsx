import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-400-italic.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/plus-jakarta-sans/latin-300.css';
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './templates/editorial/fonts';
import './templates/bold/fonts';
import './templates/clean/fonts';
import './templates/maison/fonts';
import './templates/hearth/fonts';
import './templates/kindred/fonts';
import './styles/index.css';
import './styles/print.css';
import './templates/bold/theme.css';
import './templates/clean/theme.css';
import './templates/palettes.css';
import './templates/maison/theme.css';
import './templates/hearth/theme.css';
import './templates/kindred/theme.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '@wise/components-theming';
import '@transferwise/icons/lib/styles/main.min.css';
import './styles/utilities.css';
import './styles/index.css';
import './styles/fonts.css';
import App from './app/App';

createRoot(document.getElementById('root')!).render(
  <ThemeProvider theme="personal" screenMode="light">
    <App />
  </ThemeProvider>,
);

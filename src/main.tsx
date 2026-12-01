import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import PasswordGate from './components/PasswordGate';
import { OnboardingProvider } from './context/OnboardingContext';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PasswordGate>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <OnboardingProvider>
          <App />
        </OnboardingProvider>
      </BrowserRouter>
    </PasswordGate>
  </StrictMode>,
);

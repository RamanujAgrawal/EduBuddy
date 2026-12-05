import React from 'react';
import ReactDOM from 'react-dom/client';
import { ClerkProvider } from '@clerk/react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { clerkBaseAppearance } from './lib/clerkConfig';
import App from './App';
import './index.css';

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || '';
const clerkEnabled = Boolean(
  publishableKey && !publishableKey.includes('your_clerk_publishable_key')
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <ToastProvider>
        {clerkEnabled ? (
          <ClerkProvider
            publishableKey={publishableKey}
            afterSignOutUrl="/"
            appearance={clerkBaseAppearance}
          >
            <App clerkEnabled={true} />
          </ClerkProvider>
        ) : (
          <App clerkEnabled={false} />
        )}
      </ToastProvider>
    </ThemeProvider>
  </React.StrictMode>
);

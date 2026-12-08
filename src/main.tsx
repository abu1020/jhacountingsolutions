import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import App from './App.tsx';
import './index.css';
import { initGA } from './lib/analytics.ts';
import { AuthProvider } from './context/AuthContext.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { clearChunkReloadGuard, recoverFromChunkError } from './lib/resilience.ts';

// Silently handle environment-level HMR WebSocket disconnects in sandboxed preview iframe
window.addEventListener('unhandledrejection', (event) => {
  const msg = event?.reason?.message || String(event?.reason || '');
  if (msg.includes('WebSocket') || msg.includes('ws') || msg.includes('failed to connect to websocket')) {
    event.preventDefault();
  }
});

// Automatically reload once when Vite fails to preload an outdated/deleted module
window.addEventListener('vite:preloadError', (event) => {
  const preloadError = event as Event & { payload?: unknown; detail?: unknown };
  const payload = preloadError.payload ?? preloadError.detail ?? event;
  if (recoverFromChunkError(payload)) {
    event.preventDefault();
  }
});

window.setTimeout(clearChunkReloadGuard, 10_000);

// Initialize Google Analytics 4
initGA();

createRoot(document.getElementById('root')!).render(
  // reducedMotion="user": every framer-motion transform animation in the
  // app automatically respects the OS-level reduced-motion preference.
  <ErrorBoundary>
  <MotionConfig reducedMotion="user">
    <AuthProvider>
      <App />
    </AuthProvider>
  </MotionConfig>
  </ErrorBoundary>
);

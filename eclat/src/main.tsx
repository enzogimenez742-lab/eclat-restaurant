import { StrictMode, Component, type ReactNode, type ErrorInfo } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import { setRestaurantSchema } from '@/lib/seo';
import { DEMO_SETTINGS } from '@/data/seed';

/** Límite de errores global: evita una pantalla en blanco ante fallos inesperados. */
class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ÉCLAT] Error no controlado:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
        <p className="font-serif text-5xl">Algo no salió como esperábamos</p>
        <p className="max-w-md text-carbon-600 dark:text-ivory-300">
          Recargá la página para continuar. Si el problema persiste, revisá la consola del navegador.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full bg-carbon-900 px-6 py-3 text-sm text-ivory-100 dark:bg-gold-500 dark:text-carbon-950"
        >
          Recargar
        </button>
      </div>
    );
  }
}

setRestaurantSchema({
  name: DEMO_SETTINGS.name,
  address: DEMO_SETTINGS.address,
  telephone: DEMO_SETTINGS.phone,
  url: window.location.origin,
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);

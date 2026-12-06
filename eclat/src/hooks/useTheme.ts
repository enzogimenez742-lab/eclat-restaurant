import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';

/** Aplica la clase `dark` al <html> según la preferencia guardada. */
export function useThemeSync(): void {
  const theme = useAppStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
  }, [theme]);
}

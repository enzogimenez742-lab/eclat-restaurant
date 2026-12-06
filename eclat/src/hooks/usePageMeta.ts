import { useEffect } from 'react';
import { setPageMeta } from '@/lib/seo';

/** Título y descripción por página. Se restauran al desmontar. */
export function usePageMeta(title: string | null, description?: string): void {
  useEffect(() => {
    setPageMeta(title, description);
  }, [title, description]);
}

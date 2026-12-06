import { type ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { clsx } from '@/lib/cn';
import type { Toast } from '@/types';

const toastIcon = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
} as const;

const toastTone = {
  success: 'text-emerald-700 dark:text-emerald-300',
  error: 'text-red-700 dark:text-red-300',
  info: 'text-gold-600 dark:text-gold-300',
} as const;

function ToastItem({ toast }: { toast: Toast }) {
  const dismiss = useAppStore((s) => s.dismissToast);
  const Icon = toastIcon[toast.variant];
  return (
    <div
      role={toast.variant === 'error' ? 'alert' : 'status'}
      className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-carbon-900/10 bg-ivory-50/95 p-4 shadow-depth backdrop-blur animate-slide-in dark:border-ivory-100/10 dark:bg-carbon-800/95"
    >
      <Icon className={clsx('mt-0.5 h-5 w-5 shrink-0', toastTone[toast.variant])} aria-hidden />
      <div className="flex-1">
        <p className="text-sm font-medium">{toast.title}</p>
        {toast.message && <p className="mt-0.5 text-xs text-carbon-600 dark:text-ivory-300/80">{toast.message}</p>}
      </div>
      <button
        type="button"
        onClick={() => dismiss(toast.id)}
        aria-label="Cerrar notificación"
        className="rounded-full p-1 text-carbon-400 hover:text-carbon-900 dark:hover:text-ivory-100"
      >
        <X className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}

/** Contenedor global de notificaciones (sistema de toasts). */
export function ToastViewport() {
  const toasts = useAppStore((s) => s.toasts);
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-24 right-4 z-[80] flex flex-col items-end gap-3 sm:bottom-8 sm:right-8"
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-carbon-900/15 px-6 py-14 text-center dark:border-ivory-100/15">
      {icon && <div className="text-gold-600 dark:text-gold-400">{icon}</div>}
      <p className="font-serif text-2xl">{title}</p>
      {description && <p className="max-w-md text-sm text-carbon-600 dark:text-ivory-300/80">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-3xl border border-red-700/20 bg-red-700/5 px-6 py-10 text-center dark:border-red-400/20 dark:bg-red-400/5">
      <AlertCircle className="h-7 w-7 text-red-700 dark:text-red-300" aria-hidden />
      <p className="text-sm text-red-800 dark:text-red-200">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="text-sm font-medium underline underline-offset-4">
          Reintentar
        </button>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={clsx(
        'rounded-2xl bg-[linear-gradient(90deg,transparent,rgba(201,169,97,0.18),transparent)] bg-carbon-900/5 bg-[length:400px_100%] animate-shimmer dark:bg-ivory-100/5',
        className,
      )}
    />
  );
}

export function Spinner({ label = 'Cargando' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-3 text-sm text-carbon-600 dark:text-ivory-300">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-gold-500 border-t-transparent" aria-hidden />
      {label}
    </div>
  );
}

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import { clsx } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    'bg-carbon-900 text-ivory-100 hover:bg-carbon-800 hover:shadow-depth dark:bg-gold-500 dark:text-carbon-950 dark:hover:bg-gold-400',
  secondary:
    'border border-carbon-900/25 text-carbon-900 hover:border-carbon-900 hover:bg-carbon-900/5 dark:border-ivory-100/25 dark:text-ivory-100 dark:hover:border-gold-400 dark:hover:text-gold-300',
  ghost:
    'text-carbon-700 hover:text-carbon-900 hover:bg-carbon-900/5 dark:text-ivory-200 dark:hover:text-gold-300 dark:hover:bg-ivory-100/5',
  danger:
    'border border-red-700/40 text-red-700 hover:bg-red-700/5 dark:border-red-400/40 dark:text-red-300 dark:hover:bg-red-400/10',
};

const sizes: Record<Size, string> = {
  sm: 'min-h-[44px] px-4 py-2 text-sm tracking-wide md:min-h-0 md:px-3 md:py-1.5 md:text-xs',
  md: 'min-h-[44px] px-5 py-2.5 text-sm tracking-wide md:min-h-0',
  lg: 'px-8 py-3.5 text-sm tracking-[0.12em] uppercase',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, disabled, className, children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 ease-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2',
        'focus-visible:ring-offset-ivory-100 dark:focus-visible:ring-offset-carbon-950',
        'disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]',
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
});

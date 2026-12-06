import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from '@/lib/cn';

interface FieldWrapperProps {
  label: string;
  error?: string;
  hint?: string;
  htmlFor: string;
  children: ReactNode;
}

export function FieldWrapper({ label, error, hint, htmlFor, children }: FieldWrapperProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-medium uppercase tracking-[0.14em] text-carbon-600 dark:text-ivory-300">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="text-xs text-red-700 dark:text-red-300">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-xs text-carbon-500 dark:text-ivory-300/60">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const inputBase =
  'w-full rounded-xl border bg-white/70 px-4 py-3 text-sm text-carbon-900 placeholder:text-carbon-400 transition ' +
  'focus:outline-none focus:ring-2 focus:ring-gold-500/60 focus:border-gold-500 ' +
  'dark:bg-carbon-800/60 dark:text-ivory-100 dark:placeholder:text-ivory-300/40';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, hint, id, className, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldWrapper label={label} error={error} hint={hint} htmlFor={inputId}>
      <input
        ref={ref}
        id={inputId}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        className={clsx(inputBase, error ? 'border-red-600/60' : 'border-carbon-900/15 dark:border-ivory-100/15', className)}
        {...rest}
      />
    </FieldWrapper>
  );
});

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(function TextAreaField(
  { label, error, hint, id, className, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldWrapper label={label} error={error} hint={hint} htmlFor={inputId}>
      <textarea
        ref={ref}
        id={inputId}
        rows={3}
        aria-invalid={!!error}
        className={clsx(inputBase, 'resize-y', error ? 'border-red-600/60' : 'border-carbon-900/15 dark:border-ivory-100/15', className)}
        {...rest}
      />
    </FieldWrapper>
  );
});

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label: string;
  error?: string;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
}

export function SelectField({ label, error, options, id, className, ...rest }: SelectFieldProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <FieldWrapper label={label} error={error} htmlFor={selectId}>
      <select
        id={selectId}
        aria-invalid={!!error}
        className={clsx(inputBase, 'appearance-none', error ? 'border-red-600/60' : 'border-carbon-900/15 dark:border-ivory-100/15', className)}
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldWrapper>
  );
}

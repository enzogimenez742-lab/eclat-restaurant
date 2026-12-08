import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CalendarCheck, Menu, Moon, Sun, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { clsx } from '@/lib/cn';

const links = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/menu', label: 'Menú' },
  { to: '/reservas', label: 'Reservas' },
  { to: '/admin', label: 'Administración' },
];

const iconBtn = 'grid h-11 w-11 place-items-center rounded-full transition hover:bg-carbon-900/5 dark:hover:bg-ivory-100/10';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const location = useLocation();
  const menuBtn = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  // Menú móvil: bloquea el scroll del fondo, atrapa el foco, Escape cierra y se cierra al pasar a escritorio.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawer.current?.querySelector<HTMLElement>('a[href],button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuBtn.current?.focus();
      }
      if (e.key !== 'Tab') return;
      const items = Array.from(drawer.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled])') ?? []);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const mq = window.matchMedia('(min-width: 768px)');
    const onMq = () => mq.matches && setOpen(false);
    document.addEventListener('keydown', onKey);
    mq.addEventListener('change', onMq);
    return () => {
      document.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onMq);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const themeLabel = theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro';

  return (
    <>
      <header
        style={{ paddingTop: `calc(env(safe-area-inset-top, 0px) + ${scrolled ? '0.5rem' : '1rem'})` }}
        className={clsx(
          'fixed inset-x-0 top-0 z-50 transition-all duration-500',
          scrolled
            ? 'border-b border-carbon-900/10 bg-ivory-100/90 pb-2 backdrop-blur-md dark:border-ivory-100/10 dark:bg-carbon-950/90'
            : 'bg-transparent pb-4',
        )}
      >
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6" aria-label="Principal">
          <Link to="/" className="font-serif text-2xl tracking-[0.3em] text-carbon-900 sm:text-3xl dark:text-ivory-100" aria-label="ÉCLAT, inicio">
            ÉCLAT
          </Link>

          <ul className="hidden items-center gap-8 md:flex">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    clsx(
                      'relative text-xs uppercase tracking-[0.2em] transition after:absolute after:-bottom-1 after:left-0 after:h-px after:bg-gold-500 after:transition-all',
                      isActive ? 'text-gold-600 after:w-full dark:text-gold-300' : 'text-carbon-700 after:w-0 hover:after:w-full dark:text-ivory-200',
                    )
                  }
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1">
            <button type="button" onClick={toggleTheme} aria-label={themeLabel} className={clsx(iconBtn, 'text-carbon-800 dark:text-ivory-100')}>
              {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
            </button>
            <Link
              to="/reservas"
              className="ml-1 hidden rounded-full border border-carbon-900/30 px-5 py-2.5 text-xs uppercase tracking-[0.18em] transition hover:bg-carbon-900 hover:text-ivory-100 md:inline-block dark:border-gold-400/50 dark:text-gold-300 dark:hover:bg-gold-500 dark:hover:text-carbon-950"
            >
              Reservar
            </Link>
            <button
              ref={menuBtn}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              className={clsx(iconBtn, 'text-carbon-900 md:hidden dark:text-ivory-100')}
            >
              {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </nav>
      </header>

      {/* Menú lateral móvil */}
      <div
        className={clsx('fixed inset-0 z-[60] bg-carbon-950/60 backdrop-blur-[2px] transition-opacity duration-300 md:hidden', open ? 'opacity-100' : 'pointer-events-none opacity-0')}
        onClick={() => setOpen(false)}
        aria-hidden
      />
      <div
        id="mobile-nav"
        ref={drawer}
        role="dialog"
        aria-modal="true"
        aria-label="Menú de navegación"
        aria-hidden={!open}
        style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
        className={clsx(
          'fixed inset-y-0 right-0 z-[70] flex w-[88%] max-w-sm flex-col bg-ivory-100 text-carbon-900 shadow-depth transition-all duration-300 md:hidden dark:bg-carbon-950 dark:text-ivory-100',
          open ? 'visible translate-x-0' : 'invisible translate-x-full',
        )}
      >
        <div className="flex items-center justify-between border-b border-carbon-900/10 px-6 py-3 dark:border-ivory-100/10">
          <span className="font-serif text-2xl tracking-[0.3em]">ÉCLAT</span>
          <button type="button" aria-label="Cerrar menú" onClick={() => { setOpen(false); menuBtn.current?.focus(); }} className={iconBtn}>
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <nav aria-label="Móvil" className="flex-1 overflow-y-auto px-6 py-6">
          <ul className="flex flex-col">
            {links.map((l) => (
              <li key={l.to} className="border-b border-carbon-900/10 dark:border-ivory-100/10">
                <NavLink
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) => clsx('flex min-h-[60px] items-center font-serif text-3xl transition', isActive ? 'text-gold-600 dark:text-gold-300' : 'active:text-gold-500')}
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-3 border-t border-carbon-900/10 p-6 dark:border-ivory-100/10">
          <Link to="/reservas" className="flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-gold-500 text-sm font-medium uppercase tracking-[0.15em] text-carbon-950 active:bg-gold-400">
            <CalendarCheck className="h-4 w-4" aria-hidden /> Reservar mesa
          </Link>
          <button type="button" onClick={toggleTheme} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-carbon-900/20 text-sm dark:border-ivory-100/20">
            {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
            {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
          </button>
        </div>
      </div>
    </>
  );
}

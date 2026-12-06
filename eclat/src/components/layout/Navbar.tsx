import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { clsx } from '@/lib/cn';

const links = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/menu', label: 'Menú' },
  { to: '/reservas', label: 'Reservas' },
  { to: '/admin', label: 'Administración' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header
      className={clsx(
        'fixed inset-x-0 top-0 z-50 transition-all duration-500',
        scrolled
          ? 'border-b border-carbon-900/10 bg-ivory-100/85 py-3 backdrop-blur-md dark:border-ivory-100/10 dark:bg-carbon-950/85'
          : 'bg-transparent py-6',
      )}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6" aria-label="Principal">
        <Link to="/" className="font-serif text-3xl tracking-[0.3em] text-carbon-900 dark:text-ivory-100" aria-label="ÉCLAT, inicio">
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
            className="rounded-full p-2.5 text-carbon-800 transition hover:bg-carbon-900/5 dark:text-ivory-100 dark:hover:bg-ivory-100/10"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
          </button>
          <Link
            to="/reservas"
            className="hidden rounded-full border border-carbon-900/30 px-5 py-2 text-xs uppercase tracking-[0.18em] transition hover:bg-carbon-900 hover:text-ivory-100 md:inline-block dark:border-gold-400/50 dark:text-gold-300 dark:hover:bg-gold-500 dark:hover:text-carbon-950"
          >
            Reservar
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            className="rounded-full p-2.5 md:hidden"
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-nav"
        className={clsx(
          'overflow-hidden bg-ivory-100 transition-all duration-500 dark:bg-carbon-950 md:hidden',
          open ? 'max-h-96 border-t border-carbon-900/10 dark:border-ivory-100/10' : 'max-h-0',
        )}
      >
        <ul className="flex flex-col gap-1 px-6 py-6">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.end} className="block py-3 font-serif text-2xl">
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

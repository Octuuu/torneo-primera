'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Barlow_Semi_Condensed } from 'next/font/google';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const barlow = Barlow_Semi_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
});

const links = [
  { href: '/', label: 'Inicio' },
  { href: '/clasificacion', label: 'Clasificación' },
  { href: '/estadisticas', label: 'Estadísticas' },
  { href: '/equipos', label: 'Equipos' },
  { href: '/partidos', label: 'Partidos' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // También marca la sección en subpáginas, p. ej. /equipos/12
  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  // Cierra el menú al cambiar de página
  useEffect(() => setOpen(false), [pathname]);

  // Cierra el menú con la tecla Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <nav className={`${barlow.className} sticky top-0 z-50 bg-[#10233F] text-white`}>
      <div className="relative z-10 mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-3 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7A1A]"
        >
          {/* Escudo del torneo */}
          <span
            className="flex h-10 w-9 shrink-0 items-center justify-center bg-[#FF7A1A] pb-1 text-base font-bold text-[#10233F]"
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 72%, 50% 100%, 0 72%)' }}
          >
            LB
          </span>
          <span className="truncate text-lg font-bold leading-none">
            Torneo de Primera FIB
          </span>
        </Link>

        {/* Escritorio */}
        <ul className="hidden h-full items-stretch md:flex">
          {links.map((l) => (
            <li key={l.href} className="flex">
              <Link
                href={l.href}
                aria-current={isActive(l.href) ? 'page' : undefined}
                className={`relative flex items-center px-3.5 text-base transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#FF7A1A] ${isActive(l.href)
                  ? 'font-bold text-white'
                  : 'font-medium text-slate-300 hover:text-white'
                  }`}
              >
                {l.label}
                {isActive(l.href) && (
                  <span className="absolute inset-x-3.5 bottom-0 h-1 rounded-t-full bg-[#FF7A1A]" />
                )}
              </Link>
            </li>
          ))}
        </ul>

        {/* Botón móvil */}
        <button
          type="button"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 focus-visible:outline-2 focus-visible:outline-[#FF7A1A] md:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          aria-controls="menu-movil"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Fondo oscurecido: al tocarlo se cierra el menú */}
      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-x-0 bottom-0 top-16 bg-slate-950/50 transition-opacity md:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
      />

      {/* Menú flotante: es absoluto, así que no empuja el contenido */}
      <ul
        id="menu-movil"
        className={`absolute right-3 top-full mt-2 max-h-[calc(100dvh-5rem)] w-64 max-w-[calc(100vw-1.5rem)] origin-top-right overflow-y-auto rounded-2xl bg-white p-2 shadow-2xl transition-all duration-200 motion-reduce:transition-none md:hidden ${open ? 'visible scale-100 opacity-100' : 'invisible scale-95 opacity-0'
          }`}
      >
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(l.href) ? 'page' : undefined}
              className={`block rounded-lg px-4 py-3 text-lg focus-visible:outline-2 focus-visible:outline-[#FF7A1A] ${isActive(l.href)
                ? 'bg-[#10233F] font-bold text-white'
                : 'font-medium text-[#10233F] active:bg-slate-100'
                }`}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
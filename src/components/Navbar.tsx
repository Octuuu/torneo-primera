'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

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

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 h-14">
        {/* Logo / Nombre del torneo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded bg-orange-600 font-black text-white text-xs tracking-tighter">
            LB
          </span>
          <span className="font-bold text-sm tracking-tight text-zinc-900 uppercase">
            Torneo de Primera FIBBBBB
          </span>
        </Link>

        {/* Enlaces de escritorio */}
        <ul className="hidden md:flex items-center h-full space-x-1">
          {links.map((l) => {
            const isActive = pathname === l.href;
            return (
              <li key={l.href} className="h-full flex items-center">
                <Link
                  href={l.href}
                  className={`inline-flex items-center h-full px-3.5 text-xs font-semibold tracking-wide uppercase transition-colors border-b-2 ${isActive
                    ? 'border-orange-600 text-orange-600'
                    : 'border-transparent text-zinc-600 hover:text-zinc-900'
                    }`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Botón menú móvil */}
        <button
          type="button"
          className="md:hidden p-1.5 text-zinc-600 hover:text-zinc-900 rounded"
          onClick={() => setOpen(!open)}
          aria-label="Abrir menú"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Menú móvil desplegable */}
      {open && (
        <div className="md:hidden border-t border-zinc-200 bg-white px-4 py-3 space-y-1">
          {links.map((l) => {
            const isActive = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`block rounded px-3 py-2 text-xs font-semibold uppercase tracking-wider ${isActive
                  ? 'bg-zinc-100 text-orange-600'
                  : 'text-zinc-700 hover:bg-zinc-50'
                  }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
}

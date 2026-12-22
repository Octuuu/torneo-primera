'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { EstadisticaJugador, Equipo } from '@/lib/types';
import { Barlow_Semi_Condensed } from 'next/font/google';

const barlow = Barlow_Semi_Condensed({ subsets: ['latin'], weight: ['500', '700'] });

const CATEGORIAS = [
  { value: 'ppg', label: 'Puntos' },
  { value: 'rpg', label: 'Rebotes' },
  { value: 'apg', label: 'Asistencias' },
  { value: 'triples_anotados', label: 'Triples' },
] as const;

export default function EstadisticasPage() {
  const [stats, setStats] = useState<EstadisticaJugador[]>([]);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [categoria, setCategoria] = useState<(typeof CATEGORIAS)[number]['value']>('ppg');
  const [equipoFiltro, setEquipoFiltro] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    Promise.all([
      supabase.from('vista_estadisticas_jugadores').select('*'),
      supabase.from('equipos').select('*').eq('activo', true).order('nombre'),
    ]).then(([s, e]) => {
      setStats((s.data ?? []) as EstadisticaJugador[]);
      setEquipos((e.data ?? []) as Equipo[]);
      setLoading(false);
    });
  }, []);

  const filtered = stats
    .filter((s) => !equipoFiltro || s.equipo_id === equipoFiltro)
    .sort((a, b) => Number(b[categoria]) - Number(a[categoria]));

  return (
    <div className={`${barlow.className} text-[#10233F]`}>
      <h1 className="mb-4 border-b-4 border-[#10233F] pb-2 text-4xl font-bold">Estadísticas</h1>

      <div className="mb-3 grid grid-cols-2 gap-1 sm:flex">
        {CATEGORIAS.map((c) => (
          <button
            key={c.value}
            onClick={() => setCategoria(c.value)}
            aria-pressed={categoria === c.value}
            className={`px-4 py-2.5 text-lg font-bold ${categoria === c.value ? 'bg-[#10233F] text-white' : 'bg-slate-100'}`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <select
        aria-label="Filtrar por equipo"
        value={equipoFiltro}
        onChange={(e) => setEquipoFiltro(e.target.value)}
        className="mb-4 w-full border-2 border-slate-300 bg-white px-3 py-2 text-base sm:w-72"
      >
        <option value="">Todos los equipos</option>
        {equipos.map((eq) => (
          <option key={eq.id} value={eq.id}>{eq.nombre}</option>
        ))}
      </select>

      {loading ? (
        <p className="text-lg text-slate-500">Cargando estadísticas…</p>
      ) : filtered.length === 0 ? (
        <p className="text-lg text-slate-500">No hay estadísticas para este equipo.</p>
      ) : (
        <ol className="divide-y divide-slate-200 bg-white">
          {filtered.map((s, i) => (
            <li key={s.jugador_id} className="flex items-center gap-3 py-3 pr-3">
              <span className={`w-10 shrink-0 py-2 text-center text-lg font-bold ${i === 0 ? 'bg-[#FF7A1A]' : ''}`}>{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-lg font-bold">{s.nombre} {s.apellido}</p>
                <p className="text-sm text-slate-500">{s.equipo_corto}, dorsal {s.dorsal}, {s.partidos_jugados} PJ</p>
              </div>
              <span className="text-3xl font-bold tabular-nums">
                {categoria === 'triples_anotados' ? s.triples_anotados : Number(s[categoria]).toFixed(1)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
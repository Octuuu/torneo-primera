'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { EstadisticaJugador, Equipo } from '@/lib/types';

type Categoria = 'ppg' | 'rpg' | 'apg' | 'triples_anotados';

const CATEGORIAS: { value: Categoria; label: string }[] = [
  { value: 'ppg', label: 'Puntos (PPG)' },
  { value: 'rpg', label: 'Rebotes (RPG)' },
  { value: 'apg', label: 'Asistencias (APG)' },
  { value: 'triples_anotados', label: 'Triples' },
];

export default function EstadisticasPage() {
  const [stats, setStats] = useState<EstadisticaJugador[]>([]);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [categoria, setCategoria] = useState<Categoria>('ppg');
  const [equipoFiltro, setEquipoFiltro] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    async function fetchData() {
      setLoading(true);
      const [statsRes, equiposRes] = await Promise.all([
        supabase.from('vista_estadisticas_jugadores').select('*'),
        supabase.from('equipos').select('*').eq('activo', true).order('nombre'),
      ]);
      setStats((statsRes.data ?? []) as EstadisticaJugador[]);
      setEquipos((equiposRes.data ?? []) as Equipo[]);
      setLoading(false);
    }

    fetchData();
  }, []);

  const filtered = stats
    .filter((s) => (!equipoFiltro ? true : s.equipo_id === equipoFiltro))
    .sort((a, b) => (b[categoria] as number) - (a[categoria] as number));

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold">Estadísticas de Jugadores</h1>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-3">
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value as Categoria)}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
        >
          {CATEGORIAS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          value={equipoFiltro}
          onChange={(e) => setEquipoFiltro(e.target.value)}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
        >
          <option value="">Todos los equipos</option>
          {equipos.map((eq) => (
            <option key={eq.id} value={eq.id}>
              {eq.nombre}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Cargando estadísticas…</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold uppercase text-gray-500">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Jugador</th>
                <th className="px-4 py-3">Equipo</th>
                <th className="px-4 py-3 text-center">PJ</th>
                <th className="px-4 py-3 text-center">PPG</th>
                <th className="px-4 py-3 text-center">RPG</th>
                <th className="px-4 py-3 text-center">APG</th>
                <th className="px-4 py-3 text-center">3PT</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr key={s.jugador_id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-bold text-orange-600">{i + 1}</td>
                  <td className="px-4 py-3 font-medium">
                    {s.nombre} {s.apellido}
                    <span className="ml-1 text-xs text-gray-400">#{s.dorsal}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{s.equipo_corto}</td>
                  <td className="px-4 py-3 text-center">{s.partidos_jugados}</td>
                  <td className={`px-4 py-3 text-center ${categoria === 'ppg' ? 'font-bold text-orange-600' : ''}`}>
                    {s.ppg.toFixed(1)}
                  </td>
                  <td className={`px-4 py-3 text-center ${categoria === 'rpg' ? 'font-bold text-orange-600' : ''}`}>
                    {s.rpg.toFixed(1)}
                  </td>
                  <td className={`px-4 py-3 text-center ${categoria === 'apg' ? 'font-bold text-orange-600' : ''}`}>
                    {s.apg.toFixed(1)}
                  </td>
                  <td
                    className={`px-4 py-3 text-center ${categoria === 'triples_anotados' ? 'font-bold text-orange-600' : ''}`}
                  >
                    {s.triples_anotados}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!loading && filtered.length === 0 && (
        <p className="mt-6 text-center text-sm text-gray-400">No se encontraron estadísticas.</p>
      )}
    </div>
  );
}

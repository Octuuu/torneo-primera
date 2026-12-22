'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { PartidoConEquipos } from '@/lib/types';
import { formatFecha, estadoColor, estadoLabel } from '@/lib/utils';
import Link from 'next/link';

type EstadoFiltro = '' | 'en_vivo' | 'programado' | 'finalizado';

export default function PartidosPage() {
  const [partidos, setPartidos] = useState<PartidoConEquipos[]>([]);
  const [filtro, setFiltro] = useState<EstadoFiltro>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    async function fetchPartidos() {
      setLoading(true);
      let query = supabase
        .from('partidos')
        .select('*, equipo_local:equipos!equipo_local_id(*), equipo_visitante:equipos!equipo_visitante_id(*)')
        .order('fecha_hora', { ascending: false });

      if (filtro) {
        query = query.eq('estado', filtro);
      }

      const { data } = await query;
      setPartidos((data ?? []) as PartidoConEquipos[]);
      setLoading(false);
    }

    fetchPartidos();
  }, [filtro]);

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold">Partidos</h1>

      {/* Filter */}
      <div className="mb-4 flex flex-wrap gap-2">
        {[
          { v: '' as EstadoFiltro, l: 'Todos' },
          { v: 'en_vivo' as EstadoFiltro, l: 'En vivo' },
          { v: 'programado' as EstadoFiltro, l: 'Programados' },
          { v: 'finalizado' as EstadoFiltro, l: 'Finalizados' },
        ].map((f) => (
          <button
            key={f.v}
            onClick={() => setFiltro(f.v)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              filtro === f.v ? 'bg-orange-600 text-white' : 'border border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {f.l}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Cargando partidos…</p>
      ) : partidos.length === 0 ? (
        <p className="text-sm text-gray-400">No se encontraron partidos.</p>
      ) : (
        <div className="space-y-3">
          {partidos.map((p) => (
            <Link
              key={p.id}
              href={`/partidos/${p.id}`}
              className="block rounded-lg border border-gray-200 bg-white p-4 hover:border-orange-300 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Jornada {p.jornada}</span>
                <span>{formatFecha(p.fecha_hora)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <div className="flex-1 text-right">
                  <span className="font-semibold">{p.equipo_local.nombre_corto}</span>
                </div>
                <div className="mx-4 text-center">
                  {p.estado === 'programado' ? (
                    <span className="text-sm text-gray-400">vs</span>
                  ) : (
                    <span className="text-lg font-bold">
                      {p.puntos_local} - {p.puntos_visitante}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <span className="font-semibold">{p.equipo_visitante.nombre_corto}</span>
                </div>
              </div>
              <div className="mt-2 text-center">
                <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${estadoColor(p.estado)}`}>
                  {estadoLabel(p.estado)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

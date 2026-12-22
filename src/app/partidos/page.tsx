'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { PartidoConEquipos } from '@/lib/types';
import { formatFecha, estadoLabel } from '@/lib/utils';
import { Barlow_Semi_Condensed } from 'next/font/google';
import Link from 'next/link';

const barlow = Barlow_Semi_Condensed({ subsets: ['latin'], weight: ['500', '700'] });

const FILTROS = [
  { v: '', l: 'Todos' },
  { v: 'en_vivo', l: 'En vivo' },
  { v: 'programado', l: 'Programados' },
  { v: 'finalizado', l: 'Finalizados' },
];

export default function PartidosPage() {
  const [partidos, setPartidos] = useState<PartidoConEquipos[]>([]);
  const [filtro, setFiltro] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let vigente = true; // evita que una respuesta vieja pise al filtro nuevo

    async function fetchPartidos() {
      setLoading(true);
      let query = supabase
        .from('partidos')
        .select('*, equipo_local:equipos!equipo_local_id(*), equipo_visitante:equipos!equipo_visitante_id(*)')
        .order('fecha_hora', { ascending: false });
      if (filtro) query = query.eq('estado', filtro);
      const { data } = await query;
      if (!vigente) return;
      setPartidos((data ?? []) as PartidoConEquipos[]);
      setLoading(false);
    }

    fetchPartidos();
    return () => { vigente = false; };
  }, [filtro]);

  return (
    <div className={`${barlow.className} text-[#10233F]`}>
      <h1 className="border-b-4 border-[#10233F] pb-2 text-4xl font-bold">Partidos</h1>

      <div className="mb-5 flex gap-5 overflow-x-auto border-b border-slate-200">
        {FILTROS.map((f) => (
          <button
            key={f.v}
            onClick={() => setFiltro(f.v)}
            aria-pressed={filtro === f.v}
            className={`shrink-0 border-b-4 py-3 text-lg ${filtro === f.v ? 'border-[#FF7A1A] font-bold' : 'border-transparent text-slate-500'}`}
          >
            {f.l}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-lg text-slate-500">Cargando partidos…</p>
      ) : partidos.length === 0 ? (
        <p className="text-lg text-slate-500">No hay partidos en esta categoría.</p>
      ) : (
        <div className="divide-y divide-slate-200 bg-white">
          {partidos.map((p) => (
            <Link key={p.id} href={`/partidos/${p.id}`} className="block px-3 py-4 hover:bg-slate-50">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Jornada {p.jornada}</span>
                <span>{formatFecha(p.fecha_hora)}</span>
              </div>
              <div className="my-2 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-xl font-bold">
                <span className="truncate text-right">{p.equipo_local.nombre_corto}</span>
                <span className="min-w-24 bg-[#10233F] px-3 py-1 text-center tabular-nums text-white">
                  {p.estado === 'programado' ? 'vs' : `${p.puntos_local} - ${p.puntos_visitante}`}
                </span>
                <span className="truncate">{p.equipo_visitante.nombre_corto}</span>
              </div>
              <p className={`text-center text-sm font-bold ${p.estado === 'en_vivo' ? 'text-red-600' : 'text-slate-400'}`}>
                {estadoLabel(p.estado)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
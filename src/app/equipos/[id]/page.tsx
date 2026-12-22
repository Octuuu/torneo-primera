import { createClient } from '@/lib/supabase/server';
import { Equipo, Jugador, EstadisticaJugador, Clasificacion } from '@/lib/types';
import { formatAltura } from '@/lib/utils';
import { ArrowLeft, MapPin, Users } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EquipoDetallePage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const [equipoRes, jugadoresRes, statsRes, clasificacionRes] = await Promise.all([
    supabase.from('equipos').select('*').eq('id', id).maybeSingle(),
    supabase.from('jugadores').select('*').eq('equipo_id', id).eq('activo', true).order('dorsal'),
    supabase.from('vista_estadisticas_jugadores').select('*').eq('equipo_id', id),
    supabase.from('vista_clasificacion').select('*').order('pts', { ascending: false }),
  ]);

  if (!equipoRes.data) return notFound();

  const equipo = equipoRes.data as Equipo;
  const jugadores = (jugadoresRes.data ?? []) as Jugador[];
  const stats = (statsRes.data ?? []) as EstadisticaJugador[];
  const clasificacion = (clasificacionRes.data ?? []) as Clasificacion[];

  const posIndex = clasificacion.findIndex((c) => c.equipo_id === id);
  const recordEquipo = posIndex >= 0 ? clasificacion[posIndex] : null;
  const posicionTabla = posIndex >= 0 ? posIndex + 1 : null;

  // Mapa rápido de estadísticas por jugador
  const statsMap = new Map(stats.map((s) => [s.jugador_id, s]));

  const iniciales = (equipo.nombre_corto || equipo.nombre || 'EQ')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/equipos"
          className="mb-4 inline-flex items-center gap-1 text-xs font-medium text-orange-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Volver a equipos
        </Link>

        {/* Encabezado del equipo */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-zinc-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-4 min-w-0">
            {equipo.escudo_url ? (
              <img
                src={equipo.escudo_url}
                alt={equipo.nombre}
                className="h-16 w-16 shrink-0 rounded-md object-contain"
              />
            ) : (
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md text-white font-bold text-xl"
                style={{ backgroundColor: equipo.color_primario || '#ea580c' }}
              >
                {iniciales}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-zinc-900">
                  {equipo.nombre}
                </h1>
                <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-600">
                  {equipo.nombre_corto}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-zinc-500">
                {equipo.ciudad && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {equipo.ciudad}
                  </span>
                )}
                {equipo.entrenador && (
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    Entrenador: {equipo.entrenador}
                  </span>
                )}
              </div>
            </div>
          </div>

          {posicionTabla !== null && recordEquipo && (
            <div className="rounded-md border border-zinc-200 bg-zinc-50 px-4 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Posición
              </p>
              <p className="text-xl font-bold text-orange-600">#{posicionTabla}</p>
              <p className="text-[11px] font-medium text-zinc-600">
                {recordEquipo.pts} pts
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Estadísticas del equipo */}
      {recordEquipo && (
        <section className="space-y-4">
          <h2 className="border-b border-zinc-200 pb-2 text-base font-bold text-zinc-900">
            Estadísticas del equipo
          </h2>

          <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
            {[
              { label: 'PJ', value: recordEquipo.pj },
              { label: 'PG', value: recordEquipo.pg },
              { label: 'PP', value: recordEquipo.pp },
              { label: 'PF', value: recordEquipo.pf },
              { label: 'PC', value: recordEquipo.pc },
              {
                label: 'DIF',
                value: recordEquipo.dif > 0 ? `+${recordEquipo.dif}` : recordEquipo.dif,
                className:
                  recordEquipo.dif > 0
                    ? 'text-emerald-700'
                    : recordEquipo.dif < 0
                    ? 'text-red-600'
                    : 'text-zinc-900',
              },
              { label: 'PTS', value: recordEquipo.pts, className: 'text-orange-600' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-3 text-center"
              >
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  {item.label}
                </p>
                <p
                  className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                    item.className ?? 'text-zinc-900'
                  }`}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Plantilla y estadísticas individuales */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2">
          <h2 className="text-base font-bold text-zinc-900">Plantilla y jugadores</h2>
          <span className="text-xs text-zinc-500">
            {jugadores.length} {jugadores.length === 1 ? 'jugador' : 'jugadores'}
          </span>
        </div>

        {jugadores.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-6 text-center text-sm text-zinc-500">
            No hay jugadores registrados en este equipo.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-left text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  <th className="px-3 py-3 text-center">#</th>
                  <th className="px-4 py-3">Jugador</th>
                  <th className="px-3 py-3">Pos</th>
                  <th className="px-3 py-3">Altura</th>
                  <th className="px-2.5 py-3 text-center">PJ</th>
                  <th className="px-2.5 py-3 text-center">PTS</th>
                  <th className="px-2.5 py-3 text-center">PPG</th>
                  <th className="px-2.5 py-3 text-center">RPG</th>
                  <th className="px-2.5 py-3 text-center">APG</th>
                  <th className="px-2.5 py-3 text-center">3PT</th>
                  <th className="px-2.5 py-3 text-center">ROB</th>
                  <th className="px-2.5 py-3 text-center">TAP</th>
                  <th className="px-2.5 py-3 text-center">FAL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {jugadores.map((j) => {
                  const s = statsMap.get(j.id);
                  return (
                    <tr key={j.id} className="hover:bg-zinc-50/70">
                      <td className="px-3 py-3 text-center font-mono font-bold text-orange-600">
                        {j.dorsal}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          {j.foto_url && (
                            <img
                              src={j.foto_url}
                              alt={`${j.nombre} ${j.apellido}`}
                              className="h-7 w-7 shrink-0 rounded-full object-cover border border-zinc-200"
                            />
                          )}
                          <span className="font-medium text-zinc-900 whitespace-nowrap">
                            {j.nombre} {j.apellido}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs text-zinc-600 whitespace-nowrap">
                        {j.posicion || '-'}
                      </td>
                      <td className="px-3 py-3 text-xs text-zinc-600 whitespace-nowrap">
                        {j.altura_cm ? formatAltura(j.altura_cm) : '-'}
                      </td>
                      <td className="px-2.5 py-3 text-center font-mono text-xs tabular-nums text-zinc-600">
                        {s ? Number(s.partidos_jugados ?? 0) : '-'}
                      </td>
                      <td className="px-2.5 py-3 text-center font-mono text-xs font-semibold tabular-nums text-zinc-900">
                        {s ? Number(s.puntos_totales ?? 0) : '-'}
                      </td>
                      <td className="px-2.5 py-3 text-center font-mono text-xs font-semibold tabular-nums text-orange-600">
                        {s ? Number(s.ppg ?? 0).toFixed(1) : '-'}
                      </td>
                      <td className="px-2.5 py-3 text-center font-mono text-xs tabular-nums text-zinc-700">
                        {s ? Number(s.rpg ?? 0).toFixed(1) : '-'}
                      </td>
                      <td className="px-2.5 py-3 text-center font-mono text-xs tabular-nums text-zinc-700">
                        {s ? Number(s.apg ?? 0).toFixed(1) : '-'}
                      </td>
                      <td className="px-2.5 py-3 text-center font-mono text-xs tabular-nums text-zinc-700">
                        {s ? Number(s.triples_anotados ?? 0) : '-'}
                      </td>
                      <td className="px-2.5 py-3 text-center font-mono text-xs tabular-nums text-zinc-700">
                        {s ? Number(s.robos_totales ?? 0) : '-'}
                      </td>
                      <td className="px-2.5 py-3 text-center font-mono text-xs tabular-nums text-zinc-700">
                        {s ? Number(s.tapones_totales ?? 0) : '-'}
                      </td>
                      <td className="px-2.5 py-3 text-center font-mono text-xs tabular-nums text-zinc-500">
                        {s ? Number(s.faltas_totales ?? 0) : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

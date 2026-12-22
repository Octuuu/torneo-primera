'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { PartidoConEquipos, EventoConDetalles } from '@/lib/types';
import { formatFecha, estadoColor, estadoLabel, tipoEventoLabel } from '@/lib/utils';
import { ArrowLeft, Radio } from 'lucide-react';
import Link from 'next/link';

export default function PartidoDetallePage() {
  const { id } = useParams<{ id: string }>();
  const [partido, setPartido] = useState<PartidoConEquipos | null>(null);
  const [eventos, setEventos] = useState<EventoConDetalles[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    async function fetchPartido() {
      const { data } = await supabase
        .from('partidos')
        .select('*, equipo_local:equipos!equipo_local_id(*), equipo_visitante:equipos!equipo_visitante_id(*)')
        .eq('id', id)
        .single();

      setPartido(data as PartidoConEquipos | null);
    }

    async function fetchEventos() {
      const { data } = await supabase
        .from('eventos_partido')
        .select('*, equipo:equipos!equipo_id(nombre, nombre_corto), jugador:jugadores!jugador_id(nombre, apellido, dorsal)')
        .eq('partido_id', id)
        .eq('anulado', false)
        .order('segundo_juego', { ascending: false });

      setEventos((data ?? []) as EventoConDetalles[]);
    }

    Promise.all([fetchPartido(), fetchEventos()]).then(() => setLoading(false));

    // ── Realtime subscription ──────────────────────────────────
    // Subscribes to changes on this match and its events so the
    // scoreboard and play-by-play update automatically when the
    // control desk module pushes updates.

    const channel = supabase
      .channel(`partido-${id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'partidos', filter: `id=eq.${id}` },
        (payload) => {
          if (payload.new) {
            // Re-fetch with joins to keep team objects
            fetchPartido();
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'eventos_partido', filter: `partido_id=eq.${id}` },
        () => {
          fetchEventos();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  if (loading) {
    return <p className="text-sm text-gray-400">Cargando partido…</p>;
  }

  if (!partido) {
    return <p className="text-sm text-gray-400">Partido no encontrado.</p>;
  }

  const isLive = partido.estado === 'en_vivo';

  return (
    <div>
      <Link href="/partidos" className="mb-4 inline-flex items-center gap-1 text-sm text-orange-600 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Volver a partidos
      </Link>

      {/* Scoreboard */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
          <span>Jornada {partido.jornada}</span>
          <span>{formatFecha(partido.fecha_hora)}</span>
        </div>

        <div className="flex items-center justify-center gap-6 py-4">
          <div className="flex-1 text-right">
            <p className="text-lg font-bold">{partido.equipo_local.nombre}</p>
            <p className="text-xs text-gray-500">{partido.equipo_local.ciudad}</p>
          </div>
          <div className="text-center">
            {partido.estado === 'programado' ? (
              <p className="text-2xl font-semibold text-gray-300">vs</p>
            ) : (
              <p className="text-3xl font-bold">
                {partido.puntos_local} - {partido.puntos_visitante}
              </p>
            )}
            {isLive && partido.cuarto_actual && (
              <p className="mt-1 text-xs text-red-500 font-medium">Q{partido.cuarto_actual}</p>
            )}
          </div>
          <div className="flex-1">
            <p className="text-lg font-bold">{partido.equipo_visitante.nombre}</p>
            <p className="text-xs text-gray-500">{partido.equipo_visitante.ciudad}</p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2">
          <span className={`rounded px-2 py-0.5 text-xs font-medium ${estadoColor(partido.estado)}`}>
            {estadoLabel(partido.estado)}
          </span>
          {isLive && <Radio className="h-3.5 w-3.5 text-red-500" />}
        </div>

        {partido.cancha && (
          <p className="mt-3 text-center text-xs text-gray-400">Cancha: {partido.cancha}</p>
        )}

        {/* Foul counters (shown for live / finished) */}
        {partido.estado !== 'programado' && (
          <div className="mt-4 flex justify-center gap-8 text-xs text-gray-500">
            <span>Faltas {partido.equipo_local.nombre_corto}: {partido.faltas_equipo_local}</span>
            <span>Faltas {partido.equipo_visitante.nombre_corto}: {partido.faltas_equipo_visitante}</span>
          </div>
        )}
      </div>

      {/* Play-by-play events */}
      <h2 className="mb-3 mt-8 font-semibold">Jugada a jugada</h2>
      {eventos.length === 0 ? (
        <p className="text-sm text-gray-400">No hay eventos registrados para este partido.</p>
      ) : (
        <div className="space-y-2">
          {eventos.map((ev) => (
            <div
              key={ev.id}
              className="flex items-start gap-3 rounded-md border border-gray-100 bg-white px-4 py-3 text-sm"
            >
              <span className="mt-0.5 shrink-0 rounded bg-gray-100 px-2 py-0.5 text-xs font-mono text-gray-500">
                Q{ev.cuarto}
              </span>
              <div className="flex-1">
                <span className="font-medium text-orange-600">{ev.equipo.nombre_corto}</span>
                {ev.jugador && (
                  <span className="ml-1 text-gray-700">
                    — #{ev.jugador.dorsal} {ev.jugador.nombre} {ev.jugador.apellido}
                  </span>
                )}
                <span className="ml-2 text-gray-500">{tipoEventoLabel(ev.tipo_evento)}</span>
                {ev.valor_puntos != null && ev.valor_puntos > 0 && (
                  <span className="ml-1 text-xs text-green-600">(+{ev.valor_puntos})</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

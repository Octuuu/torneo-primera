import { createClient } from '@/lib/supabase/server';
import { LigaInfo, Clasificacion, PartidoConEquipos, EstadisticaJugador } from '@/lib/types';
import { formatFecha } from '@/lib/utils';
import { MapPin, ChevronRight } from 'lucide-react';
import Link from 'next/link';

type StatKey =
  | 'ppg'
  | 'rpg'
  | 'apg'
  | 'triples_anotados'
  | 'robos_totales'
  | 'tapones_totales';

interface TopConfig {
  key: StatKey;
  titulo: string;
  unidad: string;
  esPromedio?: boolean;
  totalKey?: 'puntos_totales' | 'rebotes_totales' | 'asistencias_totales';
  totalLabel?: string;
}

const TOP_CATEGORIAS: TopConfig[] = [
  { key: 'ppg', titulo: 'Puntos por partido', unidad: 'PPG', esPromedio: true, totalKey: 'puntos_totales', totalLabel: 'pts' },
  { key: 'rpg', titulo: 'Rebotes por partido', unidad: 'RPG', esPromedio: true, totalKey: 'rebotes_totales', totalLabel: 'reb' },
  { key: 'apg', titulo: 'Asistencias por partido', unidad: 'APG', esPromedio: true, totalKey: 'asistencias_totales', totalLabel: 'ast' },
  { key: 'triples_anotados', titulo: 'Triples anotados', unidad: '3PT' },
  { key: 'robos_totales', titulo: 'Robos', unidad: 'ROB' },
  { key: 'tapones_totales', titulo: 'Tapones', unidad: 'TAP' },
];

export default async function HomePage() {
  const supabase = await createClient();

  // Carga de datos institucionales, tabla de posiciones, partidos y estadísticas
  const [ligaRes, clasificacionRes, partidosRes, estadisticasRes] = await Promise.all([
    supabase.from('liga_info').select('*').limit(1).maybeSingle(),
    supabase.from('vista_clasificacion').select('*').order('pts', { ascending: false }).limit(5),
    supabase
      .from('partidos')
      .select('*, equipo_local:equipos!equipo_local_id(*), equipo_visitante:equipos!equipo_visitante_id(*)')
      .in('estado', ['en_vivo', 'programado'])
      .order('fecha_hora', { ascending: true })
      .limit(4),
    supabase.from('vista_estadisticas_jugadores').select('*'),
  ]);

  const liga = ligaRes.data as LigaInfo | null;
  const topClasificacion = (clasificacionRes.data ?? []) as Clasificacion[];
  const proximosPartidos = (partidosRes.data ?? []) as PartidoConEquipos[];
  const estadisticas = (estadisticasRes.data ?? []) as EstadisticaJugador[];

  const topsPorCategoria = TOP_CATEGORIAS.map((cat) => {
    const lideres = [...estadisticas]
      .filter((s) => Number(s[cat.key] ?? 0) > 0)
      .sort((a, b) => Number(b[cat.key] ?? 0) - Number(a[cat.key] ?? 0))
      .slice(0, 5);
    return { ...cat, lideres };
  });

  const nombreLiga = 'Torneo de Primera FIB';
  const sede = liga?.sede;
  const descripcion = liga?.descripcion;

  return (
    <>
      <div className="relative left-1/2 -mt-6 flex w-screen -translate-x-1/2 flex-col bg-zinc-950">
        {/* Imagen de fondo ocupando toda la pantalla y ambas secciones */}
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-top bg-no-repeat"
          style={{ backgroundImage: `url('/inicio_fib.webp')` }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/75 via-zinc-950/25 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-zinc-950/10 via-zinc-950/35 to-zinc-950/85" />

        {/* ── PANTALLA 1: BANNER INSTITUCIONAL ─────────────────────── */}
        <section className="relative z-10 mx-auto flex min-h-[calc(100vh-3.5rem)] w-full max-w-6xl flex-col justify-end px-4 pb-16 pt-20 text-white md:justify-center md:py-16">
          <div className="max-w-md lg:max-w-lg">
            {sede && (
              <p className="flex items-center gap-1.5 text-xs text-zinc-200">
                <MapPin className="h-3.5 w-3.5 text-zinc-300" />
                {sede}
              </p>
            )}

            <div className="mt-3 flex items-center gap-4">
              {liga?.logo_url && (
                <img
                  src={liga.logo_url}
                  alt={nombreLiga}
                  className="h-16 w-16 rounded-lg bg-white/10 p-1.5 object-contain"
                />
              )}
              <h1 className="text-3xl font-bold sm:text-5xl text-white tracking-tight">
                {nombreLiga}
              </h1>
            </div>

            {descripcion && (
              <p className="mt-4 max-w-xl text-sm sm:text-base text-zinc-200 leading-relaxed">
                {descripcion}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/partidos"
                className="inline-flex min-w-[140px] items-center justify-center rounded border border-orange-600 bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-orange-500 hover:bg-orange-500"
              >
                Partidos
              </Link>
              <Link
                href="/clasificacion"
                className="inline-flex min-w-[140px] items-center justify-center rounded border border-white/80 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white hover:text-zinc-950"
              >
                Posiciones
              </Link>
            </div>
          </div>
        </section>

        {/* ── PANTALLA 2: PARTIDOS Y TABLA ────────────────────────── */}
        <section className="relative z-10 mx-auto flex min-h-[calc(100vh-3.5rem)] w-full max-w-6xl items-center px-4 py-16 lg:py-20">
          <div className="grid w-full gap-8 lg:grid-cols-12">
            {/* Columna Izquierda: Partidos (7 cols) */}
            <section className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between border-b border-white/20 pb-3">
                <div>
                  <h2 className="text-base font-bold text-white">Partidos</h2>
                  <p className="text-xs text-zinc-300">En juego y próximos encuentros</p>
                </div>
                <Link
                  href="/partidos"
                  className="text-xs font-medium text-orange-400 hover:text-orange-300 hover:underline inline-flex items-center gap-0.5"
                >
                  Todos los partidos
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {proximosPartidos.length === 0 ? (
                <div className="rounded-lg border border-zinc-200 bg-white p-6 text-center text-xs text-zinc-500">
                  No hay partidos en juego ni programados actualmente.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {proximosPartidos.map((p) => {
                    const isLive = p.estado === 'en_vivo';
                    return (
                      <Link
                        key={p.id}
                        href={`/partidos/${p.id}`}
                        className="block rounded-lg border border-zinc-200 bg-white p-3.5 hover:border-zinc-300 transition-colors"
                      >
                        {/* Fila superior: Jornada, Fecha y Estado */}
                        <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-2">
                          <span>Jornada {p.jornada}</span>
                          <div className="flex items-center gap-2">
                            <span>{formatFecha(p.fecha_hora)}</span>
                            {isLive ? (
                              <span className="inline-flex items-center gap-1 rounded bg-red-100 px-2 py-0.5 font-bold text-red-700 text-[10px]">
                                <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                                EN VIVO
                              </span>
                            ) : (
                              <span className="rounded bg-zinc-100 px-2 py-0.5 text-zinc-600 font-medium text-[10px]">
                                Programado
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Fila central: Equipos y Marcador */}
                        <div className="grid grid-cols-12 items-center gap-2 py-1">
                          {/* Local */}
                          <div className="col-span-5 flex items-center gap-2">
                            {p.equipo_local?.escudo_url ? (
                              <img
                                src={p.equipo_local.escudo_url}
                                alt=""
                                className="h-6 w-6 object-contain shrink-0"
                              />
                            ) : (
                              <div
                                className="h-6 w-6 rounded flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                                style={{ backgroundColor: p.equipo_local?.color_primario || '#52525b' }}
                              >
                                {p.equipo_local?.nombre_corto?.slice(0, 2).toUpperCase() || 'LOC'}
                              </div>
                            )}
                            <span className="font-semibold text-zinc-900 text-sm truncate">
                              {p.equipo_local?.nombre_corto || p.equipo_local?.nombre}
                            </span>
                          </div>

                          {/* Marcador */}
                          <div className="col-span-2 text-center">
                            {isLive || p.estado === 'finalizado' ? (
                              <span className="font-mono text-sm font-bold text-zinc-900">
                                {p.puntos_local} - {p.puntos_visitante}
                              </span>
                            ) : (
                              <span className="text-xs font-semibold text-zinc-400">vs</span>
                            )}
                          </div>

                          {/* Visitante */}
                          <div className="col-span-5 flex items-center justify-end gap-2">
                            <span className="font-semibold text-zinc-900 text-sm truncate text-right">
                              {p.equipo_visitante?.nombre_corto || p.equipo_visitante?.nombre}
                            </span>
                            {p.equipo_visitante?.escudo_url ? (
                              <img
                                src={p.equipo_visitante.escudo_url}
                                alt=""
                                className="h-6 w-6 object-contain shrink-0"
                              />
                            ) : (
                              <div
                                className="h-6 w-6 rounded flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                                style={{ backgroundColor: p.equipo_visitante?.color_primario || '#52525b' }}
                              >
                                {p.equipo_visitante?.nombre_corto?.slice(0, 2).toUpperCase() || 'VIS'}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Cancha si existe */}
                        {p.cancha && (
                          <p className="mt-1 text-[11px] text-zinc-400 text-center">
                            {p.cancha}
                          </p>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Columna Derecha: Tabla de Posiciones (5 cols) */}
            <section className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/20 pb-3">
                <div>
                  <h2 className="text-base font-bold text-white">Posiciones</h2>
                  <p className="text-xs text-zinc-300">Cabecera de la tabla</p>
                </div>
                <Link
                  href="/clasificacion"
                  className="text-xs font-medium text-orange-400 hover:text-orange-300 hover:underline inline-flex items-center gap-0.5"
                >
                  Tabla completa
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
                {topClasificacion.length === 0 ? (
                  <div className="p-6 text-center text-xs text-zinc-500">
                    Sin datos de clasificación disponibles.
                  </div>
                ) : (
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 bg-zinc-50 text-left font-semibold text-zinc-500">
                        <th className="py-2.5 pl-3 pr-2 w-8 text-center">#</th>
                        <th className="py-2.5 px-2">Equipo</th>
                        <th className="py-2.5 px-2 text-center w-10">PJ</th>
                        <th className="py-2.5 px-2 text-center w-10">PG</th>
                        <th className="py-2.5 px-2 text-center w-10">PP</th>
                        <th className="py-2.5 pl-2 pr-3 text-center w-12 font-bold text-zinc-700">PTS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {topClasificacion.map((c, idx) => (
                        <tr key={c.equipo_id} className="hover:bg-zinc-50/70">
                          <td className="py-2.5 pl-3 pr-2 text-center font-bold text-zinc-600">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-2">
                            <div className="flex items-center gap-2">
                              {c.escudo_url && (
                                <img
                                  src={c.escudo_url}
                                  alt=""
                                  className="h-5 w-5 object-contain shrink-0"
                                />
                              )}
                              <span className="font-medium text-zinc-900 truncate">
                                {c.nombre_corto || c.nombre}
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 px-2 text-center text-zinc-600">{c.pj}</td>
                          <td className="py-2.5 px-2 text-center font-medium text-zinc-700">{c.pg}</td>
                          <td className="py-2.5 px-2 text-center text-zinc-400">{c.pp}</td>
                          <td className="py-2.5 pl-2 pr-3 text-center font-bold text-zinc-900">
                            {c.pts}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          </div>
        </section>
      </div>

      {/* ── SECCIÓN 3: ESTADÍSTICAS (FUERA DE LA IMAGEN DE FONDO) ─── */}
      <section className="py-14 sm:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-zinc-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-zinc-900">Estadísticas</h2>
            <p className="mt-1 text-xs sm:text-sm text-zinc-500">
              Top 5 de la temporada en cada categoría disponible
            </p>
          </div>
          <Link
            href="/estadisticas"
            className="inline-flex items-center gap-0.5 text-xs font-medium text-orange-600 hover:underline"
          >
            Ver estadísticas completas
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topsPorCategoria.map((cat) => (
            <div
              key={cat.key}
              className="overflow-hidden rounded-lg border border-zinc-200 bg-white"
            >
              <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-4 py-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-800">
                  {cat.titulo}
                </h3>
                <span className="text-[11px] font-semibold text-zinc-400">
                  {cat.unidad}
                </span>
              </div>

              {cat.lideres.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-zinc-400">
                  Sin registros aún.
                </div>
              ) : (
                <ul className="divide-y divide-zinc-100">
                  {cat.lideres.map((jugador, idx) => {
                    const valor = Number(jugador[cat.key] ?? 0);
                    const valorFormateado = cat.esPromedio
                      ? valor.toFixed(1)
                      : String(valor);
                    const detalleSecundario =
                      cat.totalKey && cat.totalLabel
                        ? `${Number(jugador[cat.totalKey] ?? 0)} ${cat.totalLabel}`
                        : `${jugador.partidos_jugados} PJ`;

                    return (
                      <li
                        key={`${cat.key}-${jugador.jugador_id}`}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-50/70 transition-colors"
                      >
                        <span
                          className={`w-5 shrink-0 text-center text-xs font-bold ${idx === 0 ? 'text-orange-600' : 'text-zinc-400'
                            }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/equipos/${jugador.equipo_id}`}
                            className="block truncate text-sm font-medium text-zinc-900 hover:text-orange-600"
                          >
                            {jugador.nombre} {jugador.apellido}
                          </Link>
                          <p className="truncate text-[11px] text-zinc-500">
                            #{jugador.dorsal} · {jugador.equipo_corto}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-mono text-sm font-bold tabular-nums text-zinc-900">
                            {valorFormateado}
                          </p>
                          <p className="text-[10px] text-zinc-400">
                            {detalleSecundario}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

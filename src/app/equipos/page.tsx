import { createClient } from '@/lib/supabase/server';
import { Equipo, Clasificacion } from '@/lib/types';
import { Users, ChevronRight, MapPin } from 'lucide-react';
import Link from 'next/link';

export default async function EquiposPage() {
  const supabase = await createClient();

  const [equiposRes, clasificacionRes] = await Promise.all([
    supabase.from('equipos').select('*').eq('activo', true).order('nombre'),
    supabase.from('vista_clasificacion').select('*').order('pts', { ascending: false }),
  ]);

  const equipos = (equiposRes.data ?? []) as Equipo[];
  const clasificacion = (clasificacionRes.data ?? []) as Clasificacion[];
  const clasificacionMap = new Map(
    clasificacion.map((c, idx) => [c.equipo_id, { ...c, posicion: idx + 1 }])
  );

  return (
    <div>
      <div className="mb-6 border-b border-zinc-200 pb-4">
        <h1 className="text-xl font-bold text-zinc-900">Equipos</h1>
        <p className="mt-1 text-xs sm:text-sm text-zinc-500">
          Selecciona un equipo para ver su plantilla completa y sus estadísticas
        </p>
      </div>

      {equipos.length === 0 ? (
        <p className="text-sm text-zinc-500">No hay equipos registrados.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {equipos.map((eq) => {
            const tabla = clasificacionMap.get(eq.id);
            const iniciales = (eq.nombre_corto || eq.nombre || 'EQ')
              .slice(0, 2)
              .toUpperCase();

            return (
              <Link
                key={eq.id}
                href={`/equipos/${eq.id}`}
                className="group flex flex-col justify-between overflow-hidden rounded-lg border border-zinc-200 bg-white transition-colors hover:border-orange-400"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {eq.escudo_url ? (
                        <img
                          src={eq.escudo_url}
                          alt={eq.nombre}
                          className="h-12 w-12 shrink-0 rounded-md object-contain"
                        />
                      ) : (
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md text-white font-bold text-base"
                          style={{ backgroundColor: eq.color_primario || '#ea580c' }}
                        >
                          {iniciales}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h2 className="truncate font-bold text-zinc-900 group-hover:text-orange-600">
                          {eq.nombre}
                        </h2>
                        {eq.ciudad && (
                          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-zinc-500">
                            <MapPin className="h-3 w-3 shrink-0" />
                            {eq.ciudad}
                          </p>
                        )}
                      </div>
                    </div>
                    {tabla && (
                      <span className="shrink-0 rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-bold text-zinc-700">
                        #{tabla.posicion}
                      </span>
                    )}
                  </div>

                  {eq.entrenador && (
                    <div className="mt-4 flex items-center gap-1.5 text-xs text-zinc-500">
                      <Users className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">DT: {eq.entrenador}</span>
                    </div>
                  )}

                  {tabla && (
                    <div className="mt-4 grid grid-cols-4 gap-2 rounded-md bg-zinc-50 px-3 py-2 text-center border border-zinc-100">
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-zinc-400">PJ</p>
                        <p className="font-mono text-xs font-bold text-zinc-800">{tabla.pj}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-zinc-400">PG</p>
                        <p className="font-mono text-xs font-bold text-emerald-700">{tabla.pg}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-zinc-400">PP</p>
                        <p className="font-mono text-xs font-bold text-zinc-600">{tabla.pp}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase text-zinc-400">PTS</p>
                        <p className="font-mono text-xs font-bold text-zinc-900">{tabla.pts}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50/70 px-5 py-2.5 text-xs font-medium text-zinc-600 group-hover:text-orange-600">
                  <span>Ver plantilla y estadísticas</span>
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

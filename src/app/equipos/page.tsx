import { createClient } from '@/lib/supabase/server';
import { Equipo, Clasificacion } from '@/lib/types';
import { Barlow_Semi_Condensed } from 'next/font/google';
import Link from 'next/link';

const barlow = Barlow_Semi_Condensed({ subsets: ['latin'], weight: ['500', '700'] });

export default async function EquiposPage() {
  const supabase = await createClient();
  const [equiposRes, clasificacionRes] = await Promise.all([
    supabase.from('equipos').select('*').eq('activo', true).order('nombre'),
    supabase.from('vista_clasificacion').select('*').order('pts', { ascending: false }),
  ]);
  const equipos = (equiposRes.data ?? []) as Equipo[];
  const tabla = new Map(
    ((clasificacionRes.data ?? []) as Clasificacion[]).map((c, i) => [c.equipo_id, { ...c, posicion: i + 1 }])
  );

  return (
    <div className={`${barlow.className} text-[#10233F]`}>
      <h1 className="mb-5 border-b-4 border-[#10233F] pb-2 text-4xl font-bold">Equipos</h1>
      {equipos.length === 0 ? (
        <p className="text-lg text-slate-500">No hay equipos registrados.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {equipos.map((eq) => {
            const t = tabla.get(eq.id);
            return (
              <Link
                key={eq.id}
                href={`/equipos/${eq.id}`}
                className="flex items-center gap-4 border-l-8 bg-white p-4 hover:bg-slate-50"
                style={{ borderColor: eq.color_primario || '#FF7A1A' }}
              >
                {eq.escudo_url ? (
                  <img src={eq.escudo_url} alt="" className="h-16 w-16 shrink-0 object-contain" />
                ) : (
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center bg-[#10233F] text-2xl font-bold text-white">
                    {(eq.nombre_corto || eq.nombre).slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-bold leading-tight">{eq.nombre}</h2>
                  {eq.ciudad && <p className="text-sm text-slate-500">{eq.ciudad}</p>}
                  {eq.entrenador && <p className="truncate text-sm text-slate-500">DT: {eq.entrenador}</p>}
                  {t && <p className="mt-1 text-sm font-bold">{t.pg} ganados, {t.pp} perdidos, {t.pts} pts</p>}
                </div>
                {t && <span className="self-start text-3xl font-bold text-slate-300">{t.posicion}°</span>}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
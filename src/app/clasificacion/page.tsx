import { createClient } from '@/lib/supabase/server';
import { Clasificacion } from '@/lib/types';
import { Barlow_Semi_Condensed } from 'next/font/google';
import Link from 'next/link';

const barlow = Barlow_Semi_Condensed({ subsets: ['latin'], weight: ['500', '700'] });

export default async function ClasificacionPage() {
  const supabase = await createClient();
  const { data } = await supabase.from('vista_clasificacion').select('*').order('pts', { ascending: false });
  const rows = (data ?? []) as Clasificacion[];

  return (
    <div className={`${barlow.className} text-[#10233F]`}>
      <h1 className="mb-5 border-b-4 border-[#10233F] pb-2 text-4xl font-bold">Clasificación</h1>
      {rows.length === 0 ? (
        <p className="text-lg text-slate-500">Todavía no hay datos de clasificación.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-base tabular-nums">
            <thead className="bg-[#10233F] text-white">
              <tr>
                <th className="w-10 py-2.5">#</th>
                <th className="px-2 text-left">Equipo</th>
                {['PJ', 'PG', 'PP', 'PF', 'PC', 'DIF', 'PTS'].map((h) => (
                  <th key={h} className={`px-2 ${h === 'PF' || h === 'PC' ? 'hidden sm:table-cell' : ''}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="text-center">
              {rows.map((c, i) => (
                <tr key={c.equipo_id} className="border-b border-slate-200 bg-white">
                  <td className={`py-3 font-bold ${i === 0 ? 'bg-[#FF7A1A]' : ''}`}>{i + 1}</td>
                  <td className="px-2 text-left font-bold">
                    <Link href={`/equipos/${c.equipo_id}`} className="hover:underline">
                      <span className="sm:hidden">{c.nombre_corto || c.nombre}</span>
                      <span className="hidden sm:inline">{c.nombre}</span>
                    </Link>
                  </td>
                  <td>{c.pj}</td>
                  <td>{c.pg}</td>
                  <td>{c.pp}</td>
                  <td className="hidden sm:table-cell">{c.pf}</td>
                  <td className="hidden sm:table-cell">{c.pc}</td>
                  <td className={c.dif > 0 ? 'text-emerald-700' : c.dif < 0 ? 'text-red-600' : ''}>
                    {c.dif > 0 ? `+${c.dif}` : c.dif}
                  </td>
                  <td className="bg-slate-100 px-2 text-lg font-bold">{c.pts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
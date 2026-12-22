import { createClient } from '@/lib/supabase/server';
import { Clasificacion } from '@/lib/types';

export default async function ClasificacionPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('vista_clasificacion')
    .select('*')
    .order('pts', { ascending: false });

  const rows = (data ?? []) as Clasificacion[];

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold">Clasificación</h1>
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold uppercase text-gray-500">
              <th className="px-4 py-3">Pos</th>
              <th className="px-4 py-3">Equipo</th>
              <th className="px-4 py-3 text-center">PJ</th>
              <th className="px-4 py-3 text-center">PG</th>
              <th className="px-4 py-3 text-center">PP</th>
              <th className="px-4 py-3 text-center">PF</th>
              <th className="px-4 py-3 text-center">PC</th>
              <th className="px-4 py-3 text-center">DIF</th>
              <th className="px-4 py-3 text-center">PTS</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c, i) => (
              <tr key={c.equipo_id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-bold text-orange-600">{i + 1}</td>
                <td className="px-4 py-3 font-medium">{c.nombre}</td>
                <td className="px-4 py-3 text-center">{c.pj}</td>
                <td className="px-4 py-3 text-center">{c.pg}</td>
                <td className="px-4 py-3 text-center">{c.pp}</td>
                <td className="px-4 py-3 text-center">{c.pf}</td>
                <td className="px-4 py-3 text-center">{c.pc}</td>
                <td className="px-4 py-3 text-center font-medium">
                  <span className={c.dif > 0 ? 'text-green-600' : c.dif < 0 ? 'text-red-600' : ''}>
                    {c.dif > 0 ? `+${c.dif}` : c.dif}
                  </span>
                </td>
                <td className="px-4 py-3 text-center font-bold">{c.pts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && (
        <p className="mt-6 text-center text-sm text-gray-400">No hay datos de clasificación disponibles.</p>
      )}
    </div>
  );
}

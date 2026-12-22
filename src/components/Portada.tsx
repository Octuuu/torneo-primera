import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { Barlow_Semi_Condensed } from 'next/font/google';

const barlow = Barlow_Semi_Condensed({
    subsets: ['latin'],
    weight: ['500', '700'],
});

interface Props {
    nombre: string;
    sede?: string | null;
    descripcion?: string | null;
    logoUrl?: string | null;
}

export default function Portada({ nombre, sede, descripcion, logoUrl }: Props) {
    return (
        // 4rem es la altura de la barra; svh evita saltos con la barra del navegador móvil
        <section
            className={`${barlow.className} relative isolate flex min-h-[calc(100svh-4rem)] w-full items-center text-white`}
        >
            {/* La imagen cubre solo la portada, así no se amplía de más en el celular */}
            <div
                className="absolute inset-0 -z-20 bg-cover bg-center"
                style={{ backgroundImage: `url('/inicio_fib.webp')` }}
            />
            {/* Sombra pareja en celular, lateral en escritorio */}
            <div className="absolute inset-0 -z-10 bg-[#10233F]/70 md:bg-transparent md:bg-gradient-to-r md:from-[#10233F]/90 md:via-[#10233F]/50 md:to-transparent" />
            {/* Fundido hacia la sección de partidos */}
            <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#10233F] to-transparent" />

            <div className="mx-auto w-full max-w-6xl px-5 py-12">
                <div className="mx-auto flex max-w-lg flex-col items-center text-center md:mx-0 md:items-start md:text-left">
                    {logoUrl && (
                        <img src={logoUrl} alt="" className="mb-5 h-24 w-24 object-contain drop-shadow-lg" />
                    )}

                    <h1 className="text-balance text-5xl font-bold leading-[0.95] sm:text-6xl lg:text-7xl">
                        {nombre}
                    </h1>

                    <span className="mt-5 h-1.5 w-16 rounded-full bg-[#FF7A1A]" />

                    {descripcion && (
                        <p className="mt-5 text-lg font-medium leading-snug text-slate-200">{descripcion}</p>
                    )}

                    {sede && (
                        <p className="mt-3 flex items-center gap-1.5 text-base font-medium text-slate-300">
                            <MapPin className="h-4 w-4 shrink-0 text-[#FF7A1A]" />
                            {sede}
                        </p>
                    )}

                    <div className="mt-8 grid w-full max-w-sm grid-cols-2 gap-3">
                        <Link
                            href="/partidos"
                            className="rounded-full bg-[#FF7A1A] py-3 text-center text-lg font-bold text-[#10233F] transition-colors hover:bg-[#ff9347]"
                        >
                            Ver partidos
                        </Link>
                        <Link
                            href="/clasificacion"
                            className="rounded-full border-2 border-white/70 py-3 text-center text-lg font-bold transition-colors hover:bg-white hover:text-[#10233F]"
                        >
                            Posiciones
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
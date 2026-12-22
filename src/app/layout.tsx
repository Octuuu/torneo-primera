import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  description: 'Aplicación oficial del Torneo de Primera FIB — clasificación, estadísticas, equipos y partidos en vivo.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-gray-50 text-gray-900 antialiased font-sans overflow-x-clip">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
        <footer className="border-t border-gray-200 py-6 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Federacion Ignaciana de Baloncesto
        </footer>
      </body>
    </html>
  );
}

import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Smart.Agri Executive Platform',
  description: 'Inteligencia artificial y georreferenciación para decisiones territoriales.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

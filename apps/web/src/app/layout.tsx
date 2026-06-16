import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cursor Sandbox',
  description: "Atelier d'agents IA pour applis web modernes",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-neutral-950 text-neutral-50 antialiased">{children}</body>
    </html>
  );
}

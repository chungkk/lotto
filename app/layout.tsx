import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Lotto Analysis - German Lottery Analysis Tool',
  description: 'Analyze Lotto 6aus49, Eurojackpot, and Keno results with AI-powered insights',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}

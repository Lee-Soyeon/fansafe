import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FanSafe - AI-Powered K-pop Trading Platform',
  description: 'Safe K-pop photocard and merchandise trading with AI fraud detection',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}

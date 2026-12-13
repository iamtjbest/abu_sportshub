import './globals.css';
import { SportsHubProvider } from '../context/SportsHubContext';
import AppShell from '../components/AppShell';
import PwaInstallPrompt from '../components/PwaInstallPrompt';

export const metadata = {
  title: 'ABUSRC Sports Hub — One Campus. Every Sport. Verified.',
  description:
    'Official digital sports platform of the Ahmadu Bello University Students’ Representatives Council (ABUSRC) Directorate of Sports.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'ABUSRC Sports Hub',
  },
  icons: {
    icon: '/images/icon.png',
    apple: '/images/icon.png',
  },
};

export const viewport = {
  themeColor: '#006837',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/images/icon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/images/icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&family=Space+Grotesk:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        <SportsHubProvider>
          <AppShell>{children}</AppShell>
          <PwaInstallPrompt />
        </SportsHubProvider>
      </body>
    </html>
  );
}

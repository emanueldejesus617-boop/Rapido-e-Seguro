import type { Metadata, Viewport } from 'next';
import './globals.css';
import { FestiveDecorations } from '@/components/FestiveDecorations';

export const metadata: Metadata = {
  title: 'CSA — Rápido e Seguro',
  description: 'Sistema Profissional de Controlo Diário de Vendas, Lucros, Saídas e Vendas a Grosso — CSA Rápido e Seguro',
  manifest: '/manifest.json',
  applicationName: 'CSA Rápido e Seguro',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'CSA Rápido e Seguro',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
      { url: '/favicon.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#070d1e',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="CSA Rápido e Seguro" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
      </head>
      <body className="min-h-screen bg-[#070d1e] text-slate-100 antialiased font-sans overflow-x-hidden">
        <FestiveDecorations />
        {children}
        {/* Service Worker Registration (apenas em produção; em localhost limpa SW antigo para não quebrar CSS) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  var isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
                  if (isLocal) {
                    navigator.serviceWorker.getRegistrations().then(function(regs) {
                      regs.forEach(function(r) { r.unregister(); });
                    });
                    if ('caches' in window) {
                      caches.keys().then(function(keys) {
                        keys.forEach(function(k) { caches.delete(k); });
                      });
                    }
                    return;
                  }
                  navigator.serviceWorker.register('/sw.js').then(
                    function(registration) {
                      console.log('PWA ServiceWorker registrado com sucesso:', registration.scope);
                    },
                    function(err) {
                      console.log('Falha ao registar PWA ServiceWorker:', err);
                    }
                  );
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}

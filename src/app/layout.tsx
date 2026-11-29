import type { Metadata, Viewport } from 'next';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Providers } from '@/components/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Pulseboard | Personalized Content Dashboard',
  description: 'News, movie recommendations and social posts in one customizable feed.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

/** Applies the saved theme before first paint to avoid a light-mode flash. Static string only. */
const themeScript = `try{var s=JSON.parse(localStorage.getItem('content-dashboard:v1')||'{}');var t=s.preferences&&s.preferences.theme;if(t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Providers>
          <DashboardShell>{children}</DashboardShell>
        </Providers>
      </body>
    </html>
  );
}

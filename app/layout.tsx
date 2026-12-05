import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import '../public/taalroute-menu/header-controls.7a112a7c52de029b.css';
import '../public/taalroute-menu/app-chooser.87c794c2a87c0d9d.css';
import '../public/taalroute-menu/menu-controls.29548e0911f49513.css';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import './learner-ui.css';
import './landing.css';
import './taalroute-header.css';
import './learner-layout.css';
import './exercise-flow.css';
import './sounds.css';
import './teaching.css';
import './motion.css';
import '../components/product/word-audio-text.css';
import { MotionFeedback } from '@/components/product/motion-feedback';
import { ClassroomBoundary } from '@/components/product/classroom-boundary';
import { WordListening } from '@/components/product/word-listening';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://klink.taalroute.nl'),
  openGraph: {
    title: 'KLINK | Taalroute',
    description: 'Van klank naar woord en lezen. Kijk. Luister. Lees.',
    url: 'https://klink.taalroute.nl/',
    siteName: 'Taalroute',
    locale: 'nl_NL',
    type: 'website',
    images: [{ url: '/social/klink-social-20261023.jpg', width: 1200, height: 630, alt: 'Taalroute KLINK. Van klank naar woord en lezen. Kijk. Luister. Lees.' }],
  },
  twitter: { card: 'summary_large_image', title: 'KLINK | Taalroute', description: 'Van klank naar woord en lezen. Kijk. Luister. Lees.', images: ['/social/klink-social-20261023.jpg'] },
  title: 'Taalroute | Klink',
  description:
    'Klink — Van klank naar taal. Kijken, luisteren, inoefenen, nazeggen en koppelen met Alfabeta+.',
  openGraph: {type:'website', title:'Taalroute KLINK', description:'Van klank naar taal.', url:'https://klink.taalroute.nl/', images:[{url:'https://klink.taalroute.nl/taalroute-menu/klink-share-logo-20261101.png',alt:'Taalroute KLINK'}]},
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/favicon.svg?v=logo-20261101',
    shortcut: '/favicon.ico?v=logo-20261101',
    apple: '/favicon.ico?v=logo-20261101',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Klink',
  },
};

export const viewport: Viewport = {
  themeColor: '#173f4b',
  colorScheme: 'light',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl">
      <head><Script strategy="beforeInteractive" src="/taalroute-menu/appearance.7b45b09d5f4ed7ae.js" data-preference-key="taalroute-klink-appearance-v1"/><Script strategy="beforeInteractive" src="/taalroute-menu/menu-controls.7370064849b8a406.js" data-share-app="klink"/></head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased klink-motion`}
      >
        <MotionFeedback />
        <WordListening />
        <ClassroomBoundary>{children}</ClassroomBoundary>
      </body>
    </html>
  );
}

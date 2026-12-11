import './globals.css';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import TrackingScripts from '@/components/TrackingScripts';
import MotionProvider from '@/components/MotionProvider';
import { jsonLdScript, SITE_URL } from '@/lib/json-ld';

const outfit = localFont({
  src: './fonts/outfit-latin.woff2',
  variable: '--font-outfit',
  display: 'swap',
  weight: '100 900',
});

const roboto = localFont({
  src: './fonts/roboto-latin.woff2',
  variable: '--font-roboto',
  display: 'swap',
  weight: '100 900',
});

const OG_IMAGE = `${SITE_URL}/thumb-stoom.webp`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: 'Stoom | Smart lockers e plataforma para gestão de entregas',
  description:
    'A Stoom combina smart lockers e plataforma digital para automatizar entregas, retiradas e gestão logística com segurança, rastreabilidade e controle em tempo real.',

  viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',

  keywords: [
    'Stoom',
    'smart locker',
    'smart lockers',
    'armário inteligente',
    'armários inteligentes',
    'lockers inteligentes',
    'locker para encomendas',
    'gestão de entregas',
    'automação de entregas',
    'retirada por QR Code',
    'controle de encomendas',
    'rastreamento de entregas',
    'plataforma logística',
    'gestão logística',
    'logística inteligente',
    'automação logística',
    'lockers para condomínios',
    'lockers para empresas',
    'lockers para varejo',
    'lockers para indústrias',
    'lockers para operações logísticas',
    'last mile',
    'última milha',
    'entrega autônoma',
    'retirada autônoma',
    'infraestrutura logística digital',
  ],

  // Sem `alternates.canonical` e sem `openGraph.url` aqui: o que o layout
  // declara e herdado por toda pagina que nao declara o proprio, e isso fazia
  // todas as paginas apontarem o canonical para a home (o Google as tratava
  // como copias da home e nao indexava). Cada page.tsx declara o seu.
  openGraph: {
    type: 'website',
    siteName: 'Stoom',
    locale: 'pt_BR',
    title: 'Stoom | Smart lockers e plataforma para gestão de entregas',
    description:
      'A Stoom combina smart lockers e plataforma digital para automatizar entregas, retiradas e gestão logística com segurança, rastreabilidade e controle em tempo real.',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Stoom — Smart lockers e plataforma de gestão logística',
        type: 'image/webp',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'Stoom | Smart lockers e plataforma para gestão de entregas',
    description:
      'A Stoom combina smart lockers e plataforma digital para automatizar entregas, retiradas e gestão logística com segurança, rastreabilidade e controle em tempo real.',
    images: [OG_IMAGE],
  },

  other: {
    'og:image:secure_url': OG_IMAGE,
    'og:image:type': 'image/webp',
    'og:image:width': '1200',
    'og:image:height': '630',
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },

  icons: {
    // Fundo branco de proposito. Em fundo transparente o simbolo laranja encosta
    // na cor de aba que o usuario escolheu (verde, azul, rosa) e some. O SVG
    // atende Chrome, Edge e Firefox; os PNG cobrem Safari e o atalho do iOS.
    icon: [
      { url: '/favicon-stoom-tab.svg', type: 'image/svg+xml' },
      { url: '/favicon-stoom-32.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: '/favicon-stoom-180.png',
  },
};

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Stoom',
  url: SITE_URL,
  logo: `${SITE_URL}/stoom-primario.svg`,
  description:
    'A Stoom combina smart lockers e plataforma digital para automatizar entregas, retiradas e gestão logística com segurança, rastreabilidade e controle em tempo real.',
  sameAs: [
    'https://www.linkedin.com/company/stoom-ecommerce/',
    'https://www.instagram.com/stoom_tecnologia_/',
  ],
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Stoom',
  url: SITE_URL,
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${SITE_URL}/conteudos?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${outfit.variable} ${roboto.variable}`} data-scroll-behavior="smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd) }}
        />
      </head>
      <body className={roboto.className}>
        {/* GTM, GA4, HubSpot, Meta Pixel e LinkedIn: ver components/TrackingScripts.tsx
            (adiados ate a 1a interacao em algumas rotas). */}
        <TrackingScripts />
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-TLN423QH"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src="https://www.facebook.com/tr?id=999675166432051&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            alt=""
            src="https://px.ads.linkedin.com/collect/?pid=10718305&fmt=gif"
          />
        </noscript>
        <MotionProvider>
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
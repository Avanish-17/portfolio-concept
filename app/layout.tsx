import type { Metadata, Viewport } from 'next';
import './globals.css';
import { FILL_CONFIG } from '@/lib/rig-math';

export const metadata: Metadata = {
  title: 'Avi Pathak — Test Rig PF-1',
  description:
    'Portfolio of Avi Pathak, test engineer and full-stack developer. A game controller you can take apart, built live in three.js.',
  openGraph: {
    title: 'Avi Pathak — Test Rig PF-1',
    description:
      'Portfolio of Avi Pathak, test engineer and full-stack developer. A game controller you can take apart, built live in three.js.',
    type: 'website',
    siteName: 'Avi Pathak — Test Rig PF-1',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Avi Pathak — Test Rig PF-1',
    description:
      'Portfolio of Avi Pathak, test engineer and full-stack developer. A game controller you can take apart, built live in three.js.',
  },
};

export const viewport: Viewport = {
  themeColor: '#5b4bff',
};

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Avanish Anand Pathak',
  alternateName: 'Avi Pathak',
  jobTitle: 'Test Engineer & Full-Stack Developer',
  worksFor: {
    '@type': 'Organization',
    name: 'GlobalStep',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Pune',
      addressCountry: 'IN',
    },
  },
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: 'SRIST / RGPV University, Jabalpur',
  },
  sameAs: [FILL_CONFIG.GITHUB_URL, FILL_CONFIG.LINKEDIN_URL],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <script
          type="importmap"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              imports: {
                three:
                  'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',
                'three/addons/':
                  'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/',
              },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

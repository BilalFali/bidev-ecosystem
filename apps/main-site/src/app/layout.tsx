import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { AnnouncementBanner } from "@/components/layout/AnnouncementBanner";
import { Footer } from "@/components/layout/Footer";
import { WebVitals } from "@/components/analytics/WebVitals";
import { websiteJsonLd, personJsonLd, organizationJsonLd } from "@bidev/shared";

export const revalidate = 60;

// Set NEXT_PUBLIC_ADS_ENABLED=false to disable every AdSense script (consent,
// Funding Choices CMP, Auto Ads) sitewide — e.g. while an AdSense application
// is still pending review. Flip it back (or remove it) once approved.
const ADS_ENABLED = process.env.NEXT_PUBLIC_ADS_ENABLED !== "false";
const ADSENSE_ID  = ADS_ENABLED ? process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID : undefined;

const GA_ID       = "G-C04YP7HRR0";
const CLARITY_ID  = "xi6mxc4uzo";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "optional",  // no layout shift: falls back to the system font if not cached
  preload: true,
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "optional",
  preload: false,
});

const SITE_URL  = "https://www.bidev.dev";
const SITE_NAME = "BiDev";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "BiDev: Flutter, Dart & Firebase Tutorials for Developers",
    template: "%s | BiDev",
  },
  description:
    "Learn Flutter, Dart, and Firebase through in-depth tutorials, production-ready code examples, and free developer tools — written by Bilal Fali.",
  keywords: ["Flutter", "Dart", "Firebase", "mobile development", "developer tools", "Clean Architecture"],
  authors: [{ name: "Bilal Fali", url: SITE_URL }],
  creator: "Bilal Fali",
  icons: {
    icon:        [{ url: "/profile.png", type: "image/png" }],
    apple:       [{ url: "/profile.png", type: "image/png" }],
    shortcut:    "/profile.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "BiDev: Flutter, Dart & Firebase Tutorials for Developers",
    description: "Learn Flutter, Dart, and Firebase through in-depth tutorials, production-ready code examples, and free developer tools — written by Bilal Fali.",
    images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: "BiDev – Flutter & Dart Tutorials" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@bidev97",
    creator: "@bidev97",
    title: "BiDev: Flutter, Dart & Firebase Tutorials for Developers",
    description: "Learn Flutter, Dart, and Firebase through in-depth tutorials, production-ready code examples, and free developer tools — written by Bilal Fali.",
    images: [`${SITE_URL}/og.png`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "94886a19b8b1ade5",
  },
  alternates: {
    canonical: SITE_URL,
    types: { "application/rss+xml": `${SITE_URL}/feed.xml` },
  },
};

export const viewport: Viewport = {
  themeColor: "#0f131d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd       = websiteJsonLd(SITE_URL, SITE_NAME, metadata.description as string);
  const personSchema = personJsonLd(SITE_URL);
  const orgSchema    = organizationJsonLd(SITE_URL);

  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* next/font self-hosts fonts — no external font connections needed */}
        {/* Only prefetch third-party origins we'll need after load */}
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />
        <link rel="dns-prefetch" href="https://www.clarity.ms" />
        {ADSENSE_ID && (
          <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        )}

        {/* Structured data */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />

        {/* Consent Mode v2 default — denies ad storage until the CMP below records a choice.
            analytics_storage is granted by default so GA4 isn't gated behind AdSense's
            consent flow; ad-related consent (for AdSense) is handled independently.
            beforeInteractive scripts must live in <head> — Next.js requires this. */}
        {ADSENSE_ID && (
          <Script id="consent-default" strategy="beforeInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                'ad_storage': 'denied',
                'ad_user_data': 'denied',
                'ad_personalization': 'denied',
                'analytics_storage': 'granted',
                'wait_for_update': 500
              });
            `}
          </Script>
        )}

        {/* Google-certified CMP (Funding Choices) — required for EEA/UK consent under AdSense policy */}
        {ADSENSE_ID && (
          <>
            <Script
              async
              src={`https://fundingchoicesmessages.google.com/i/${ADSENSE_ID}?ers=1`}
              strategy="beforeInteractive"
            />
            <Script id="googlefc-present" strategy="beforeInteractive">
              {`
                (function() {
                  function signalGooglefcPresent() {
                    if (!window.frames['googlefcPresent']) {
                      if (document.body) {
                        const iframe = document.createElement('iframe');
                        iframe.style = 'width: 0; height: 0; border: none; z-index: -1000; left: -1000px; top: -1000px;';
                        iframe.style.display = 'none';
                        iframe.name = 'googlefcPresent';
                        document.body.appendChild(iframe);
                      } else {
                        setTimeout(signalGooglefcPresent, 0);
                      }
                    }
                  }
                  signalGooglefcPresent();
                })();
              `}
            </Script>
          </>
        )}
      </head>

      <body className="bg-bg text-ink min-h-screen flex flex-col antialiased pb-16 md:pb-0">
        <a
          href="#main-content"
          className="sr-only fixed left-4 top-3 z-[100] rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white focus:not-sr-only"
        >
          Skip to main content
        </a>
        <AnnouncementBanner />
        <Header />
        <main id="main-content" className="flex-1">{children}</main>
        <Footer />
        {GA_ID && <WebVitals />}

        {/* AdSense Auto Ads — lazyOnload so ads never block LCP/FID */}
        {ADSENSE_ID && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_ID}`}
            crossOrigin="anonymous"
            strategy="lazyOnload"
          />
        )}

        {/* Load measurement scripts after interaction or 10 seconds idle. */}
        <Script id="deferred-analytics" strategy="lazyOnload">
          {`
            (function () {
              var loaded = false;
              function loadAnalytics() {
                if (loaded) return;
                loaded = true;
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = gtag;
                gtag('js', new Date());
                gtag('config', '${GA_ID}', { send_page_view: true });
                var ga = document.createElement('script');
                ga.async = true;
                ga.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_ID}';
                document.head.appendChild(ga);
                (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
                })(window,document,"clarity","script","${CLARITY_ID}");
              }
              ['pointerdown','keydown','touchstart'].forEach(function (event) {
                window.addEventListener(event, loadAnalytics, { once: true, passive: true });
              });
              window.setTimeout(loadAnalytics, 10000);
            })();
          `}
        </Script>
      </body>
    </html>
  );
}

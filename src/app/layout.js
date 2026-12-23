import { brand, pageTitle } from "@/config/site";
import AppInitializer from "@/components/AppInitializer";
import "./globals.css";

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://xectec.in"),
  title: { default: pageTitle(), template: `%s — ${brand.name}` },
  description: brand.description,
  icons: {
    icon: `${process.env.NEXT_PUBLIC_BASE_PATH_URL ?? "/EWS_Portal"}/xectec-icon.png`,
    apple: `${process.env.NEXT_PUBLIC_BASE_PATH_URL ?? "/EWS_Portal"}/xectec-icon.png`,
  },
  keywords: [
    "enterprise workspace",
    "document management",
    "document chat",
    "reporting dashboard",
    "metadata classification",
    "OCR full-text search",
    "enterprise AI",
    "Microsoft 365 workspace",
  ],
  authors: [{ name: brand.fullName }],
  openGraph: {
    title: `${brand.name} — ${brand.fullName}`,
    description: brand.description,
    url: "/",
    siteName: brand.name,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${brand.name} — ${brand.fullName}`,
    description: brand.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#090b10" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="h-full antialiased font-sans"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+Thai:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('ews_theme');
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-canvas text-fg selection:bg-accent/20 selection:text-fg">
        <AppInitializer>{children}</AppInitializer>
      </body>
    </html>
  );
}

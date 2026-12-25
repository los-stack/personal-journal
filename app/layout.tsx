import React from "react";
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Literata, Onest } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const onest = Onest({
  subsets: ["latin", "cyrillic"],
  variable: "--font-onest",
  display: "swap",
});

const literata = Literata({
  subsets: ["latin", "cyrillic"],
  variable: "--font-literata",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  variable: "--font-jetbrains",
  display: "swap",
});

const siteUrl = getSiteUrl();

const siteDescription =
  "Personal Journal — тихий особистий щоденник українською. Записи з настроєм, тегами й фото, календар та висновки. Приватно й без зайвого шуму.";

const socialTitle = "Personal Journal — особистий щоденник";

const socialImage = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Personal Journal — особистий щоденник українською: запис «Тихий ранок перед святами» з настроєм «Спокій» і тегами",
};

function getSiteUrl() {
  const explicitUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicitUrl) return new URL(explicitUrl);

  const deploymentUrl =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (deploymentUrl) return new URL(`https://${deploymentUrl}`);

  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "Personal Journal",
  description: siteDescription,
  applicationName: "Personal Journal",
  icons: {
    icon: "/icon.png",
  },
  openGraph: {
    type: "website",
    locale: "uk_UA",
    siteName: "Personal Journal",
    title: socialTitle,
    description: siteDescription,
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: socialTitle,
    description: siteDescription,
    images: [socialImage],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f6f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1b1e" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk" suppressHydrationWarning>
      <body
        className={`${onest.variable} ${literata.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster
            position="bottom-right"
            offset={{ bottom: 24, right: 24 }}
            mobileOffset={{ bottom: 76, left: 16, right: 16 }}
          />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { SwRegister } from '@/components/sw-register';
import type { ReactNode } from "react";
import Link from "next/link";
import "@fontsource-variable/archivo/wght.css";
import "@fontsource-variable/instrument-sans/wght.css";
import "@fontsource/courier-prime/latin-400.css";
import "@fontsource/courier-prime/latin-700.css";
import SiteNav from "@/components/site-nav";
import StoreHydrator from "@/components/store-hydrator";
import { Lockup } from "@/components/logo";
import "./globals.css";

export const metadata: Metadata = {
  appleWebApp: { capable: true, title: 'Amplop', statusBarStyle: 'default' },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }], apple: '/icons/apple-touch-icon.png' },
  title: { default: 'Blangko · Amplop', template: '%s · Amplop' },
  description:
    "Delapan blangko surat resmi Indonesia. Isi kolomnya, lihat suratnya keluar dari amplop, lalu unduh PDF atau simpan ke arsip.",
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  width: "device-width",
  initialScale: 1,
  themeColor: "#c8a46b",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <SwRegister />
        <StoreHydrator />
        <a href="#content" className="skip-link">
          Lewati ke konten utama
        </a>
        <div className="shell">
          <header className="masthead">
            <Link href="/" className="wordmark" aria-label="Amplop, ke beranda">
              <Lockup className="wordmark-lockup" />
            </Link>
            <SiteNav />
          </header>
          <main id="content" tabIndex={-1}>
            {children}
          </main>
          <footer className="colophon">
            <p>Amplop, Surabaya. Blangko surat resmi untuk keperluan sehari-hari. Data hanya di browser ini.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}

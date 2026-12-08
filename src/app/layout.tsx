import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Archivo, JetBrains_Mono } from "next/font/google";
import SiteNav from "@/components/site-nav";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["800"],
  variable: "--font-archivo",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Surat Menyurat, blangko surat resmi Indonesia",
  description:
    "Delapan blangko surat resmi Indonesia. Isi bidangnya, pratinjau langsung, lalu ekspor PDF atau simpan ke arsip.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ecdec6",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${archivo.variable} ${jetbrains.variable}`}
    >
      <body>
        <a href="#content" className="skip-link">
          Lewati ke konten utama
        </a>
        <div className="shell">
          <header className="masthead">
            <Link href="/" className="wordmark" aria-label="Surat Menyurat, ke beranda">
              <span className="wordmark__mark" aria-hidden="true">
                SM
              </span>
              Surat Menyurat
            </Link>
            <SiteNav />
          </header>
          <main id="content" tabIndex={-1}>
            {children}
          </main>
          <footer className="colophon">
            <p>Surat Menyurat, blangko surat resmi Indonesia. Data tersimpan di peramban ini.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Archivo, Courier_Prime } from "next/font/google";
import SiteNav from "@/components/site-nav";
import Wordmark from "@/components/wordmark";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-archivo",
  display: "swap",
});

const courier = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-courier",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Amplop, blangko surat resmi yang terisi langsung",
  description:
    "Delapan blangko surat resmi Indonesia. Isi bidangnya, lihat suratnya keluar dari amplop, lalu ekspor PDF atau simpan ke arsip.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#c8a46b",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning className={`${archivo.variable} ${courier.variable}`}>
      <body>
        <a href="#content" className="skip-link">
          Lewati ke konten utama
        </a>
        <div className="shell">
          <header className="masthead">
            <Link href="/" className="wordmark" aria-label="Amplop, ke beranda">
              <Wordmark />
            </Link>
            <SiteNav />
          </header>
          <main id="content" tabIndex={-1}>
            {children}
          </main>
          <footer className="colophon">
            <p>Amplop, Surabaya. Blangko surat resmi untuk keperluan sehari-hari.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}

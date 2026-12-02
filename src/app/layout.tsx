import type { Metadata } from "next";
import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { AccountNav } from "@/features/account/nav";
import "./ui.css";
import "./globals.css";
import "./learning.css";

export const metadata: Metadata = {
  title: { default: "Tapotam · L’atelier de frappe", template: "%s · Tapotam" },
  description: "Apprends à taper sans regarder le clavier avec des exercices courts qui suivent ta progression.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={GeistSans.variable + " " + GeistMono.variable}>
      <body>
        <a href="#contenu" className="skip-link">Aller au contenu</a>
        <header className="masthead">
          <div className="shell masthead-inner">
            <Link href="/" className="wordmark" aria-label="Tapotam, accueil">
              <span aria-hidden="true" className="brand-key">t</span>tapotam
            </Link>
            <nav aria-label="Navigation principale">
              <Link href="/apprendre">Apprendre</Link>
              <Link href="/libre">Libre</Link>
              <Link href="/jouer">Jouer</Link>
              <Link href="/da" className="da-nav-link" title="Direction artistique">DA</Link>
              <AccountNav />
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}

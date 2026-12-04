import type { Metadata } from "next";
import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { MainNav } from "@/components/main-nav";
import "@fontsource-variable/bricolage-grotesque";
import "./ui.css";
import "./globals.css";
import "./learning.css";
import "./atelier.css";
import "./passage.css";
export const metadata: Metadata = {
  title: { default: "Tapotam · L’atelier de frappe", template: "%s · Tapotam" },
  description:
    "Apprends la dactylographie en français. Un parcours AZERTY, des textes libres, deux jeux de frappe et des révisions espacées.",
};
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={GeistSans.variable + " " + GeistMono.variable}>
      <body>
        <a className="skip-link" href="#contenu">
          Aller au contenu
        </a>
        <header className="masthead">
          <div className="shell masthead-inner">
            <Link href="/" className="wordmark" aria-label="Tapotam, accueil">
              <span aria-hidden="true" className="brand-key logo-keycap" />
              tapotam
            </Link>
            <MainNav />
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="shell">
            <Link href="/" className="footer-brand">
              tapotam
            </Link>
            <nav aria-label="Pied de page">
              <Link href="/aide">Aide et données</Link>
              <Link href="/da">Guide visuel</Link>
              <a href="https://github.com/bounis67/tapotam">GitHub</a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}

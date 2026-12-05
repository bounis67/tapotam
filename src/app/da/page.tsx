import type { Metadata } from "next";
import { BookOpen, Keyboard, Play, SlidersHorizontal, TextCursorInput } from "lucide-react";
import { ComponentsShowcase } from "@/features/design/components-showcase";
import { GuideNav } from "@/features/design/guide-nav";
import { KeyboardSpecimen } from "@/features/design/keyboard-specimen";
import { Palette } from "@/features/design/palette";
import { SessionDialog } from "@/features/design/typing-specimen";
import { GesturePreview } from "@/features/learn/gesture-preview";
import "./guide.css";

export const metadata: Metadata = {
  title: "Direction artistique",
  description: "Le guide visuel de Tapotam. Explore la palette, les typographies, les composants shadcn/ui et leurs usages dans une séance de frappe.",
};

export default function DesignPage() {
  return (
    <main id="contenu" className="shell da-page">
      <header className="da-hero">
        <div className="da-cover">
          <div className="cover-mark"><i aria-hidden="true" /> Guide de l’interface <span>/</span> shadcn/ui</div>
          <h1>Direction<br /><em>artistique.</em></h1>
          <p>Du relief des touches au retour de frappe, les repères visuels de l’atelier Tapotam.</p>
          <SessionDialog className="hero-cta"><Play size={16} fill="currentColor" /> Essayer une séance</SessionDialog>
        </div>
        <KeyboardSpecimen />
      </header>
      <GuideNav />
      <section id="palette" className="guide-section" aria-labelledby="color-title">
        <header className="section-lead">
          <h2 id="color-title">Couleurs</h2>
          <p>Chaque teinte a un rôle. Clique sur un échantillon pour copier son code hexadécimal.</p>
        </header>
        <Palette />
      </section>
      <section id="typographie" className="guide-section" aria-labelledby="type-title">
        <header className="section-lead">
          <h2 id="type-title">Typographie</h2>
          <p>Les titres ont du caractère. Les consignes se lisent vite et chaque lettre du modèle occupe la même largeur.</p>
        </header>
        <div className="type-grid">
          <article className="type-tile type-display">
            <span className="guide-label">Titres</span><p className="type-proof">Au clavier.</p>
            <h3>Bricolage Grotesque</h3><span className="type-detail">Graisse 650 · approche serrée</span>
          </article>
          <article className="type-tile type-interface">
            <span className="guide-label">Interface</span><p className="type-proof">Pose tes index<br />sur F et J.</p>
            <h3>Geist Sans</h3><span className="type-detail">Corps 16 px · interligne 1,5</span>
          </article>
          <article className="type-tile type-code">
            <span className="guide-label">Frappe</span><p className="type-proof">fj jf <b>ff</b></p>
            <h3>Geist Mono</h3><span className="type-detail">Chasse fixe · curseur souligné</span>
          </article>
        </div>
      </section>
      <section id="composants" className="guide-section" aria-labelledby="components-title">
        <header className="section-lead">
          <h2 id="components-title">Composants</h2>
          <p>Manipule les composants shadcn/ui pour comparer leurs variantes et vérifier leur comportement au clavier.</p>
        </header>
        <ComponentsShowcase />
        <div className="da-gesture"><div><h3>Le clavier de la leçon</h3><p>Le corail relie le doigt à la touche attendue. Un deuxième accent indique la touche modificatrice. Les reliefs de F et J restent visibles quand le guidage s’efface.</p></div><GesturePreview demo="fjdk"/></div>
      </section>
      <section id="principes" className="guide-section" aria-labelledby="principles-title">
        <header className="section-lead"><h2 id="principles-title">Principes d’usage</h2></header>
        <div className="geometry-row">
          <div className="geometry-item">
            <h3>Échelle d’espacement</h3>
            <div className="spacing-samples">{[4, 8, 16, 24, 32].map((size) => (
              <span key={size}><i aria-hidden="true" style={{ width: size }} />{size} px</span>
            ))}</div>
          </div>
          <div className="geometry-item">
            <h3>Rayons de l’interface</h3>
            <div className="radius-samples">{[{ name: "Bouton", size: 9 }, { name: "Carte", size: 13 }, { name: "Couverture", size: 24 }].map(({ name, size }) => (
              <span key={name}><i aria-hidden="true" style={{ borderTopLeftRadius: size }} />{name} · {size} px</span>
            ))}</div>
          </div>
        </div>
        <div className="principle-list">
          <article>
            <i aria-hidden="true"><SlidersHorizontal /></i>
            <div><h3>Hiérarchiser les gestes</h3>
              <p>Réserve le bouton corail à l’étape suivante. Une action secondaire prend un contour fin. Un lien suffit pour naviguer.</p></div>
          </article>
          <article>
            <i aria-hidden="true"><TextCursorInput /></i>
            <div><h3>Montrer où corriger</h3>
              <p>Souligne le caractère attendu. En cas d’erreur, ajoute un soulignement ondulé et une consigne écrite. Le focus clavier reste bleu et visible.</p></div>
          </article>
          <article>
            <i aria-hidden="true"><Keyboard /></i>
            <div><h3>Garder un rythme régulier</h3>
              <p>Pars d’un pas de 4 px. Espace deux contrôles de 8 px, deux groupes de 16 px et les bords d’une carte de 24 px. Les touches en relief signalent un geste de frappe.</p></div>
          </article>
        </div>
      </section>
      <footer id="references" className="guide-references">
        <h2><BookOpen size={19} aria-hidden="true" /> Références de conception</h2>
        <div>
          <p>Variables de thème et composants accessibles. <a href="https://ui.shadcn.com/docs/theming">shadcn/ui</a></p>
          <p>Touches physiques et contrastes de matière. <a href="https://teenage.engineering/products/ep-133">EP–133 K.O. II</a></p>
          <p>Texte de frappe au centre de l’attention. <a href="https://github.com/monkeytypegame/monkeytype">Monkeytype</a></p>
        </div>
      </footer>
    </main>
  );
}

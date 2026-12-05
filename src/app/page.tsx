import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getServerSession } from "next-auth";
import { AlignLeft, BookOpen, Gamepad2, Keyboard, Plus } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { chapters, course } from "@/features/learn/curriculum";
import { DeskDemo } from "@/features/home/desk";
export default async function Home() {
  const user = (await getServerSession(authOptions))?.user?.id;
  return (
    <main id="contenu" className="home-edition">
      <div className="shell">
        <section className="landing-hero">
          <div className="hero-type">
            <p className="eyebrow">
              <span className="rule-mark" /> Atelier de dactylographie
            </p>
            <h1>
              Tape sans
              <br />
              <em>regarder.</em>
            </h1>
            <p>
              Apprends à écrire avec tes dix doigts sur un clavier AZERTY. Des premiers repères aux textes
              complets, chaque geste se travaille puis se révise.
            </p>
            <div className="hero-buttons">
              <Button asChild className="button primary">
                <Link href="/apprendre">{user ? "Reprendre mon parcours" : "Découvrir le parcours"}</Link>
              </Button>
              <Link href="/libre" className="quiet-link">
                Essayer un texte libre
              </Link>
            </div>
          </div>
          <DeskDemo />
        </section>
        <section id="parcours" className="mode-section">
          <div className="section-title">
            <h2>Trois façons de pratiquer.</h2>
            <p>Choisis selon ce que tu veux travailler aujourd’hui.</p>
          </div>
          <div className="mode-grid">
            <Link className="mode-card mode-learn" href="/apprendre">
              <div className="mode-art art-learn" aria-hidden="true">
                <div className="key-stack">
                  <kbd>F</kbd>
                  <kbd>J</kbd>
                </div>
              </div>
              <div className="mode-info">
                <span className="mode-meta">
                  <BookOpen />
                  {course.length} leçons · {chapters.length} chapitres
                </span>
                <h3>Apprendre</h3>
                <p>Un clavier guidé, des leçons dans l’ordre et des révisions programmées pour ton compte.</p>
                <span className="card-link">Voir le parcours</span>
              </div>
            </Link>
            <Link className="mode-card mode-free" href="/libre">
              <div className="mode-art art-free" aria-hidden="true">
                <span>
                  Aa<i>.</i>
                </span>
                <i className="writing-lines" />
              </div>
              <div className="mode-info">
                <span className="mode-meta">
                  <AlignLeft />
                  Bibliothèque et texte personnel
                </span>
                <h3>Libre</h3>
                <p>
                  Recopie Jules Verne, passage après passage. Un marque-page te ramène à ta dernière frappe.
                </p>
                <span className="card-link">Choisir un texte</span>
              </div>
            </Link>
            <Link className="mode-card mode-game" href="/jouer">
              <div className="mode-art art-game" aria-hidden="true">
                <span className="game-puck">F</span>
                <kbd>J</kbd>
              </div>
              <div className="mode-info">
                <span className="mode-meta">
                  <Gamepad2 />
                  Rivière, précision et sprint
                </span>
                <h3>Jouer</h3>
                <p>Fais traverser la rivière à Tapotam avec les touches que tu connais, ou lance un défi de mots.</p>
                <span className="card-link">Choisir un défi</span>
              </div>
            </Link>
          </div>
        </section>
        <section id="methode" className="method-board">
          <div>
            <p className="eyebrow">La méthode</p>
            <h2>
              Du premier geste
              <br />à la mémoire.
            </h2>
            <p>
              Essaie d’abord le geste en quelques frappes. Retrouve-le ensuite dans un passage, puis de mémoire.
            </p>
          </div>
          <ol>
            <li>
              <b>1</b>
              <div>
                <h3>Placer les doigts</h3>
                <p>
                  Repère le relief de F et J. Les deux mains sur le clavier te montrent quel doigt déplacer.
                </p>
              </div>
            </li>
            <li>
              <b>2</b>
              <div>
                <h3>Enchaîner, puis appliquer</h3>
                <p>
                  Alterne les touches dans un ordre nouveau, puis utilise-les dans des mots et des phrases.
                </p>
              </div>
            </li>
            <li>
              <b>3</b>
              <div>
                <h3>Revenir au bon moment</h3>
                <p>
                  Le geste réapparaît à J+3, J+7 et J+30. Le prochain exercice tient compte des lettres à
                  reprendre.
                </p>
              </div>
            </li>
          </ol>
        </section>
        <section className="home-faq">
          <div>
            <Keyboard />
            <h2>
              Avant de
              <br /> commencer.
            </h2>
          </div>
          <div>
            {[
              [
                "Faut-il créer un compte ?",
                "Les modes Libre et Jouer sont accessibles immédiatement. Ton compte conserve ta position dans les leçons, tes bilans et tes dates de révision.",
              ],
              [
                "Quel clavier utiliser ?",
                "Les leçons indiquent les gestes d’un clavier français AZERTY classique. En mode Libre ou Jouer, tu peux utiliser ta disposition habituelle.",
              ],
              [
                "Comment une leçon est-elle validée ?",
                "Tape le passage jusqu’au bout une fois. La leçon suivante se débloque immédiatement. Ta précision sert ensuite à guider les révisions.",
              ],
              [
                "Puis-je reprendre plus tard ?",
                "Ton compte conserve ta place dans les leçons et ton marque-page du roman. Les textes personnels et les brouillons de l’atelier libre restent sur ce navigateur.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus size={18} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

import Link from "next/link";

const paths = [
  { href: "/apprendre", className: "echauffement", keys: ["F", "J"], title: "Apprendre", description: "Douze leçons guidées et des révisions enregistrées sur ton compte." },
  { href: "/libre", className: "bases", keys: ["Aa", "é"], title: "Frappe libre", description: "Choisis une phrase et entraîne-toi à ton rythme." },
  { href: "/jouer", className: "entrainement", keys: ["5"], title: "Le défi des cinq mots", description: "Enchaîne cinq mots et compte ceux réussis du premier coup." },
];

export default function Home() {
  return (
    <main id="contenu" className="shell home">
      <section className="feature" aria-labelledby="home-title">
        <div className="feature-copy">
          <p className="eyebrow">L’atelier de frappe</p>
          <h1 id="home-title">Trouve tes repères.</h1>
          <p className="lede">Pose tes doigts sur le clavier, découvre les touches deux par deux et retrouve les gestes appris au fil des semaines.</p>
          <Link className="button primary" href="/apprendre">Ouvrir mon parcours</Link>
        </div>
        <figure className="key-plate">
          <figcaption>Première leçon</figcaption><div className="key-pair">
            <div className="key-figure"><kbd className="big-key tactile">F</kbd><span>Index gauche</span></div>
            <div className="key-figure"><kbd className="big-key tactile">J</kbd><span>Index droit</span></div>
          </div>
        </figure>
      </section>
      <section id="parcours" className="course-section" aria-labelledby="mode-title">
        <h2 id="mode-title">À toi de choisir</h2>
        <div className="course-grid">{paths.map((path) => <Link className={"course-card " + path.className} href={path.href} key={path.href}>
          <span className="key-sample" aria-hidden="true">{path.keys.map((key) => <kbd key={key}>{key}</kbd>)}</span>
          <h3>{path.title}</h3><p>{path.description}</p>
        </Link>)}</div>
      </section>
      <footer className="home-foot"><a href="https://github.com/bounis67/tapotam">Code source sur GitHub</a></footer>
    </main>
  );
}

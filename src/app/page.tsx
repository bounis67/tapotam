import Link from "next/link";
import { NextSession } from "@/features/practice/next-session";
import { lessons, modes } from "@/features/practice/lessons";

const descriptions = {
  echauffement: "Retrouve les deux repères de tes index.",
  bases: "Alterne les mains sur quatre touches.",
  entrainement: "Écris une phrase avec ses accents.",
};
const samples = { echauffement: ["F", "J"], bases: ["D", "F", "J", "K"], entrainement: ["Aa", "é", "."] };

export default function Home() {
  return (
    <main id="contenu" className="shell home">
      <NextSession />
      <section id="parcours" className="course-section" aria-labelledby="course-title">
        <h2 id="course-title">Les exercices</h2>
        <div className="course-grid">
          {modes.map((mode) => (
            <Link key={mode} className={"course-card " + mode} href={"/seance/" + mode}>
              <span className="key-sample" aria-hidden="true">
                {samples[mode].map((key) => <kbd key={key}>{key}</kbd>)}
              </span>
              <h3>{lessons[mode].label}</h3>
              <p>{descriptions[mode]}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

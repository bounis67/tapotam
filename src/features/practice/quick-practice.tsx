"use client";

import Link from "next/link";
import { lessons, modes, recommend } from "./lessons";
import { useLastResult } from "./progress";

export function QuickPractice() {
  const last = useLastResult();
  const next = last && recommend(last);
  return <section id="echauffements" className="course-section quick-practice">
    <h2>Échauffements rapides</h2>
    {next && last && <p>Dernière précision <strong>{last.accuracy} %</strong>. <Link href={"/seance/" + next.route}>{next.title}</Link></p>}
    <div className="quick-links">{modes.map((mode) => <Link key={mode} href={"/seance/" + mode}>{lessons[mode].label}</Link>)}</div>
  </section>;
}

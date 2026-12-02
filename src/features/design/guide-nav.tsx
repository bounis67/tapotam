"use client";

import { useEffect, useState } from "react";

const sections = [
  ["palette", "Couleurs"], ["typographie", "Typographie"],
  ["composants", "Composants"], ["principes", "Principes"],
] as const;

export function GuideNav() {
  const [active, setActive] = useState<string>("palette");
  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      if (window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2) {
        setActive("principes");
        return;
      }
      const current = sections.filter(([id]) => {
        const node = document.getElementById(id);
        return node && node.getBoundingClientRect().top <= 122;
      }).at(-1);
      setActive(current?.[0] ?? "palette");
    }
    const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);
  return (
    <nav className="guide-nav" aria-label="Sommaire de la direction artistique">
      {sections.map(([id, label]) => (
        <a key={id} href={"#" + id} aria-current={active === id ? "location" : undefined}>{label}</a>
      ))}
    </nav>
  );
}

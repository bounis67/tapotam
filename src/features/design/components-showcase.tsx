"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Circle, CircleAlert, CircleDot, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Kbd } from "@/components/ui/kbd";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lessons, modes } from "@/features/practice/lessons";
import { SessionDialog, TypingSpecimen } from "./typing-specimen";

const buttonStates = [
  { name: "Repos", id: "repos", note: "Le corail désigne l’action qui fait avancer la séance." },
  { name: "Survol", id: "survol", note: "Au survol, la surface se soulève légèrement." },
  { name: "Focus", id: "focus", note: "Au clavier, un contour bleu détaché identifie le contrôle actif." },
  { name: "Indisponible", id: "indisponible", note: "Le bouton indisponible est atténué et ne déclenche aucune action." },
];

function ButtonSpecimen() {
  return (
    <article className="component-tile">
      <h3>Boutons</h3>
      <p className="tile-note">Une action principale par groupe. Le contour et le lien accueillent les alternatives.</p>
      <Tabs defaultValue="repos" className="sample-tabs">
        <TabsList aria-label="État du bouton principal">
          {buttonStates.map((state) => <TabsTrigger key={state.id} value={state.id}>{state.name}</TabsTrigger>)}
        </TabsList>
        {buttonStates.map((state) => (
          <TabsContent value={state.id} key={state.id}>
            <div className="button-line" data-example-state={state.id}>
              <SessionDialog disabled={state.id === "indisponible"}><Play size={16} /> Commencer</SessionDialog>
              <Button variant="outline" asChild><Link href="/#parcours">Les exercices</Link></Button>
              <Button variant="link" asChild><a href="#principes">Principes</a></Button>
            </div>
            <p className="state-rule">{state.note}</p>
          </TabsContent>
        ))}
      </Tabs>
    </article>
  );
}

function CourseSpecimen() {
  const [mode, setMode] = useState("echauffement");
  return (
    <article className="component-tile">
      <h3>Carte d’exercice</h3>
      <p className="tile-note">La carte indique les touches à travailler, le geste attendu et l’action pour commencer.</p>
      <Tabs value={mode} onValueChange={setMode} className="sample-tabs">
        <TabsList aria-label="Aperçu de carte par parcours">
          {modes.map((item) => <TabsTrigger key={item} value={item}>{lessons[item].label}</TabsTrigger>)}
        </TabsList>
        {modes.map((item) => {
          const lesson = lessons[item];
          return (
            <TabsContent key={item} value={item}>
              <Card className={"lesson-sample sample-" + item}>
                <CardHeader>
                  <div className="sample-key-pair" aria-hidden="true">
                    {lesson.keys.map((key) => <Kbd key={key.symbol}>{key.symbol}</Kbd>)}
                  </div>
                  <CardTitle>{lesson.title}</CardTitle>
                </CardHeader>
                <CardContent>{lesson.instruction}</CardContent>
                <CardFooter><SessionDialog mode={item}><Play size={15} /> Essayer</SessionDialog></CardFooter>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </article>
  );
}

export function ComponentsShowcase() {
  return (
    <div className="component-grid">
      <div className="component-column">
        <ButtonSpecimen />
        <CourseSpecimen />
      </div>
      <div className="component-column">
        <article className="component-tile">
          <h3>Saisie et progression</h3>
          <p className="tile-note">Tape la série ci-dessous pour voir le curseur, la correction et le bilan en situation.</p>
          <TypingSpecimen short />
        </article>
        <article className="component-tile status-samples">
          <h3>États de séance</h3>
          <p className="tile-note">Une icône et un libellé rendent chaque état reconnaissable, même sans la couleur.</p>
          <div className="badge-line">
            <Badge variant="outline" className="tag-neutral"><Circle /> À faire</Badge>
            <Badge variant="outline" className="tag-active"><CircleDot /> En cours</Badge>
            <Badge variant="outline" className="tag-success"><Check /> Réussi</Badge>
            <Badge variant="outline" className="tag-error"><CircleAlert /> À revoir</Badge>
          </div>
        </article>
      </div>
    </div>
  );
}

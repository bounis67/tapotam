export type Passage = { id: string; title: string; theme: string; sentences: string[]; revision?: number };
export const library: Passage[] = [
  {
    id: "matin",
    title: "Le café du matin",
    theme: "Quotidien",
    sentences: [
      "L’arôme du café emplit doucement la cuisine.",
      "Une tasse chauffe entre deux mains pendant que la ville ouvre ses rideaux.",
      "Au bout de la rue, quelqu’un sort les chaises sur le trottoir.",
    ],
  },
  {
    id: "gare",
    title: "Sur le quai",
    theme: "Quotidien",
    sentences: [
      "Le train entre en gare avec trois minutes d’avance.",
      "Un voyageur replie son journal et laisse passer une famille chargée de valises.",
      "La voix du haut-parleur annonce déjà le prochain départ.",
    ],
  },
  {
    id: "marche",
    title: "Un jour de marché",
    theme: "Quotidien",
    sentences: [
      "Au marché, les premières fraises attirent les regards.",
      "Le marchand pèse une poignée de cerises, puis glisse un abricot dans le sac.",
      "La monnaie tinte au fond de la caisse.",
    ],
  },
  {
    id: "cuisine",
    title: "La pâte à pain",
    theme: "Quotidien",
    sentences: [
      "La farine s’étale en nuage sur la table.",
      "On ajoute l’eau petit à petit et la pâte finit par se détacher des doigts.",
      "Elle lèvera près de la fenêtre, sous un linge propre.",
    ],
  },
  {
    id: "sentier",
    title: "Le sentier des fougères",
    theme: "Nature",
    sentences: [
      "Sous les fougères, le sentier garde la fraîcheur de la nuit.",
      "Un rayon traverse les branches et fait briller une toile tendue entre deux herbes.",
      "Plus loin, on entend l’eau courir sur les galets.",
    ],
  },
  {
    id: "maree",
    title: "À marée basse",
    theme: "Nature",
    sentences: [
      "La mer a laissé de petites flaques dans les rochers.",
      "Un crabe s’immobilise à notre approche, puis disparaît sous un bouquet d’algues.",
      "La prochaine vague efface nos pas dans le sable.",
    ],
  },
  {
    id: "pluie",
    title: "Après la pluie",
    theme: "Nature",
    sentences: [
      "Chaque feuille porte une goutte au bord de sa pointe.",
      "Le jardin sent la terre fraîche et les oiseaux reprennent leur conversation.",
      "Une éclaircie dessine un carré de lumière sur le mur.",
    ],
  },
  {
    id: "montagne",
    title: "La ligne de crête",
    theme: "Nature",
    sentences: [
      "Le chemin grimpe en lacets jusqu’à la crête.",
      "À chaque détour, le village paraît plus petit et la vallée s’ouvre davantage.",
      "Arrivés en haut, nous prenons le temps de reprendre notre souffle.",
    ],
  },
  {
    id: "presse",
    title: "Sous la presse",
    theme: "Création",
    sentences: [
      "L’encre accroche la lumière sur les caractères de plomb.",
      "La feuille passe sous le rouleau et ressort marquée d’un titre bien net.",
      "L’imprimeuse la suspend au fil pour la laisser sécher.",
    ],
  },
  {
    id: "scene",
    title: "Avant le concert",
    theme: "Création",
    sentences: [
      "Une corde vibre dans la salle encore vide.",
      "La guitariste tourne une mécanique d’un quart de tour et écoute la note disparaître.",
      "Bientôt, le public prendra place au premier rang.",
    ],
  },
  {
    id: "terre",
    title: "Les mains du potier",
    theme: "Création",
    sentences: [
      "L’argile tourne entre les paumes du potier.",
      "D’un geste régulier, il fait monter la paroi du bol et en affine le bord.",
      "Un filet d’eau suffit à rendre la surface lisse.",
    ],
  },
  {
    id: "carnet",
    title: "Dans le carnet",
    theme: "Création",
    sentences: [
      "Sur la première page, un trait cherche sa direction.",
      "Le crayon hésite, repart et donne peu à peu un visage au personnage.",
      "La gomme laisse quelques miettes au creux de la reliure.",
    ],
  },
  {
    id: "atelier",
    title: "Le clavier de l’atelier",
    theme: "Technique",
    sentences: [
      "Les touches F et J portent chacune un petit relief.",
      "Ces repères permettent aux index de retrouver leur place pendant que les yeux restent sur le texte.",
      "Les autres doigts se rangent de part et d’autre.",
    ],
  },
  {
    id: "orbite",
    title: "Une nuit à l’observatoire",
    theme: "Technique",
    sentences: [
      "À 22 h 15, le télescope se tourne vers Saturne.",
      "Le moteur compense lentement la rotation de la Terre.",
      "Sur l’écran de contrôle, les anneaux apparaissent dans le champ de l’objectif.",
    ],
  },
  {
    id: "plan",
    title: "Lire un plan",
    theme: "Technique",
    sentences: [
      "Sur le plan, un carreau représente deux mètres.",
      "La ligne bleue traverse la cour et s’arrête devant l’escalier.",
      "On mesure une seconde fois avant de reporter la distance sur le terrain.",
    ],
  },
  {
    id: "bois",
    title: "Le tiroir sur mesure",
    theme: "Technique",
    sentences: [
      "La règle indique 24,5 cm entre les deux montants.",
      "Le menuisier trace un repère fin et coupe la planche dans le sens du fil.",
      "Le tiroir glisse enfin sans accrocher.",
    ],
  },
];
export function passageText(p: Passage, full: boolean) {
  if (full || p.sentences.length > 1) return full ? p.sentences.join(" ") : p.sentences[0];
  return p.sentences[0].split(/\s+/u).slice(0, 18).join(" ");
}
export function normalizePassage(text: string) {
  return text.normalize("NFC").trim().replace(/\s+/gu, " ");
}

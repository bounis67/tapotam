export type Lesson = {
  id: string;
  title: string;
  unit: string;
  keys: string;
  gesture: string;
  lines: [string, string];
  recall: [string, string];
};

export const course: Lesson[] = [
  { id: "les-reperes", title: "Placer ses dix doigts", unit: "Les appuis", keys: "fj",
    gesture: "Sur un AZERTY français, pose la main gauche sur Q, S, D, F et la droite sur J, K, L, M. Les index sentent les reliefs de F et J. Garde les pouces près de la barre d’espace.",
    lines: ["jj ff jj ff", "jf fj jffj fjjf"], recall: ["ff jj jf fj", "fjjf jffj jf fj"] },
  { id: "les-majeurs", title: "Ajouter D et K", unit: "Les appuis", keys: "dk",
    gesture: "Pose le majeur gauche sur D et le droit sur K. Passe de J à D en alternant les mains, puis reviens aux touches de repos.",
    lines: ["dd kk jd dj", "jd fk kj df jdkf"], recall: ["kd dj jf dk", "dfkj jkdf jd fk"] },
  { id: "les-premiers-mots", title: "Écrire ses premiers mots", unit: "Les appuis", keys: "ae",
    gesture: "Monte du Q vers A avec le petit doigt gauche et du D vers E avec le majeur gauche. Reviens à la rangée de repos après chaque geste.",
    lines: ["da de ja je", "je de jade fade"], recall: ["ed da ej ja", "jade de jade"] },
  { id: "la-rangee-de-repos", title: "Élargir ses appuis", unit: "Les appuis", keys: "qslm",
    gesture: "Sur la rangée de repos, les annulaires trouvent S et L. Les petits doigts trouvent Q et M.",
    lines: ["qs sl lm mq", "la dame se lasse"], recall: ["ms lq qs lm", "elle se lasse"] },
  { id: "au-centre", title: "Atteindre G et H", unit: "Les enchaînements", keys: "gh",
    gesture: "Depuis F, étire l’index gauche vers G. Depuis J, déplace l’index droit vers H, puis ramène les deux index sur leurs repères.",
    lines: ["fg jh gf hj", "sage gage halle"], recall: ["hf gj jh fg", "le sage se lasse"] },
  { id: "les-index-en-haut", title: "Monter avec les index", unit: "Les enchaînements", keys: "rtyu",
    gesture: "Les index quittent la rangée de repos pour atteindre R et T à gauche, Y et U à droite.",
    lines: ["fr ft jy ju", "tu gardes le rythme"], recall: ["tr yu ju fr", "je garde le rythme"] },
  { id: "le-haut-du-clavier", title: "Parcourir la rangée haute", unit: "Les enchaînements", keys: "ziop",
    gesture: "Z se trouve au-dessus de S. À droite, utilise le majeur pour I, l’annulaire pour O et le petit doigt pour P.",
    lines: ["sz ki lo mp", "il pose la lime"], recall: ["pi zo ip oz", "je pose la radio"] },
  { id: "la-rangee-basse", title: "Descendre à gauche", unit: "Les enchaînements", keys: "wxcvb",
    gesture: "Descends vers W, X et C avec le petit doigt, l’annulaire et le majeur. L’index gauche atteint V et B.",
    lines: ["qw sx dc fv fb", "le boxeur vise la cible"], recall: ["bw vc cx wx", "le public observe"] },
  { id: "les-phrases", title: "Relier les mots", unit: "Les phrases", keys: "n,;:!",
    gesture: "L’index droit descend vers N. Repère les signes de ponctuation à droite et utilise le pouce pour séparer les mots.",
    lines: ["jn n, n; n: n!", "un mot, puis un autre !"], recall: ["nn , ; : !", "un mot : bonjour !"] },
  { id: "les-accents", title: "Garder les accents", unit: "Les phrases", keys: "éèàçù",
    gesture: "Repère É, È, À, Ç et Ù sur ton clavier. Lis le mot en entier avant de commencer à le taper.",
    lines: ["é è à ç ù", "où ça mène déjà"], recall: ["à è é ù ç", "déjà très près"] },
  { id: "les-majuscules", title: "Ponctuer une phrase", unit: "Les phrases", keys: "A.'?",
    gesture: "Pour une majuscule, maintiens Maj avec la main opposée à celle de la lettre. Repère aussi le point, l’apostrophe et le point d’interrogation.",
    lines: ["Aa Jj. L' ?", "Jade aime l'été."], recall: ["Ff Dd. J' ?", "Où est Jade ?"] },
  { id: "les-chiffres", title: "Mêler chiffres et phrases", unit: "Les phrases", keys: "0123456789",
    gesture: "Repère les chiffres sur la rangée du haut. Sur un AZERTY français classique, maintiens Maj pour les saisir.",
    lines: ["12 34 56 78 90", "Jade a 20 livres."], recall: ["90 71 52 43 68", "Il arrive à 15 h."] },
];

export const findLesson = (id: string) => course.find((lesson) => lesson.id === id);

export function lessonLines(lesson: Lesson, recall: boolean, weakKeys: string): [string, string] {
  const lines = recall ? lesson.recall : lesson.lines;
  const weak = [...weakKeys].filter((key) => lines.join("").toLowerCase().includes(key) && /\p{L}/u.test(key)).slice(0, 2);
  if (!weak.length) return [...lines];
  const first = weak[0];
  const contrast = weak[1] ?? [...lines.join("")].find((letter) => /\p{L}/u.test(letter) && letter.toLowerCase() !== first)?.toLowerCase();
  if (!contrast) return [...lines];
  return [[first + first, contrast + first, first + contrast, contrast + first + first].join(" "), lines[1]];
}

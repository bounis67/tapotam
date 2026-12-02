export type Series = [string, string, string];
export type Lesson = {
  id: string;
  title: string;
  unit: string;
  keys: string;
  gesture: string;
  goal: string;
  lines: Series;
  recall: Series;
};
export const chapters = [
  { title: "Prendre appui", description: "Poser les doigts, changer de main et écrire ses premiers mots." },
  {
    title: "Relier les touches",
    description: "Quitter la rangée de repos et y revenir sans perdre ses repères.",
  },
  {
    title: "Prendre du rythme",
    description: "Utiliser tout l’alphabet, espacer les mots et lire par petits groupes.",
  },
  {
    title: "Écrire en français",
    description: "Saisir les accents, les majuscules et la ponctuation d’une conversation.",
  },
  { title: "Le clavier au quotidien", description: "Taper une heure, un prix, une adresse et une liste." },
  {
    title: "Gagner en autonomie",
    description: "Passer d’un geste isolé à des messages et des passages complets.",
  },
] as const;
function lesson(
  chapter: number,
  id: string,
  title: string,
  keys: string,
  goal: string,
  gesture: string,
  lines: Series,
  recall: Series,
): Lesson {
  return { id, title, unit: chapters[chapter - 1].title, keys, goal, gesture, lines, recall };
}
export const course: Lesson[] = [
  lesson(
    1,
    "les-reperes",
    "Placer ses dix doigts",
    "fj",
    "Retrouver F et J et alterner les index.",
    "Pose les doigts gauches sur Q, S, D, F et les droits sur J, K, L, M. Les deux index sentent le relief de F et J. Un pouce se charge de l’espace.",
    ["jj ff jj ff", "jf fj jffj fjjf", "fj jf ff jj fj"],
    ["ff jj jf fj", "fjjf jffj jf fj", "jf ff fj jj jf"],
  ),
  lesson(
    1,
    "les-majeurs",
    "Ajouter D et K",
    "dk",
    "Passer des index aux majeurs sans déplacer les mains.",
    "Le majeur gauche se pose sur D et le droit sur K. Laisse les index en contact avec leurs repères entre deux mouvements.",
    ["dd kk jd dj", "jd fk kj df jdkf", "fj dk jf kd fj"],
    ["kd dj jf dk", "dfkj jkdf jd fk", "fj jk df kd jf"],
  ),
  lesson(
    1,
    "alterner-les-mains",
    "Changer de main",
    "fjdk",
    "Enchaîner quatre touches dans un ordre imprévu.",
    "Lis un petit groupe à la fois. Prépare le mouvement de l’autre main pendant que la première termine son geste.",
    ["dj fk jd kf", "djfk kfjd jdfk", "jf dk fj kd jdkf"],
    ["kf jd fk dj", "kfjd djfk fkjd", "df jk kj fd jdkf"],
  ),
  lesson(
    1,
    "les-premiers-mots",
    "Écrire ses premiers mots",
    "ae",
    "Former des mots à partir de six lettres.",
    "Monte du Q vers A avec le petit doigt gauche et du D vers E avec le majeur gauche. Reviens à la rangée de repos.",
    ["da de ja je", "je de jade fade", "dada jade fade"],
    ["ed da ej ja", "jade fade je de", "jade dada fade"],
  ),
  lesson(
    1,
    "la-rangee-de-repos",
    "Élargir ses appuis",
    "qslm",
    "Distinguer les annulaires et les petits doigts.",
    "Les annulaires prennent S et L. Les petits doigts trouvent Q et M. Garde les poignets souples pendant les doubles lettres.",
    ["qs sl lm mq", "la dame se lasse", "elle se lasse de la salle"],
    ["ms lq qs lm", "elle se lasse", "la salle de jade"],
  ),
  lesson(
    2,
    "au-centre",
    "Atteindre G et H",
    "gh",
    "Étendre l’index vers le centre et le ramener.",
    "L’index gauche va de F à G et le droit de J à H. Déplace un doigt à la fois.",
    ["fg jh gf hj", "sage gage halle", "le sage de la halle"],
    ["hf gj jh fg", "le sage se lasse", "la dame sage"],
  ),
  lesson(
    2,
    "doubles-lettres",
    "Doser les lettres doubles",
    "ls",
    "Faire deux frappes nettes avec le même doigt.",
    "Relâche la touche entre les deux frappes. Écoute les deux petits contacts au lieu de maintenir la touche enfoncée.",
    ["ll ss ll ss", "salle lasse elle", "elle a les salles"],
    ["ss ll ss ll", "salles halles", "la dame se lasse"],
  ),
  lesson(
    2,
    "les-index-en-haut",
    "Monter avec les index",
    "rtyu",
    "Atteindre la rangée supérieure avec les index.",
    "La gauche atteint R et T. La droite atteint Y et U. Utilise F et J pour retrouver le centre.",
    ["fr ft jy ju", "tu gardes le rythme", "je garde les gestes"],
    ["tr yu ju fr", "je garde le rythme", "tu gardes tes gestes"],
  ),
  lesson(
    2,
    "le-haut-du-clavier",
    "Parcourir la rangée haute",
    "ziop",
    "Répartir Z, I, O et P entre les doigts extérieurs.",
    "Z est au-dessus de S. À droite, le majeur prend I, l’annulaire O et le petit doigt P.",
    ["sz ki lo mp", "il pose la lime", "je pose la radio"],
    ["pi zo ip oz", "il ose la pause", "la radio repose"],
  ),
  lesson(
    2,
    "mots-proches",
    "Distinguer des mots proches",
    "aeiou",
    "Repérer la voyelle qui change au milieu du mot.",
    "Lis chaque mot avant de commencer. Garde la même cadence lorsque seule la voyelle change.",
    ["la le lu il", "pile pale pose mise", "la pile est sur la dalle"],
    ["il lu la le", "mare mire muse", "il pose la pile"],
  ),
  lesson(
    3,
    "la-rangee-basse",
    "Descendre à gauche",
    "wxcvb",
    "Atteindre le bas du clavier puis remonter.",
    "W, X et C reviennent au petit doigt, à l’annulaire et au majeur gauches. L’index atteint V et B.",
    ["qw sx dc fv fb", "le boxeur vise la cible", "le public observe le boxeur"],
    ["bw vc cx wx", "le public observe", "la cible est visible"],
  ),
  lesson(
    3,
    "les-phrases",
    "Relier les mots",
    "n,;:!",
    "Franchir un espace en conservant le rythme.",
    "L’index droit descend vers N. Le pouce sépare les mots pendant que les autres doigts préparent le mot suivant.",
    ["jn n, n; n: n!", "un mot, puis un autre !", "un mot : bonjour !"],
    ["nn , ; : !", "un bon mot, puis deux", "un texte court et clair !"],
  ),
  lesson(
    3,
    "sons-frequents",
    "Enchaîner les sons fréquents",
    "ouenan",
    "Automatiser les groupes OU, ON, EN et AN.",
    "Essaie de lire chaque paire comme un seul son. Sépare ensuite deux syllabes avec une courte pause.",
    ["ou on en an", "nous entrons en chantant", "on entend un son dans le vent"],
    ["an en on ou", "un bouton en coton", "nous marchons dans le vent"],
  ),
  lesson(
    3,
    "changements-de-main",
    "Régulariser l’alternance",
    "djru",
    "Conserver une frappe régulière sur des mots entiers.",
    "Ralentis au changement de main qui te surprend. Refais le mot entier pour garder le contexte du mouvement.",
    ["di ur ja le", "jardin rideau lundi", "un rideau danse au jardin"],
    ["je id ru al", "radio lundi jardin", "lundi, le jardin ouvre"],
  ),
  lesson(
    3,
    "premiere-lecture",
    "Lire une ligne complète",
    "az",
    "Garder sa place du premier au dernier mot.",
    "Laisse les yeux prendre un mot d’avance. Si une lettre t’échappe, corrige-la et reprends le groupe.",
    ["le vent du matin", "au loin, le jour se devine", "sur le chemin du retour, le vent tombe"],
    ["un matin de juin", "le bruit du vent diminue", "le soleil passe entre les branches"],
  ),
  lesson(
    4,
    "les-accents",
    "Garder les accents",
    "éèàçù",
    "Distinguer la lettre accentuée dans le mot.",
    "Repère É, È, À, Ç et Ù sur ton clavier. Lis d’abord le mot pour prévoir le déplacement du doigt.",
    ["é è à ç ù", "où ça mène déjà", "la façade est très éclairée"],
    ["à è é ù ç", "déjà très près", "où est passée la clé"],
  ),
  lesson(
    4,
    "les-majuscules",
    "Ouvrir et fermer la phrase",
    "A.'?",
    "Utiliser Maj avec la main opposée.",
    "Maintiens Maj du côté opposé à la lettre. Relâche-la avant de poursuivre le mot.",
    ["Aa Jj. L' ?", "Jade aime l'été.", "Où est Jade ? Elle arrive."],
    ["Ff Dd. J' ?", "Où est Jade ?", "Paul a trouvé la clé."],
  ),
  lesson(
    4,
    "apostrophes",
    "Passer l’apostrophe",
    "'",
    "Taper les élisions sans ajouter d’espace.",
    "Frappe l’apostrophe, puis enchaîne directement sur la voyelle. Utilise l’apostrophe droite du modèle.",
    ["l'a d'e j'ai", "l'eau d'avril", "J'écoute l'eau couler dans l'allée."],
    ["j'y l'o d'a", "l'été d'hier", "L'atelier ouvre aujourd'hui."],
  ),
  lesson(
    4,
    "accents-composes",
    "Composer un accent",
    "âêîôûëïü",
    "Former un accent circonflexe ou un tréma.",
    "Sur l’AZERTY classique, frappe la touche d’accent près de P, puis la voyelle. Pour le tréma, presse Maj avec la touche d’accent.",
    ["â ê î ô û ë ï ü", "forêt île côté maïs", "La forêt couvre le côté de la colline."],
    ["ê ï ô â", "Noël rêve naïf", "Un canoë longe la côte."],
  ),
  lesson(
    4,
    "dialogue",
    "Ponctuer un dialogue",
    '"-',
    "Insérer une citation et marquer une question.",
    "Repère la ponctuation avant de commencer chaque réplique. Respecte les espaces du modèle.",
    ['- : ? ! "', 'Elle dit : "Bonjour !"', "Est-ce ici ? Oui, entre !"],
    ["! ? : -", 'Il dit : "Salut, Jade !"', "As-tu la clé ? Je l'ai."],
  ),
  lesson(
    5,
    "les-chiffres",
    "Mêler chiffres et phrases",
    "0123456789",
    "Passer du texte aux chiffres avec précision.",
    "Sur un AZERTY français classique, maintiens Maj pour les chiffres de la rangée supérieure.",
    ["12 34 56 78 90", "Jade a 20 livres.", "Le train 42 part à 15 h."],
    ["90 71 52 43 68", "Il arrive à 15 h.", "Il reste 12 places au rang 3."],
  ),
  lesson(
    5,
    "heures-dates",
    "Écrire une date et une heure",
    "/",
    "Alterner chiffres et séparateurs.",
    "Traite chaque date comme trois groupes. Sur cette disposition, la barre oblique s’obtient avec Maj et la touche des deux-points.",
    ["08/04 12:45", "Le 18/06 à 09:30.", "Rendez-vous le 24/09 à 16:15."],
    ["07:20 13/11", "Le 03/05 à 11:00.", "Le bus part le 12/08 à 07:45."],
  ),
  lesson(
    5,
    "prix-mesures",
    "Noter des mesures et des prix",
    "€%",
    "Saisir les décimales, le pourcentage et l’euro.",
    "La virgule sépare les décimales. Sur l’AZERTY français classique, Alt Gr avec E donne le symbole euro.",
    ["2,50 € 15 %", "Le lot coûte 12,40 €.", "La remise de 10 % porte le prix à 18 €."],
    ["5 % 7,80 €", "Un ruban de 2,5 m.", "Le tissu coûte 9,90 € le mètre."],
  ),
  lesson(
    5,
    "adresses",
    "Taper une adresse électronique",
    "@_+",
    "Franchir l’arobase et les signes d’une adresse.",
    "Repère la position d’Alt Gr. Sur la disposition classique, Alt Gr avec la touche 0 produit @.",
    ["@ _ + . -", "jade@exemple.fr", "contact_atelier+stage@exemple.fr"],
    ["_ @ . +", "paul@exemple.fr", "info+lecture@exemple.fr"],
  ),
  lesson(
    5,
    "parentheses",
    "Organiser une liste",
    "()",
    "Ouvrir et refermer une parenthèse dans une phrase.",
    "Lis les deux limites du groupe entre parenthèses. Reprends la phrase dès que tu as tapé la parenthèse fermante.",
    ["(a) (12) ;", "Deux tailles (S et M).", "Prévoir du papier (3 feuilles), un crayon et une règle."],
    ["(1) (2) (3)", "Le groupe (8 élèves) arrive.", "Apporte les clés (porte A) et le dossier."],
  ),
  lesson(
    6,
    "noms-propres",
    "Respecter les noms propres",
    "Aj",
    "Placer chaque majuscule au bon endroit.",
    "Anticipe la main qui tiendra Maj. Les espaces entre les noms restent de simples espaces.",
    ["Jade Paul Lyon", "Lina visite Paris.", "Samedi, Jade et Noé prennent le train pour Lille."],
    ["Noé Léa Tours", "Paul rentre à Lyon.", "Léa retrouve Hugo devant la gare de Nice."],
  ),
  lesson(
    6,
    "consignes",
    "Transcrire une consigne",
    "12",
    "Conserver l’ordre des actions et leurs quantités.",
    "Lis une instruction à la fois. Vérifie les chiffres et les unités avant de passer à la suivante.",
    [
      "12 cm, 3 plis.",
      "Coupe le papier en 4 bandes.",
      "Plie chaque bande en deux, puis marque un trait à 3 cm.",
    ],
    [
      "6 min, 2 tours.",
      "Note la mesure (15 cm).",
      "Place le livre à plat, puis reporte sa largeur sur la feuille.",
    ],
  ),
  lesson(
    6,
    "message",
    "Rédiger un message complet",
    "'?",
    "Franchir sans hésitation les apostrophes et la ponctuation.",
    "Lis le message pour en comprendre le sens. Garde les yeux sur le modèle au passage d’une phrase à la suivante.",
    [
      "Bonjour, à demain !",
      "J'ai déposé les clés à l'accueil.",
      "Peux-tu prendre le dossier bleu ? Nous en aurons besoin à 14 h.",
    ],
    [
      "Merci, à mardi.",
      "Le colis est arrivé ce matin.",
      "Je l'ai laissé sur la table. Tu peux le récupérer ce soir.",
    ],
  ),
  lesson(
    6,
    "endurance",
    "Garder un rythme sur la durée",
    "es",
    "Soutenir une frappe confortable sur un passage continu.",
    "Choisis une cadence que tu pourrais tenir tout le paragraphe. Détends les mains entre les séries.",
    [
      "Une ligne après l'autre.",
      "Le matin, les volets s'ouvrent un à un sur la place encore vide.",
      "Une chaise glisse, la machine à café démarre et les premières conversations traversent la rue.",
    ],
    [
      "Le jour se lève.",
      "Dans le jardin, un merle quitte la branche la plus basse.",
      "Il traverse le sentier et se pose sur le muret encore humide de la pluie de la nuit.",
    ],
  ),
  lesson(
    6,
    "bilan",
    "Réunir tous les gestes",
    "fj",
    "Lire, ponctuer et chiffrer un texte avec une seule cadence.",
    "Commence avec le guide si tu en as besoin. Essaie la dernière série en le repliant, puis regarde ta précision.",
    [
      "F et J, 30 jours.",
      "L'atelier ouvre à 09:30. L'entrée coûte 4,50 €.",
      "Le 12/06, apporte un carnet (format A5) et un crayon. Tu peux écrire à jade@exemple.fr.",
    ],
    [
      "J et F, 3 repères.",
      "La séance du 08/10 débute à 14 h.",
      "Rendez-vous à l'accueil : le groupe de 12 élèves partagera trois tables, près de la fenêtre.",
    ],
  ),
];
export const findLesson = (id: string) => course.find((item) => item.id === id);

export function lessonLines(lesson: Lesson, recall: boolean, weakKeys: string, round = 0): Series {
  const base = recall ? lesson.recall : lesson.lines;
  const lines: Series = [...base];
  if (recall && round === 1) {
    lines[0] = base[0].split(" ").reverse().join(" ");
    lines[1] = lesson.lines[1];
  }
  if (recall && round >= 2) {
    lines[1] = lesson.lines[2];
    lines[2] = base[2];
  }
  const known = lines.join("").toLowerCase();
  const weak = [...weakKeys].filter((key) => known.includes(key) && /\p{L}/u.test(key)).slice(0, 2);
  if (!weak.length) return lines;
  const first = weak[0];
  const contrast = weak[1] ?? [...known].find((key) => /\p{L}/u.test(key) && key !== first);
  if (contrast)
    lines[0] = [first + first, contrast + first, first + contrast, contrast + first + first].join(" ");
  return lines;
}

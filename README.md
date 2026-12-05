# Tapotam

Tapotam est un atelier pour apprendre à taper sans regarder le clavier. Les séances sont courtes et se déroulent en français.

## Lancer le projet

Depuis la racine du dépôt, ces commandes installent les dépendances et lancent le serveur avec Node.js 22.18 ou ultérieur.

```sh
npm ci
npm run setup
npm run dev
```

Ouvrir [l’atelier local](http://127.0.0.1:3000). La commande de préparation crée la configuration locale, génère un secret NextAuth et applique les migrations à la base SQLite. Elle peut être relancée sur une base existante. Les variables attendues figurent dans `.env.example`.

## Les modes de l’atelier

**Apprendre** propose trente leçons d’AZERTY français en six chapitres. La première explique où poser les dix doigts. Le parcours avance vers les mots, les accents composés, les horaires, les prix, les adresses et la transcription de passages entiers. Le clavier indique la touche et le doigt attendus. L’élève peut masquer ce guide.

Chaque leçon forme un passage continu. Le ruban défile au-dessus du clavier et des deux mains en SVG. Une frappe correcte fait avancer le curseur, une erreur laisse la touche attendue en évidence. Le compte sauvegarde la position et les compteurs d’erreurs au fil de la frappe. Finir le passage une fois ouvre la leçon suivante, quelle que soit la précision. Les positions déjà validées dans les anciennes séances sont conservées.

L’onglet Apprentissage propose la prochaine leçon à découvrir. L’onglet Révisions regroupe les rappels indépendamment de la progression dans les leçons. Un rappel réussi à 90 % de précision fait avancer son calendrier. Les rappels sont prévus à J+3, J+7 et J+30 après la première validation. Une révision manquée reste à faire. Si l’élève reprend en retard, les intervalles restants repartent du rappel effectivement réussi (4 puis 23 jours). Un entraînement anticipé conserve l’échéance. Les échéances sont calculées en jours calendaires UTC.

**Libre** ouvre sur les 37 chapitres du *Tour du monde en quatre-vingts jours*. Un passage court, cinq minutes de texte ou un chapitre entier reprennent au même caractère. Le marque-page est local en mode invité et synchronisé sur le compte après connexion. Le sommaire permet aussi d’explorer un chapitre sans déplacer ce marque-page. L’onglet « Textes et échauffements » conserve les seize textes originaux, les textes personnels et leurs brouillons.

Le roman de Jules Verne est dans le domaine public. La transcription de Wikisource, ses crédits, les adaptations de présentation et la copie adaptée pour la frappe relèvent de la licence CC BY-SA 4.0. Les conditions de la licence Tapotam s’appliquent au logiciel. Les crédits figurent dans le lecteur et dans le fichier du roman. [Transcription et historique](https://fr.wikisource.org/wiki/Le_Tour_du_monde_en_quatre-vingts_jours/Texte_entier) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr).

**Jouer** propose la traversée de la rivière avec les touches déjà travaillées, les cinq mots sans faute et le sprint de 30 ou 60 secondes. Les trois jeux et le mode Libre sont accessibles sans compte.

Chaque leçon commence par un essai guidé. Le geste se revoit pendant le passage. Le guidage s’estompe dans le dernier quart et se réactive à la demande. Recommencer crée une tentative indépendante et conserve les acquis. En développement, les entrées de compte utilisent l’hôte local configuré dans `NEXTAUTH_URL`.

## Comptes et données

L’inscription demande un e-mail et un mot de passe. NextAuth 4 gère la connexion et la session dans un cookie chiffré. Son fournisseur Credentials vérifie le mot de passe auprès des utilisateurs stockés par Prisma. Les mots de passe sont hachés avec scrypt et un sel aléatoire individuel.

Prisma conserve les tentatives et les échéances par utilisateur. Le serveur enregistre le préfixe correctement saisi et les compteurs d’erreurs par caractère attendu. Les caractères tapés par erreur restent dans l’onglet. Le compte propose la confirmation d’adresse, le renvoi du lien, la récupération d’un mot de passe, le changement de mot de passe ou d’adresse et la suppression du compte. L’inscription ouvre immédiatement le parcours. La confirmation d’adresse se fait depuis un courriel avec le mot de passe du compte. Changer les identifiants révoque les sessions précédentes.

Les liens à usage unique sont stockés sous forme d’empreintes. Le lien de récupération expire après 30 minutes, la confirmation initiale après 24 heures et le changement d’adresse après une heure. Un simple affichage du lien ne le consomme pas.

Pour héberger l’instance officielle, configurer `NEXTAUTH_URL` avec l’URL HTTPS publique, un `NEXTAUTH_SECRET` propre à l’instance et `DATABASE_URL` vers un fichier SQLite sur un volume persistant. Fournir `SMTP_URL` et un expéditeur `MAIL_FROM` autorisé chez le fournisseur de courrier. Le transport distant utilise TLS. Appliquer les migrations avec `npm run db:migrate`, compiler avec `npm run build` puis lancer `npm start`.

En local sur une URL de boucle locale, si SMTP est absent, les messages restent dans `.local/mail`, hors de Git et des routes HTTP. L’opérateur peut les consulter avec `npm run mail:local`. Les liens affichés sont personnels.

## Organisation

| Emplacement | Rôle |
| --- | --- |
| `src/app/` | Pages de l’atelier, navigation, métadonnées et styles. |
| `src/features/learn/` | Leçons, clavier guidé, validation et calendrier des rappels. |
| `src/features/account/` | Formulaires, inscription et vérification des identifiants. |
| `prisma/` | Schéma et migrations des comptes, tentatives et acquis. |
| `src/features/play/` | Frappe libre et défi des cinq mots. |
| `src/features/practice/` | Échauffements locaux et mesure des erreurs de frappe. |
| `tests/` | Vérification du calcul des erreurs et des recommandations. |

La palette et les styles de l’interface se trouvent dans `src/app/globals.css`. Le parcours pédagogique peut évoluer indépendamment de la direction artistique.

La page [DA de l’application](http://localhost:3000/da) présente la palette, les typographies, les composants interactifs et leurs règles d’usage. Les composants shadcn/ui sont dans `src/components/ui`, avec leur licence MIT. Les variables de thème associées se trouvent dans `src/app/ui.css`.

## Vérifier une modification

```sh
npm test
npm run lint
npm run typecheck
npm run build
```

Après la compilation, `npm run test:browser` teste le parcours, les comptes, les modes de frappe et plusieurs tailles d’écran sur une base SQLite et une boîte de développement isolées. Sous Windows, le test utilise Chrome installé. Sur les autres plateformes, installer Chromium avec `npx playwright install chromium` ou choisir un navigateur avec `TAPOTAM_BROWSER_CHANNEL`.

## Licence

Tu peux installer Tapotam pour toi, le modifier et garder tes changements privés. Tu peux aussi créer un fork de travail sur GitHub et proposer une amélioration au dépôt officiel. Les forks GitHub de ce dépôt public sont visibles. Un clone local te permet de garder tes changements pour toi.

Publier une version indépendante, partager une copie ou héberger l’application pour d’autres personnes est interdit, même gratuitement. L’usage professionnel ou commercial d’une copie est également interdit. [Lire la licence Tapotam](LICENSE).

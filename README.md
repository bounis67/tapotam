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

**Apprendre** propose douze leçons d’AZERTY français. La première explique où poser les dix doigts. Les séries commencent avec F et J, ajoutent D et K, puis introduisent des mots, des accents, la ponctuation et les chiffres. Le clavier indique la touche et le doigt attendus. L’élève peut masquer ce guide.

Chaque leçon comprend une série de repères et une série d’enchaînements. La validation demande les deux textes exacts et au moins 90 % de précision. Le serveur rapporte la longueur des deux modèles à cette longueur augmentée du nombre de frappes erronées. Les lettres à reprendre reviennent avec une touche de contraste.

Le tableau de bord propose d’abord la révision échue la plus ancienne, puis la prochaine leçon débloquée. Les rappels sont prévus à J+3, J+7 et J+30 après la première validation. Une révision manquée reste à faire. Si l’élève reprend en retard, les intervalles restants repartent du rappel effectivement réussi (4 puis 23 jours). Un entraînement anticipé conserve l’échéance. Les échéances sont calculées en jours calendaires UTC.

**Libre** propose des phrases françaises et donne un bilan de précision. Les anciens échauffements et leur dernier bilan local y restent accessibles. **Jouer** tire cinq mots au sort et attribue un point par mot réussi du premier coup. Ces deux modes sont accessibles sans compte et indépendants du parcours.

## Comptes et données

L’inscription demande un e-mail et un mot de passe. NextAuth 4 gère la connexion et la session dans un cookie chiffré. Son fournisseur Credentials vérifie le mot de passe auprès des utilisateurs stockés par Prisma. Les mots de passe sont hachés avec scrypt et un sel aléatoire individuel.

Prisma conserve les tentatives et les échéances par utilisateur. Le serveur reçoit le modèle terminé et le nombre d’erreurs par caractère attendu. Les caractères saisis par erreur et la position physique des mains ne sont pas enregistrés.

Pour héberger l’instance officielle, configurer `NEXTAUTH_URL` avec l’URL HTTPS publique, un `NEXTAUTH_SECRET` propre à l’instance et `DATABASE_URL` vers un fichier SQLite sur un volume persistant. Appliquer les migrations avec `npm run db:migrate`, compiler avec `npm run build` puis lancer `npm start`.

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

## Licence

Tu peux installer Tapotam pour toi, le modifier et garder tes changements privés. Tu peux aussi créer un fork de travail sur GitHub et proposer une amélioration au dépôt officiel. Les forks GitHub de ce dépôt public sont visibles. Un clone local te permet de garder tes changements pour toi.

Publier une version indépendante, partager une copie ou héberger l’application pour d’autres personnes est interdit, même gratuitement. L’usage professionnel ou commercial d’une copie est également interdit. [Lire la licence Tapotam](LICENSE).

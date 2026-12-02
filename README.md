# Tapotam

Tapotam est un atelier pour apprendre à taper sans regarder le clavier. Les séances sont courtes et se déroulent en français.

## Lancer le projet

Depuis la racine du dépôt, ces commandes installent les dépendances et lancent le serveur avec Node.js 22.18 ou ultérieur.

```sh
npm ci
npm run dev
```

Ouvrir [l’atelier local](http://localhost:3000). Pour servir une compilation de production, utiliser `npm run build` puis `npm start`.

## Le premier parcours

1. **Échauffement.** Retrouver les repères tactiles F et J avec les index.
2. **Les bases.** Ajouter D et K et alterner entre les deux mains.
3. **Entraînement.** Recopier une courte phrase avec des accents et de la ponctuation.

L’élève peut choisir un exercice ou suivre la séance proposée sur l’accueil. Les corrections comptent dans le calcul de la précision. Après une erreur, la recommandation reprend jusqu’à deux lettres à travailler. Une erreur limitée aux espaces ou à la ponctuation invite à reprendre l’exercice. Une séance réussie fait avancer dans le parcours.

Le navigateur conserve le dernier bilan (exercice, précision, nombre d’erreurs et lettres à revoir). La saisie de l’élève reste dans le champ de l’exercice. Cette première version fonctionne sans compte.

## Organisation

| Emplacement | Rôle |
| --- | --- |
| `src/app/` | Pages de l’atelier, navigation, métadonnées et styles. |
| `src/features/practice/lessons.ts` | Contenu des exercices et choix de la prochaine séance. |
| `src/features/practice/scoring.ts` | Calcul de la précision et des lettres à revoir. |
| `src/features/practice/progress.ts` | Lecture et sauvegarde du dernier bilan dans le navigateur. |
| `src/features/practice/*.tsx` | Proposition de séance, saisie et restitution du bilan. |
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

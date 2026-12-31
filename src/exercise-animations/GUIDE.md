# Animations d'exercices : guide d'intégration

447 exercices, un personnage commun, un seul composant à utiliser : `<ExerciseAnimation exercise="Goblet squat" />`.

## 1. Copier les fichiers

Copie le dossier `exercise-animations` dans `src/` de ton projet, tel quel :

```
src/exercise-animations/
  index.ts                le seul fichier à importer
  ExerciseAnimation.tsx   le composant
  exercises/              un fichier par exercice (447)
  posters/                une image de secours par exercice
  engine/                 le moteur et le corps : à ne pas modifier
  check/                  le contrôle automatique des poses (n'est jamais envoyé dans l'app)
  demo/                   la page de démonstration
```

Dans le terminal de VS Code, à la racine du projet, installe la bibliothèque 3D :

```bash
npm install three@0.170.0
```

```bash
npm install --save-dev @types/three@0.170.0
```

**C'est bon si** `npm run build` se termine par `built in …` sans ligne `error`.
Un avertissement « chunks are larger than 500 kB » est normal : ce morceau n'est téléchargé qu'à la première animation affichée.

## 2. Voir la démo

```bash
npm run dev
```

Ouvre l'adresse affichée, en ajoutant `/src/exercise-animations/demo/index.html`
(en général http://localhost:5173/src/exercise-animations/demo/index.html).

**C'est bon si** le haut de la page indique « 447 animées sur 447 ». Cette page n'est pas publiée avec l'application.

## 3. Afficher une animation dans un écran

```tsx
import { ExerciseAnimation } from '../exercise-animations'

<ExerciseAnimation exercise="Goblet squat" size={320} />
```

| Réglage | Rôle | Par défaut |
|---|---|---|
| `exercise` | nom anglais ou identifiant du fichier | obligatoire |
| `size` | largeur, en pixels ou en CSS (`"100%"`) ; la hauteur suit en 4:5 | `"100%"` |
| `colors` | `{ main, help, body, short }`, un ou plusieurs | jaune, turquoise, gris, noir |
| `background` | fond CSS, ou `"transparent"` | gris foncé |
| `layer` | `"muscles"` ou `"fibres"` | `"muscles"` |
| `playing` | `true` / `false` pour commander la lecture depuis l'écran | automatique |
| `onPlayingChange` | prévient l'écran quand on touche le bouton | aucun |
| `controls` | bouton lecture / pause | affiché |
| `rotatable` | glisser le doigt fait tourner le personnage | non |
| `fallback` | affiché si l'exercice n'a pas d'animation (`null` pour ne rien afficher), ou si la 3D et l'image de secours échouent | « Animation à venir » |

Si le téléphone demande moins d'animations (`prefers-reduced-motion`), l'image reste fixe sur la pose clé et le bouton lecture reste disponible.
Si la 3D est impossible, trois images de l'exercice prennent le relais.

## 4. La relier à l'exercice Supabase

Aucune colonne ni aucun bucket à créer. Le lien se fait par `exercises.name`, le nom anglais, que l'application lit déjà.
Dans `src/components/ExerciseSheet.tsx` (déjà fait dans le paquet `coach-os-animations-447.zip`) :

```tsx
import { ExerciseAnimation } from '../exercise-animations'
```

puis, juste au-dessus de `<ExerciseImages … />` :

```tsx
<ExerciseAnimation exercise={e.name} size="100%" className="mx-auto max-w-80" rotatable fallback={null} />
```

**C'est bon si** la fiche « Goblet squat » s'anime, et si la fiche d'un exercice personnel reste comme avant.

Si tu renommes un exercice dans Supabase (colonne `name`), renomme aussi son fichier dans `exercises/` et son image dans `posters/`. Changer `name_fr` est sans effet.

Pour repérer les exercices sans animation, exécute ceci dans l'éditeur SQL de Supabase (lecture seule), puis compare avec les fichiers du dossier `exercises/` :

```sql
select name,
       trim(both '-' from regexp_replace(regexp_replace(lower(name), '[’'']', '', 'g'), '[^a-z0-9]+', '-', 'g')) as fichier
from public.exercises
order by organization_id nulls first, name;
```

**Facultatif : une animation existante pour un exercice personnel.** À appliquer seulement si tu en as besoin :

```sql
alter table public.exercises add column if not exists animation_slug text;
```

Ajoute ensuite `animation_slug` dans `src/athletes/exerciseLibrary.ts` (la liste des colonnes et le schéma : `animation_slug: z.string().nullable()`), et écris `exercise={e.animation_slug ?? e.name}`.

## 5. Ajouter un exercice

1. Crée `exercises/<identifiant>.ts`. L'identifiant est le nom anglais en minuscules, sans apostrophe, avec des tirets : « World's greatest stretch » donne `worlds-greatest-stretch`.
2. Pars du fichier le plus proche et change ses poses. Exemple complet, `tempo-goblet-squat.ts` :

```ts
import { exercise, GOBLET, rep, SQUAT, upright } from '../engine/kit'

export default exercise({
  name: 'Tempo goblet squat',               // exactement le nom anglais dans Supabase
  label: 'Squat gobelet lent',              // lu par les lecteurs d'écran
  main: ['quadriceps', 'fessiers'],
  help: ['abdominaux'],
  start: { ...SQUAT, arms: GOBLET },        // pose de départ
  ...rep({ depth: 1, tilt: 22 }, { go: 4 }), // pose d'arrivée, descente en 4 s
  grip: 0.7,
  props: upright([0, -0.6, 0.25]),          // haltère tenu verticalement
})
```

3. Enregistre : il apparaît tout seul. Ajoute son nom dans `demo/list.ts`, puis lance le contrôle du catalogue et `planche.mjs --affiches` (partie 5 bis).

Repères utiles :
- unités : 1 = 10 cm, angles en degrés ; `x` vers l'extérieur du corps, `y` vers le haut, `z` vers l'avant ;
- un membre est placé soit par son extrémité (`foot`, `hand` : elle reste fixe, le reste plie), soit par ses angles (`hip`, `bend`, `up`) ;
- les longueurs des membres sont fixes, le moteur calcule genoux et coudes ;
- `rep` aller-retour, `hold` étirement tenu, `sides` gauche puis droite, `sway` d'un bord à l'autre, `circle` cercle, `gait` marche ou course ;
- toutes les postures et tout le matériel prêts à l'emploi sont dans `engine/kit.ts`, tous les réglages d'une pose dans `engine/types.ts`.

Sans image dans `posters/`, l'animation fonctionne quand même ; seule l'image de secours manque.

## 5 bis. Corriger un exercice

Chaque exercice est seul dans son fichier `exercises/<identifiant>.ts` : le corriger ne change aucun autre exercice.
Deux exceptions touchent plusieurs exercices : les postures partagées de `engine/kit.ts` et le moteur (`engine/`).
Une cible écrite pour les deux côtés (`arms`, `legs`) s'écrit pour la gauche : `['thighL', …]` donne la cuisse gauche à la main gauche et la droite à la main droite. Pour poser les deux mains sur la même jambe, écris `armL` et `armR` séparément.

Pour attacher une charge, choisis la partie du corps qui la porte : elle la suit alors sur tout le mouvement.

| La charge repose sur | À écrire |
|---|---|
| le haut du dos | `barOnBack()` et `arms: BAR_BACK`, comme `back-squat` |
| les épaules, devant | `arms: BAR_FRONT`, comme `front-squat` |
| le pli des coudes | `barbell('elbows')`, comme `zercher-squat` |
| le haut des bras tendus | `barbell('upperArms')`, comme `zombie-squat` |
| les avant-bras (kettlebells) | `arms: KB_RACK` et `swing: [KB_SWING]`, comme `double-kettlebell-front-squat` |
| les clavicules, coudes dessous | `arms: BAR_PRESS`, comme `overhead-press` |
| les deux mains sous le disque d'un haltère | `...GOBLET` dans la posture, comme `goblet-squat` |

Pour imposer une règle pendant tout le mouvement, retour compris, écris le verrou dans chaque pose concernée :

| Règle | À écrire | Exemple |
|---|---|---|
| angle de coude constant | `flex: 6` sur le bras (degrés) ; ajoute `arc: true` pour des écartés | `straight-arm-pulldown`, `cable-fly` |
| coude immobile, seul l'avant-bras travaille | `still: true` | `skull-crusher` |
| curl : bras fixe, main qui ne tourne pas | `up`, `plane`, `turn`, `bend` et `still: true` ; seul `bend` change d'une pose à l'autre | `reverse-curl` |
| le poignet sert de pivot | `pivot: true` : `hand` place le poignet, `palm` ou `fingers` tourne | `wrist-curl` |
| pose traversée sans arrêt | `via: true` sur l'étape ; `through()` le fait déjà | `forward-lunge` |
| enchaînement de poses très différentes (haltérophilie, rameur) | `via: true` aussi : le moteur arrondit le passage et garde la longueur des membres | `clean-and-jerk` |
| bras tendus en haut d'un développé | monter la main jusqu'à 10° de flexion restante ; contrôle `lockout` | `decline-bench-press` |
| charge tenue à deux mains, coudes fixes | bras libre (`up`, `plane`, `bend`, `turn`, `still: true`), `turn` réglé pour garder l'écart des mains | `overhead-triceps-extension` |
| coude collé au corps pendant une rotation | `arms: elbowIn(angle)` | `cable-external-rotation` |
| genoux tendus | `lock: 1` sur la posture, sans `y` | `standing-calf-raise` |
| barre ou bras de machine rigide | `length: 22` sur la ligne, mesuré depuis `end` | `landmine-press` |
| charge dans le prolongement des bras | `along: true` | `kettlebell-swing` |

Une bande (`band`) ou une sangle (`strap`) est toujours dessinée par-dessus le corps : la règle est dans `engine/props.ts` (`OVER`), rien à écrire dans l'exercice.

`local: true` sur un bras : coude et main s'orientent avec le buste, donc la prise ne change pas quand il s'incline.
`swing` : angle de la charge autour de sa poignée, une valeur par pose.
Une barre qui passe devant le visage prend l'étape `PAST_FACE` ; un épaulé prend `PULL_TURN` à la montée et `PULL_DOWN` à la descente.

Contrôle ensuite l'exercice sur tout le mouvement :

```bash
node src/exercise-animations/check/run.mjs sumo-squat seated-cable-row
```

Il signale : à-coup (vitesse d'une articulation qui change de plus de 60 cm/s d'un seul coup au passage d'une pose), bras ou charge dans le corps, charge dans la tête, contact perdu (barre et dos, pli du coude, pied et plateforme, barre et butées), plateforme qui glisse de travers, segment qui change de longueur, saut brusque entre deux images, membre dans un accessoire, pied sans appui, cible hors de portée, passage sous le sol, pieds qui ne touchent jamais le sol, main qui glisse sur la barre ou entre dans la charge, barre rigide qui s'allonge.
Les règles propres à un exercice (coude ou genou verrouillé, coude fixe, départ aux clavicules, amplitude, appui permis) sont dans `check/rules.ts`, une ligne par exercice.
Les distances sont mesurées en 3D entre la charge et la peau : une superposition due à l'angle de vue ne compte pas.

Sans nom, les 447 sont contrôlés (environ deux minutes). Pour aller plus vite, lance `1/3`, `2/3` et `3/3` dans trois terminaux. **C'est bon si** la dernière ligne dit `aucun défaut nouveau`.
`check/connus.json` contient les écarts déjà acceptés ; `--tout` les affiche aussi. Après avoir vérifié à l'image un nouvel écart voulu, ajoute `--accepter`.
Les consignes de technique mesurables sont dans `check/technique.ts` : une fonction par consigne, et `TECHNIQUE` dit quels exercices doivent la respecter. Elles sont refusées comme les autres défauts.

| Consigne | Vérifie |
| --- | --- |
| `vertical` | la charge ne quitte pas sa verticale (1 cm) |
| `deep` | hanches sous les genoux au point le plus bas |
| `release` | ballon à 10 cm des mains au moins avant l'impact au sol |
| `feetToBar` | les deux pieds touchent la barre ensemble, puis les talons repassent derrière elle |
| `rack` | barre sur les épaules : bras parallèles (25° d'écart au plus) et levés d'au moins 55° |
| `level` | chaîne ou câble horizontal (2°) |
| `sequence` | rameur : jambes, buste, bras ; puis bras, buste, jambes |
| `strokeRhythm` | rameur : retour environ deux fois plus long que la traction, buste à peine en arrière |
| `touchChest` | développés à la barre : la barre effleure la poitrine en bas, sans y entrer |
| `slowReturn` | retour plus long que la traction d'au moins 10 % |
| `wrist` | poignet fixe (12°) |
| `forearm` | main au-dessus du coude, avant-bras à moins de 45° de la verticale |
| `lockout` | bras tendus en haut (12°) |
| `frontRack` | cleans et thruster, seulement quand la barre est posée : flexion d'épaule 70 à 90°, abduction, rotation, mains au-dessus des coudes, côtés identiques, bras sans saut d'angle ; pendant la poussée, coudes jamais plus écartés que les mains |
| `pressStart` | développé à la barre : mains 1 à 12 cm plus larges que les épaules, coudes un peu en avant, jamais plus écartés que les mains |
| `singleDip` | une seule flexion des genoux avant le verrouillage, en moins de 0,5 s, buste droit |
| `clearHead` | câble et barre hors de la tête |
| `aboveHead` | barre au-dessus du sommet du crâne |
| `elbowsDown` | tirage vertical : coudes sous les épaules, jamais derrière |
| `elbowOnly` | curl strict : coude fixe (1,5 cm), main qui ne tourne pas autour de l'avant-bras (6°) |
| `pivot` | curl de poignet : poignet fixe (1,5 cm), charge déplacée d'au moins 8 cm |
| `fistOnBar` | dips : barre dans l'axe du poing |
| `upright` | avant-bras vertical (6°) |
| `elbowToBack` | rowing en planche : coude au plus 9 cm au-dessus de l'épaule |
| `sideRange`, `flagRange`, `kickRange` | amplitude minimale : inclinaison latérale 45°, dragon flag, kickback 45° |
| `backToWall` | dos vers le mur, talons à son contact (2 cm) |

Prises : `FRONT_RACK` (cleans, thruster) ; `BAR_FRONT` (front squat, fente) ; `OVERHEAD_START`, `OVERHEAD_FACE`, `OVERHEAD_TOP` (overhead press et push press : coudes un peu en avant).

### Front rack à la barre

`engine/frontRack.ts` est la seule source de cette position pour thruster, clean and jerk, hang power clean, power clean et squat clean :
la pose (`FRONT_RACK`, annulée hors du rack par `RACK_OFF`), les plages (`RACK_LIMITS`), la mesure (`rackAngles`) et les consignes (`readRack`).

- Les angles sont mesurés par rapport au buste, ils restent donc valables quand il s'incline dans le squat. Flexion : 0° le long du buste, 90° devant. Abduction : positive vers l'extérieur. Rotation : 0° avant-bras dans le plan du bras, positive main vers l'extérieur.
- La flexion (70 à 90°) vient de la spécification. Abduction (−3 à 12°), rotation (−5 à 40°) et hauteur des mains (3 cm) sont des hypothèses à faire valider par un coach.
- `CLEAN_GRIP` fixe un seul écartement des mains, du sol au jeté. Prise plus large ou coudes plus hauts : l’avant-bras part davantage vers l’extérieur.
- `readRack` accepte des angles manquants et les déclare inconnus : une vidéo de profil seule ne permet de juger ni l'abduction ni la rotation.

```bash
node --test src/exercise-animations/check/front-rack.test.mjs
```

Pour comparer les exercices voisins à ces consignes, sans rien refuser (listes dans `FAMILIES`) :

```bash
node src/exercise-animations/check/run.mjs --famille
```

Contrôles valables pour tous les exercices (`check/equipment.ts`), lancés à chaque passage : poignet plié de plus de 15°, matériel fixe dans le corps (barre, banc, câble), main qui quitte une barre fixe, appui qui se décolle, boucle qui saute. Liste classée par gravité, sans refus :

```bash
node src/exercise-animations/check/run.mjs --anomalies
```

Consignes ajoutées dans `check/technique.ts` : `stacked` (charge au-dessus de l'avant-bras), `armsOnPad` (aisselles et bras sur le pupitre), `support` (appui final du muscle-up), et l'ordre jambes, buste, bras du rameur dans `sequence`. Pour un développé, décrire le trajet avec `track()` (kit) : un point par hauteur, le coude toujours sous la main.

Un appui obligatoire propre à un exercice (comme les butées du `pin-squat`) se déclare dans `check/contacts.ts`.
Un contrôle réussi ne remplace pas un coup d'œil.

Le catalogue entier se contrôle en une quinzaine de secondes :

```bash
node src/exercise-animations/check/catalogue.mjs
```

Il lit les exercices dans `supabase/migrations` et vérifie que chacun a son animation, son image et sa place dans `demo/list.ts`, qu'elle se charge, que la boucle se referme, que les angles des articulations sont possibles et qu'aucune n'est le doublon d'une autre. Un doublon se juge sur la position des articulations : deux gestes qui ne diffèrent que par la rotation de la tête, d'une main ou des orteils sont signalés à tort.
Pour un seul lot : `--migration=20261230` (début du nom des fichiers SQL) ; les défauts des autres exercices sont alors listés sans bloquer. **C'est bon si** la dernière ligne dit `aucun doublon.` Défauts relevés dans les anciennes animations : `check/A-REVOIR.md`.

La planche-contact photographie toutes les poses clés d'un lot, dans le dossier `planche-contact` (à regarder, puis à supprimer ; demande Playwright) :

```bash
node src/exercise-animations/check/planche.mjs --migration=20261230
```

`--tour=90` change l'angle de vue, `--affiches` refait les images de secours, `1/3`, `2/3`, `3/3` partagent le travail entre trois terminaux.

Après une correction, l'image de secours `posters/<identifiant>.webp` est à refaire pour montrer la nouvelle position.

## 6. Envoyer sur GitHub

```bash
git switch -c feat/exercise-animations
```

```bash
git add src/exercise-animations package.json package-lock.json
```

```bash
git status
```

Vérifie qu'aucun fichier `.env` n'apparaît, puis :

```bash
git commit -m "feat: animations des 447 exercices"
```

```bash
git push -u origin feat/exercise-animations
```

GitHub affiche alors un lien pour ouvrir la pull request.
Si tu as aussi modifié un écran, ajoute-le avec `git add src/components/ExerciseSheet.tsx` avant le commit.

## 7. Mode hors ligne (seulement avec la branche `feat/motion-pwa`)

Dans `pwa/plugin.ts`, remplace la ligne `const isMedia = …` par celle-ci, sinon l'installation de l'application téléchargerait les 447 images d'un coup :

```ts
const isMedia = (f: string) => /\.(mp4|bin|webp)$/.test(f) || /^assets\/(good|knees|heels|back|viewer|stage|catalog|prepare)[.-]/.test(f)
```

## Poids

| | Taille | Téléchargé |
|---|---|---|
| Moteur 3D | 145 Ko compressés environ | une fois, à la première animation |
| Calcul des mouvements, à part de l'affichage | 80 Ko compressés | une fois |
| Corps | 1,6 Mo | une fois |
| Les 447 mouvements | 65 Ko compressés environ | une fois |
| Image de secours | 15 Ko environ | une par exercice affiché |

Crédits : corps issu de MakeHuman (CC0), three.js (licence MIT).

### Régler le rameur et le développé incliné

Tout est dans `SETUP`, en haut de `exercises/row-ergometer.ts` (poses clés de l'attaque et de la fin de traction, départ et arrivée des jambes, du buste et des bras) et de `exercises/incline-bench-press.ts` (prise, trajet de la barre, tempo). Après un réglage : `node src/exercise-animations/check/run.mjs row-ergometer incline-bench-press`.

# Coach OS — SPEC (document de travail)

Référence longue : `docs/REFERENCE.md` (vision en 77 sections). Ce fichier fixe ce qui est
**décidé** pour la construction. En cas de conflit, SPEC.md gagne.

## Objectif
Un coach construit la semaine individualisée d'un athlète en quelques minutes, l'envoie,
puis compare le prescrit au réalisé. La boucle : planifier → prescrire → assigner →
athlète réalise → réponse → analyse → ajustement.

## Hors périmètre (jusqu'à l'étape 6)
IA, wearables, evidence layer, macrocycles/mésocycles, group training, Workout DNA,
audit/compare, moteurs HYROX/CrossFit dédiés, thème sombre analytics, invitations par e-mail
(ajoutées à l'étape 2).

## Utilisateurs et appareils
- Coach / admin / assistant : desktop et tablette d'abord.
- Athlète : mobile d'abord, **sans compte**, via lien à jeton (étape 5).
- Langue : français. Unités : kg, min/km. Dates JJ/MM/AAAA.

## Rôles
| Rôle | Portée |
|---|---|
| admin | toute son organisation, gestion des membres |
| coach | ses athlètes (`athletes.coach_id`) + modèles de l'organisation |
| assistant | seulement les athlètes listés dans `athlete_access` ; jamais la section sensible ; ne modifie pas le profil |

## Invariants (testés dans `supabase/tests`)
1. Séparation movement → exercise → prescription.
2. Une prescription en % référence une valeur de référence datée ; la charge absolue
   est calculée à l'affichage, jamais stockée. Un nouveau test = une nouvelle ligne.
3. Une assignation référence un **snapshot immuable** de la séance.
4. Prescrit (snapshot) et réalisé (`performed_sets`, une ligne par série) sont séparés.
5. RPE stocké seul ; RIR converti à l'affichage (RIR ≈ 10 − RPE, approximation).
6. Toute valeur calculée reposant sur une hypothèse est étiquetée « estimé ».
7. Aucun score global, aucun label « readiness » : variables brutes et tendances.
8. Aucune référence inter-organisations (clés composites + triggers).
9. Exercices communs (`organization_id` NULL) en lecture seule ; on duplique pour personnaliser.
10. Un coach avec des athlètes ne peut pas être retiré : réassigner d'abord.

## Règles de calcul (à respecter dans l'UI)
- Série de travail = hors échauffement.
- Séries par muscle : principal = 1, secondaire = 0,5 (configurable plus tard).
- Durée de séance = temps de travail + repos prescrits ; pour la course, les hypothèses
  (allure de footing, échauffement) sont affichées et modifiables, valeurs « estimé ».
- e1RM : stocker la méthode ; avertir au-delà d'environ 8 à 10 répétitions.
- Charge d'entraînement : séance-RPE × durée. Pas d'indicateur de risque de blessure.

## Données de santé
Table `athlete_sensitive` séparée, consentement horodaté obligatoire, accès coach responsable
et admin uniquement. Hébergement UE. Export et suppression d'un athlète à l'étape 2.

## Sécurité
RLS sur toutes les tables. Pas de `service_role` côté client. Accès athlète uniquement
via Edge Function (jeton aléatoire, stocké haché, expiration, limité à une assignation).

## Conventions
- Schéma = migrations dans `supabase/migrations`, jamais d'édition manuelle en prod.
- Une itération = une branche = une PR ; tag après validation (`v0.1-schema`…).
- Pas de donnée réelle d'athlète sur le projet `dev`.

## Séances : droits d'édition
- Séance rattachée à un athlète : création par l'admin et le coach responsable de l'athlète ; modification et suppression par son créateur seul. Les assistants sont en lecture seule.
- L'admin est en lecture seule sur les séances créées par les coachs. Il garde la suppression d'un athlète (la cascade ignore les politiques).
- Modèles (séance sans athlète) : modifiables par l'admin et les coachs de l'organisation.
- Copie de semaine : les séances copiées appartiennent à celui qui copie ; la destination se limite aux athlètes que l'utilisateur gère.
- Suppression d'une assignation : coach responsable et admin (`can_manage_athlete`).
- À prévoir avant l'interface multi-coach : transfert des séances lors d'une réassignation d'athlète (trigger sur `athletes.coach_id`). Si le créateur est supprimé, `created_by` passe à NULL et la séance n'est plus modifiable depuis l'application.

## Budgets de performance
- Liste de 50 athlètes affichée en moins de 1 s (4G, cache vide).
- JavaScript initial inférieur à 200 ko compressés (mesure au 15/10/2026 : 182,69 ko). Un écran = un chunk chargé à la demande.
- Une page = au plus 2 requêtes Supabase de données, sans cascade.
- Page athlète (lien à jeton) : Lighthouse mobile ≥ 90 ; saisie d'une série sans réseau.

## Builder (4a)
- Écran séance : jusqu'à 4 requêtes de données en parallèle à froid (séance avec blocs et exercices, athlète, références, exercices). Les exercices (5 min) et l'athlète sont en cache en usage normal. Le budget de 2 requêtes vise les écrans de liste.
- Droits : blocs et lignes suivent `can_edit_workout` (créateur seul ; assistants et admin en lecture).
- Prescription en mode force uniquement. Une charge en % référence un 1RM daté de l'athlète pour l'exercice et n'est jamais stockée en kg.

## Builder : blocs et lignes par qualité (4c)
- Chaque ligne porte un mode (champ `mode` de la prescription). La qualité de la séance choisit le mode proposé par défaut. Modes prévus : force, puissance, course, conditioning, mobilite, recuperation, libre. Livrés : force et course.
- Blocs proposés par qualité : course = échauffement, éducatifs, footing continu, intervalles, retour au calme ; autres qualités = types de force. Le bouton « Tous les types de blocs » déplie la liste complète.
- Séance de qualité course : formulaire course d'emblée, exercices limités aux mouvements `running` et `machine_cardio`, exercice suggéré par bloc. « Tous les exercices » rouvre la recherche complète. Vélo, rameur et ski n'ont ni allure ni % VMA.
- Course : hypothèse d'allure de footing (6:00/km, modifiable) pour les lignes de course à pied sans vitesse prescrite. Récupérations comptées entre les répétitions (répétitions − 1). Valeurs sur hypothèse ou sur VMA estimée étiquetées « estimé ». Hors course à pied, aucune hypothèse : la durée incomplète est signalée.
- Ordre des blocs modifiable par glisser-déposer sur la poignée, positions enregistrées en une requête.

## Builder : types de ligne (4d)
- Les lignes de force exposent aussi le tempo (format 3-1-X-1) et l'intention (force max, force, hypertrophie, puissance, technique). La syntaxe texte porte l'intention par les jetons #max #force #hyper #puiss #tech.
- Sélecteur « Type de ligne » à l'ajout : force, course, mobilité. La qualité de la séance donne le type par défaut ; un exercice choisi par recherche impose le mode de son mouvement (running : course, mobility : mobilité, autres : force).
- Mobilité : durée (s), répétitions, respirations, côté ; au moins un des trois premiers. Durée estimée : durée prescrite, sinon répétitions × secondes par répétition, sinon respirations × 5 s (hypothèse affichée) ; multipliée par 2 pour « les deux côtés » (enchaînés).
- Le contexte d'un bloc de mobilité (avant, après, récupération, amplitude, technique) est stocké dans `workout_blocks.params`.

## Builder : puissance, récupération, libre (4e)
- Modes ajoutés : puissance (séries, répétitions ou contacts, charge facultative, vitesse cible, perte de vitesse max, hauteur, récupération obligatoire, RPE), recuperation (modalité, tours, durée par tour, RPE max, température), libre (consigne, durée, RPE cible).
- Les lignes `recuperation` et `libre` n'ont pas d'exercice : `workout_exercises.exercise_id` est nullable, la contrainte `workout_exercises_exercise_required` limite ce cas à ces deux modes.
- Durée estimée : puissance = séries × (répétitions × secondes par répétition + récupération) ; récupération = tours × durée par tour ; libre = durée saisie.
- Blocs proposés par qualité : force, puissance, course, conditioning, mobilité, récupération, autre ; « Tous les types de blocs » déplie la liste complète.
- Course : récupération EF, active (vitesse en km/h obligatoire, distance ajoutée à la distance de course), marche, arrêt. Chaque ligne affiche un badge de son mode.

## 4g — Bibliothèque d'exercices

- **Contenu** : 376 exercices communs (`organization_id` NULL), tous avec `name_fr`, `description`, `steps[]`, `cues[]`, `common_mistakes[]`. Composition : 170 exercices d'origine (rétro-remplis en français), 191 fiches de mobilité par zone du corps (hanche 26, cheville et pied 30, genou 30, bassin et lombaires 30, thoracique 15, cervicales 15, épaule et omoplate 15, coude et poignet 15, corps entier 15) et 15 squats supplémentaires.
- **Sources** : rédaction originale en français à partir d'exercices usuels et d'anatomie standard. Aucune copie de textes, de vidéos ou de catalogues tiers. Fiabilité estimée à 85 % sur les exercices courants, plus faible sur les variantes rares : toute fiche reste « à relire » jusqu'à validation (voir 4h).
- **Colonnes de `exercises`** : `name` (anglais, conservé), `name_fr`, `description`, `steps[]`, `cues[]`, `common_mistakes[]`, `body_zones[]`, `technique`, `animation_url`, `source` (défaut « Coach OS, rédaction originale »).
- **Vocabulaires contraints** : `level` ∈ beginner / intermediate / advanced ; `body_zones` ⊂ {ankle, foot, knee, hip, pelvis_lumbar, thoracic, cervical, shoulder, scapula, elbow_forearm, wrist_hand, full_body} ; `technique` ∈ {static_stretch, dynamic_stretch, active_mobility, loaded_mobility, pnf, articular_rotation, activation, self_massage}.
- **Unicité** : index unique sur `lower(name)` par organisation.
- **Droits** : exercices communs en lecture seule ; écriture réservée aux exercices d'organisation (admin, coach). Personnaliser = dupliquer.
- **Méthode d'ajout** : lots de 15 fiches, une migration rejouable par lot (`where not exists` sur `lower(name)`), contrôles `wc -l`, `grep -c "^('"`, `awk` sur les apostrophes avant application, vérification SQL après.
- **Objectif** : 450 fiches de force supplémentaires, par mouvement (ordre : charnière de hanche, fentes, poussées, tractions, le reste).

## 4h — Page Exercices, fiche, validation

- **Page `/exercices`** : recherche sans accents sur le nom anglais et le nom français ; filtres zone du corps, muscle, matériel, niveau, mouvement, statut de validation. La bibliothèque complète est chargée une fois (cache 5 minutes) et filtrée dans le navigateur.
- **Fiche détaillée** : vue agrandie commune à toute l'application, voir 5g (geste, description, étapes, consignes, erreurs fréquentes). Bouton « i » dans chaque ligne du builder (formulaires de force, course, mobilité, puissance et vue Texte).
- **Statut de validation** : table `exercise_reviews (organization_id, exercise_id, reviewed_by, reviewed_at)`, clé primaire `(organization_id, exercise_id)`. Une ligne = fiche validée par l'organisation ; aucune ligne = « à relire ». Lecture : membres de l'organisation. Écriture : admin et coachs, avec `reviewed_by = auth.uid()`. Pas de mise à jour (retrait puis nouvelle validation). Trigger `trg_review_same_org`. Les assistants consultent sans valider.

## 4i — Visuels des exercices

- Le seul visuel est l'animation 3D du projet (`src/exercise-animations`, voir son `GUIDE.md`). Les images tierces, leur bucket, leurs crédits et les liens vidéo ont été retirés le 01/01/2027 (migration `20270101000001`).
- Un exercice sans animation garde sa fiche, sans image.

## 4k — Direction artistique et accueil

- **Références** : BodyTrack (clair, fond chaud, cartes à bord fin, avatars à initiales, pastilles pastel) et Epilog (vert vif, titres condensés, libellés monospace, grands chiffres, version sombre quasi noire). Aucun texte, logo ni illustration de ces produits n'est repris.
- **Thèmes** : réglage Système (défaut) / Clair / Sombre pour le coach et pour les athlètes, mémorisé dans `localStorage` (clé `coachos-theme`). Script dans `index.html` posant `data-theme` avant le premier affichage (pas d'éclair) et mettant à jour `theme-color`.
- **Jetons** (`src/index.css`, Tailwind v4) : `@theme static` redéfinit `white` et `slate-50` à `slate-900` (neutres chauds) ; `html[data-theme="dark"]` redéfinit les mêmes variables et les couleurs des pastilles d'état. Accent `#0d7f4f` en clair, `#3ddc97` en sombre. Bordures par défaut en `slate-300`.
- **Polices** auto-hébergées (`@fontsource`, aucune requête vers Google) : Inter (texte), Barlow Condensed (titres `h1`, classe `font-display`), JetBrains Mono (libellés, `font-mono`).
- **Mise en page** : `AppShell`, barre latérale à gauche repliable (clé `coachos-sidebar`) ; sur mobile, barre du haut et tiroir. Entrée « Organisation » réservée à l'admin.
- **Accueil** (route index, `src/pages/Home.tsx`) : « À traiter cette semaine ». Une séance est « à faire » si elle appartient à la semaine en cours et si sa date est aujourd'hui ou plus tard. Avant l'étape 5, aucun statut « fait » ni « manqué » n'existe ; il se branchera sur le même écran. Cartes par athlète actif triées par prochaine séance ; athlètes actifs sans séance à venir listés avec « Planifier » (assistants : « Calendrier »). Mêmes données et mêmes politiques que `/semaine` (2 requêtes : athlètes, séances de la semaine, cache partagé).
- **À contrôler** : contrastes du mode sombre et du texte vert avec un outil de contraste (objectif WCAG AA).
- **À venir** : 4k-2c, refonte écran par écran (cartes à grand rayon, champs à bordure plus marquée, builder plus aéré, Semaine en cartes).

## 4f — Conditioning

- **Ligne `conditioning`** : une quantité par ligne (`quantityKind` ∈ reps, meters, calories, seconds ; `quantity` entier ≥ 1, en secondes ou min:sec pour l'unité secondes), charge facultative en kg (`loadKg`), RPE facultatif. L'ancien schéma (format, durée, tours, travail, repos sur chaque ligne) est remplacé : aucune ligne n'existait. Exercices proposés : mouvements `conditioning`, `carry`, `machine_cardio`, `olympic`, `jump_plyo` (tous les exercices sur demande).
- **Mode par défaut** : une séance de qualité Conditioning propose le mode `conditioning` ; badge « Cond. ».
- **Type de bloc `fortime`** : ajouté à la contrainte `workout_blocks_kind_check` (migration `20261022000001_4f_fortime`). Blocs proposés en qualité Conditioning : échauffement, AMRAP, EMOM, For Time, circuit, intervalles, retour au calme.
- **Paramètres de bloc** (`workout_blocks.params`, clés conservées avec `context`) : AMRAP `minutes` ; EMOM `intervalSeconds`, `minutes` ; For Time `capMinutes`, `rounds` ; circuit `rounds`, `restSeconds` ; intervalles `workSeconds`, `restSeconds`, `rounds`. Affichés pour AMRAP, EMOM et For Time quelle que soit la qualité, et pour circuit et intervalles en séance de qualité Conditioning seulement (les circuits et intervalles de force ou de course gardent leur calcul).
- **Durée estimée d'un bloc** : AMRAP et EMOM = durée saisie ; For Time = time cap (borne haute, étiqueté « estimé ») ; circuit = tours × somme des lignes + (tours − 1) × repos ; intervalles = tours × (travail + repos). Dans AMRAP, EMOM et For Time, les lignes ne s'additionnent pas. Paramètre requis absent : somme des lignes et message « Durée incomplète ».
- **Durée d'une ligne** : répétitions × secondes par répétition (hypothèse modifiable, 3 s par défaut) ; secondes telles quelles ; mètres et calories sans durée prescrite : non comptés, message « Durée incomplète ».
- **Droits** : identiques aux autres blocs et lignes (créateur seul pour une séance d'athlète ; admin et assistants en lecture seule).

## 5a — Assignation et liens

- **Un lien par assignation** (une ligne de `assignments`). Adresse : `<site>/#/s/<jeton>`, page athlète en 5c.
- **Jeton** : 16 octets aléatoires du navigateur du coach, encodés en base64url (22 caractères), affichés une seule fois. Seul le hachage est stocké dans `token_hash` : SHA-256 de la chaîne du jeton (UTF-8), en hexadécimal minuscule. L'Edge Function (5b) refait ce calcul.
- **Validité** : fin de journée (heure locale) de max(date de la séance, aujourd'hui) + 7 jours, dans `token_expires_at`. « Renvoyer » génère un nouveau jeton, remplace `token_hash` (l'ancien lien cesse de fonctionner) et recalcule la validité. « Révoquer » met `token_expires_at` à l'instant présent.
- **Snapshot** (`assignments.snapshot`, version 1, immuable par trigger) construit dans le navigateur après lecture fraîche de la séance et attente des enregistrements en cours : titre, date, qualité, durée prévue, blocs (type, paramètres), lignes (identifiant de ligne utilisé comme `snapshot_exercise_id`, exercice, noms anglais et français, prescription), valeurs de référence réellement utilisées (identifiant, type, exercice, valeur, unité, date, méthode). Exclus : notes de séance, de bloc et de ligne, champ `note` des prescriptions, nom de l'athlète. Un champ « Consigne à l'athlète » distinct est prévu. La charge absolue n'est jamais stockée (invariant 2).
- **Réassignation** : assigner de nouveau une séance crée une nouvelle assignation. Les assignations précédentes du même athlète pour cette séance sont révoquées si leur statut est `assigned`, si le lien est actif et si aucune série n'a été saisie.
- **Droits** : création, modification et suppression réservées à l'admin et au coach responsable (`can_manage_athlete`) ; création avec `assigned_by = auth.uid()`. Assistants en lecture seule. Suppression refusée dès qu'une série existe (fonction `assignment_has_sets`) ou si l'assignation est commencée ou terminée : révocation seule. La suppression d'un athlète (RGPD) emporte tout par cascade.
- **États affichés** (écran `/athletes/:id/liens`) : Envoyée, En cours (série saisie ou statut `in_progress`), Terminée (suivie de « · lien clos » quand le lien n'est plus actif), Lien expiré ou révoqué. Sur une assignation terminée dont le lien est actif, le bouton « Révoquer » s'intitule « Clore le lien » (voir 5b).
- **Base** : index `assignments (organization_id, scheduled_on)` pour la vue « qui a fait sa séance ». Écriture des séries par l'athlète : uniquement par l'Edge Function (5b) ; `performed_sets` n'a aucune politique d'écriture côté client.

## 5b — Edge Function `athlete-session`

**Rôle.** Seul point d'accès de l'athlète (sans compte) à sa séance. Deux actions : `get` (snapshot, séries saisies, fiches des exercices) et `save` (séries, RPE de séance, commentaire, terminaison).

**Authentification.** Jeton aléatoire de 128 bits dans le lien. Seul le hachage SHA-256 est stocké (`assignments.token_hash`). `verify_jwt = false` (`supabase/config.toml`). La fonction utilise la clé de service lue dans l'environnement, jamais dans le dépôt.

**Validité et révocation.** Validité fixée par 5a (fin de journée locale de max(date de la séance, aujourd'hui) + 7 jours). Révoquer ou clore un lien ramène `token_expires_at` à l'instant présent. Le contrôle est le même pour la lecture et l'écriture, quel que soit le statut.

**Règle d'édition (décidée le 02/11/2026).** Après `completed`, l'athlète peut corriger ou ajouter des séries et modifier le RPE et le commentaire, jusqu'à l'expiration ou la révocation. `completed_at` n'est jamais réécrit. Le coach peut clore le lien d'une séance terminée (bouton « Clore le lien »). Limite connue : une correction écrase la valeur précédente, sans historique (une colonne `updated_at` sur `performed_sets` reste à ajouter si la traçabilité l'exige).

**Limites d'entrée.** Corps ≤ 200 000 octets (lecture en flux plafonnée, indépendante de `content-length`). `sets` ≤ 500. Snapshot : ≤ 100 blocs, ≤ 200 lignes par bloc. RPE par demi-point entre 1 et 10. `performedAt` borné entre −30 jours et +5 minutes ; sans `performedAt`, l'heure du serveur est utilisée, donc un client hors ligne doit l'envoyer.

**Idempotence.** Upsert sur (`assignment_id`, `snapshot_exercise_id`, `set_index`).

**Codes de réponse.** 200 : succès. 400 : `bad_request`, `bad_token`, `invalid_line`, `no_sets`, `bad_json`. 404 : `unknown_link`. 405 : `method`. 409 : plus utilisé. 410 : `expired_link`. 413 : `too_large`. 500 : `server`, `config`, `bad_snapshot`.

**Testé le 02/11/2026 sur coach-os-dev (curl).** Méthode refusée, corps trop gros, lecture valide, jeton expiré, jeton mal formé, jeton inexistant, action inconnue, série valide, doublon, ligne inconnue, RPE invalide, terminaison, règle d'édition après terminaison, clôture du lien depuis l'écran. **Non testé** : `no_sets`, `bad_snapshot`, accès concurrents, volume.
## 5c — Écran athlète

- Route `/s/:token` (HashRouter), hors authentification. Appels à la Edge Function `athlete-session` (`get`, `save`).
- Affichage : séance en liste (blocs, exercices, prescription en texte), gestes animés, statut.
- Saisie série par série, pré-remplie avec la prescription (fourchette de répétitions : minimum). Charge en % : calculée depuis la référence datée, étiquetée « estimé » si la référence n'est pas un test direct. Le RPE n'est jamais pré-rempli.
- Champs par mode : force (rép., charge, RPE) ; puissance (rép. ou contacts, charge, RPE) ; course (distance ou durée, RPE) ; conditioning (quantité selon son type, charge si prescrite, RPE) ; mobilité (durée ou rép.) ; récupération et libre (durée, RPE). Calories stockées dans `note` (« N cal »).
- « Valider » enregistre une série (`performedAt` = heure du clic, conservé à la mise à jour). « Mettre à jour » corrige une série validée. « + série » ajoute une ligne.
- Fin de séance : RPE de séance (1 à 10, pas de 0,5, obligatoire) et commentaire ; au moins une série validée. Après la fin, corrections possibles jusqu'à l'expiration ou la clôture du lien (règle A).
- Erreurs : lien inconnu, invalide, inactif ou clos ; connexion impossible ; valeur refusée.
- Testé : affichage, validation, mise à jour sans doublon, « + série », fin de séance, corrections après fin, lien clos, largeur 390 px.
- Non testé ou limites : mode hors ligne et installation PWA (5d) ; calories ; fourchettes de répétitions ; références manquantes ; pas d'annulation d'une série validée ; durée réelle de séance non saisie (la charge séance-RPE × durée n'est pas calculable côté données athlète).
## 5d-1 — File d'envoi locale

- Toute action de l'athlète (valider, corriger, terminer) est d'abord écrite dans `localStorage` (`coachos:q:<jeton>`), puis envoyée à la fonction `athlete-session`.
- Envoi au chargement de la page, à l'événement `online`, au retour sur l'onglet et toutes les 20 secondes tant que la file n'est pas vide. L'envoi est idempotent (upsert) : dernière valeur par couple (exercice, série) ; fin de séance envoyée après les séries ; `complete` n'est jamais retiré une fois demandé.
- Cache de la dernière réponse `get` (`coachos:s:<jeton>`), affiché si le réseau échoue. La requête TanStack Query utilise `networkMode: 'always'` (sinon elle reste en pause hors ligne).
- Bandeau d'état : hors ligne, envoi impossible, envoi en cours, N à envoyer, lien clos (données conservées sur l'appareil), séries refusées.
- Série refusée par le serveur (400) : conservée localement, état « Refusée », à corriger et valider à nouveau.
- Testé (navigateur de bureau, blocage de l'URL de la fonction) : validation hors ligne, persistance après rechargement, dernière valeur gagnante, fin de séance hors ligne, reprise automatique, lien révoqué avec file en attente.
- Non testé ou limites : rechargement sans aucun réseau (5d-2) ; état « Refusée » ; effacement possible du stockage par Safari après environ 7 jours sans visite (non vérifié) ; lien inactif à l'ouverture alors qu'une file existe (aucun message sur les données locales) ; comportement sur téléphone avec le site publié (à refaire après déploiement).

## 5f — Programme guidé (page du client)

- **Où** : page du lien (`/s/:token`) et aperçu du coach (`SessionPreview`, saisie inactive). Un seul composant : `src/session/guide/ProgrammeGuide.tsx`. `model.ts` lit le snapshot, sans donnée ajoutée : les liens antérieurs sont couverts.
- **Programme** : toute la séance, avec la règle de chaque bloc (durée, tours, repos). **Guide** : une étape par exercice ; superset, circuit, EMOM, AMRAP et For Time forment une seule étape, validée tour par tour. Écran large (896 px et plus) : côte à côte.
- **Repos** : décompte calculé sur l'heure de fin. Il continue quand le client regarde le programme ou une fiche.
- **Retour du téléphone** : le guide est une entrée d'historique ; « retour » ramène au programme.
- **Saisie** : file locale de 5d-1 inchangée. Une série refusée par le serveur redevient à valider, avec ses valeurs.
- **Aperçu coach** : bouton « Aperçu client » à côté de « Assigner », ouvert d'office après l'envoi, et sous le lien obtenu par « Renvoyer ».
- **Association du geste** : nom anglais figé dans le snapshot (`lines[].name`) vers `src/exercise-animations/exercises/<identifiant>.ts`. Renommer un exercice demande de garder un fichier à l'ancien nom tant que d'anciens liens sont actifs.

## 5g — Geste agrandi et fiche

- **Un seul composant** : `src/components/ExerciseSheet.tsx` (bibliothèque, bouton « i » du builder, aperçu, page du client). `ExerciseMedia` rend le geste cliquable. Fermeture : bouton, clic à l'extérieur, Échap.
- **Textes lus en direct** dans `exercises`, jamais copiés dans le snapshot : une fiche modifiée l'est partout, liens déjà envoyés compris. Le client, sans compte, les reçoit de `athlete-session` (`sheets`, limité à la bibliothèque commune et à l'organisation du lien).
- L'état de validation des fiches n'est pas transmis au client.
- **Textes non reçus** : message et bouton « Réessayer » (fonction pas à jour, panne) ; message distinct si l'exercice n'a pas de fiche. Toute modification de `athlete-session` demande un déploiement à part (`npx supabase functions deploy athlete-session`) : GitHub Actions ne publie que le site.
- `images: {}` reste dans la réponse pour les pages client antérieures ; à retirer une fois ces pages disparues.
- **Tests** : `npm test` (les parcours dans le navigateur demandent Playwright, sinon ils sont ignorés).

## 6 — Charge, e1RM, rapport (décisions du 27-29/12/2026)

- e1RM : Epley seule, `charge × (1 + reps/30)`, étiqueté « estimé », méthode `epley`. Calculé sur les séries de travail ; avertissement « fiabilité faible » au-delà de 10 reps. e1RM de séance = meilleur e1RM.
- Base de saisie : `exercises.load_basis` ∈ {`total`, `per_hand`} (valeur par défaut), modifiable par ligne dans le builder (`prescription.loadBasis`, case « kg par haltère »). Résolue et copiée dans le snapshot (`lines[].loadBasis`), avec `lines[].unilateral`. Repli sur `exercises` pour les snapshots antérieurs.
- Tonnage = charge × reps × (2 si `per_hand`) × (2 si unilatéral). Unilatéral : toujours réalisé des deux côtés, reps saisies pour un côté, sans mention à l'écran. e1RM calculé sur la charge et les reps saisies.
- Exercices au poids du corps exclus du tonnage, suivis en reps et en secondes.
- Rapport : préréglages mois civil et 4 semaines glissantes ; semaines du lundi, semaine coupée marquée « partielle ». Décompte des exercices en hausse, stables, en baisse (pas d'agrégat). Visible du coach, PDF partageable. Pas d'import Lyfta.
- Référence 1RM : « Proposer une nouvelle référence » crée une ligne `athlete_references` (`method = 'estimated'`, `estimation_formula = 'epley'`), jamais de mise à jour automatique.

### 6a — Prescrit contre réalisé
Page `/athletes/:id/liens/:assignmentId` (lien « Réalisé » dans l'écran Liens dès qu'une série existe). Écart chiffré neutre (une seule couleur d'accent, sans vert/rouge), affiché au coach seulement, en force et en puissance. Charge en % recalculée avec la référence figée dans le snapshot.

### 6b-1 — Base de saisie de la charge
Migration `20261229000001_6b1_load_basis` (colonne, contrainte, 21 exercices communs en `per_hand`). Écran athlète : unité « kg par haltère » sur les lignes `per_hand`.

### 6b-2 — Métriques par série
- Vue `performed_set_metrics` (migration `20270102000001`), `security_invoker` : les droits sont ceux de la personne qui lit. Aucune métrique n'est stockée.
- Série de travail : mode force ou puissance, hors bloc d'échauffement. e1RM en force seulement ; tonnage en force et en puissance ; conditioning exclu (reps par tour, nombre de tours non saisi par ligne).
- `exercises.bodyweight` : charge saisie = lest ou assistance (tractions, dips, pompes…). Ni e1RM ni tonnage, suivi en répétitions. Même règle si la ligne est prescrite « poids du corps ».
- Base de saisie ou caractère unilatéral inconnus (exercice supprimé, ancien snapshot) : pas de tonnage.
- Page Réalisé : bilan par exercice (meilleur e1RM et sa série, tonnage), sans total entre exercices.
- Contrôle : `supabase/checks/6b2_metriques.sql`, à coller dans SQL Editor (17 lignes « OK », rien n'est conservé).
- Décisions du 01/01/2027 : Epley appliquée aussi à 1 répétition (100 kg × 1 donne 103,3 kg) ; liste des 27 exercices `bodyweight` validée.

### 6c — Progression par exercice
- Page `/athletes/:id/progression` : exercices travaillés ; `?exercice=<id>` : courbe et tableau des séances. Accès depuis la fiche athlète et le bilan de la page Réalisé.
- Vues `exercise_session_metrics` et `athlete_exercise_summary` (migration `20270102000002`), `security_invoker`. L'agrégation se fait en base : l'API tronque à 1000 lignes sans prévenir.
- Une mesure à la fois (e1RM, charge maximale saisie, répétitions max, tonnage), avec choix de période (tout, 12 mois, 3 mois). Date = première série de travail de la séance. Plus de 10 répétitions : point creux. Aucune tendance calculée, aucun jugement.
- Avertissement si la base de saisie (total, par haltère) change d'une séance à l'autre.
- Contrôle : `supabase/checks/6c_progression.sql` (8 lignes « OK »).

### 6d — Référence contre réalisé
- Page de progression d'un exercice : 1RM de référence en vigueur, meilleur e1RM, et paliers de référence en pointillés sur la courbe e1RM.
- Proposition seulement si l'e1RM dépasse la référence, sur une série de **10 répétitions ou moins**, lors d'une séance du même jour ou postérieure à la référence, et dans la base de saisie de l'exercice (total ou par haltère).
- Le coach confirme : ajout d'une ligne `athlete_references` (`estimated`, `epley`, date de la séance, série en note). Jamais de mise à jour automatique ni d'écrasement. Réservé au coach responsable et à l'admin.
- Les séances envoyées sont figées. Dans le builder, une ligne en % garde sa référence, même modifiée ; un encart liste les références anciennes ou introuvables et propose de passer aux plus récentes, sur clic du coach.
- Colonnes `ref_*` et `exercise_*` de `exercise_session_metrics` (migration `20270102000003`). Contrôle : `supabase/checks/6d_reference.sql` (6 lignes « OK »).

### Copie de semaine
- Fonction `copy_workouts` (migration `20270102000004`, `security invoker`) : copie complète (séance, blocs, exercices, prescriptions), tout ou rien, à l'intérieur d'une organisation.
- Une ligne en % prend la référence la plus récente de l'athlète de destination ; s'il n'en a pas, le % est conservé et l'écran le signale.
- Contrôle : `supabase/checks/copie_seances.sql` (10 lignes « OK »).

### 6e — Volume par muscle et tonnage hebdomadaire
- Page `/athletes/:id/volume` : 4, 8 ou 12 semaines (du lundi, heure locale), semaine en cours signalée.
- Séries par muscle : principal 1, secondaire 0,5. Force, puissance et sauts, hors échauffement (décision du 01/01/2027, migration `20270102000006`) ; conditioning et séries à 0 répétition exclus. Le repère de 10 séries vient de la littérature sur l'hypertrophie : l'écran précise que les séries de puissance ne lui sont pas équivalentes.
- Repère de 10 séries affiché en pointillés, sans couleur ni label de jugement.
- Tonnage par exercice et par semaine, sans total entre exercices ; astérisque si une série n'a pas de charge.
- Au-delà de 1000 lignes (limite de l'API), message d'erreur plutôt qu'un volume tronqué.
- Colonnes `volume_sets`, `primary_muscles`, `secondary_muscles` de `exercise_session_metrics` (migration `20270102000005`). Contrôle : `supabase/checks/6f_volume_puissance.sql` (6 lignes « OK »), qui remplace `6e_volume.sql`.

### 6f — Rapport de performance
- Modèle : le rapport client fourni par l'utilisateur (sections, ordre, largeur 900 pt), avec la direction artistique du site. Décisions du 01/01/2027 : hauteur ajustée au contenu, sur une seule page ; cartes et graphiques agrandis (deux par ligne jusqu'à 8 mouvements, trois au-delà) ; calendrier des séances effectuées. Il remplace, pour ce document seulement, D6 : gain médian entre mouvements et tonnage total par semaine y figurent à sa demande.
- `/athletes/:id/rapport` (fiche et liste des athlètes) ; période libre jusqu'à 26 semaines. Liste des athlètes : « Rapports de tous les athlètes », un PDF par athlète actif dans un ZIP.
- `src/report/model.ts` : tous les calculs et textes, sans accès réseau, testés. `ReportDocument.tsx` : une seule mise en page, à l'écran et en PDF. `pdf/` : lit cette mise en page et l'écrit en PDF vectoriel (polices intégrées, texte sélectionnable), sans dépendance.
- Mouvement affiché : au moins deux séances avec max estimé. Séries de 10 répétitions ou moins si deux séances en ont ; sinon toutes, en point creux. Les autres mouvements sont cités sous la grille.
- Zone : une série compte une fois, 1 si un de ses muscles est principal, 0,5 s'il est secondaire ; moyenne sur les semaines touchées par la période.
- Textes d'analyse : règles sur les chiffres seulement. Aucune donnée de la section Sensible n'est lue ni écrite dans le rapport.
- Mouvements en deux catégories, Haut et Bas du corps, triés par gain dans chacune. Familles mixtes (haltérophilie, sauts, portés, gainage) : selon leurs muscles principaux ; le tronc va avec le haut. « À classer » si ni famille ni muscle.
- « Prochain bloc » : `athletes.next_block_theme` et `next_block_period`, saisis depuis le rapport par l'admin ou le coach responsable.
- Textes d'analyse corrigeables avant l'export, une phrase par ligne. Ils ne sont pas enregistrés : un texte libre peut contenir une donnée de santé, réservée à la section Sensible.
- Type de séance `hyrox` (blocs et paramètres du conditioning, plus séries classiques et course continue). Migration `20270102000008`, contrôle `supabase/checks/hyrox_prochain_bloc.sql` (5 lignes « OK »).
- Toujours sombre (`data-theme="dark"` sur le rapport). Polices du PDF : sous-ensembles d'Inter, Barlow Condensed et JetBrains Mono (licence OFL), générés depuis les paquets @fontsource.
- Migration `20270102000007`. Contrôle : `supabase/checks/rapport.sql` (6 lignes « OK »).

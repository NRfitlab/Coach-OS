// Vocabulaire d'un exercice. Unités : décimètres et degrés. Repère : x = gauche du personnage, y = haut, z = devant.
// Pour un membre, x est compté vers l'extérieur : la même valeur sert à gauche et à droite.
export type P3 = readonly [number, number, number]
export type BoneName =
  | 'pelvis' | 'lumbar' | 'waist' | 'thorax' | 'chest' | 'neck' | 'head'
  | `${'clav' | 'arm' | 'fore' | 'hand' | 'thigh' | 'shin' | 'foot' | 'toes'}${'L' | 'R'}`
/** Point du monde, ou point collé à un os (décalage mesuré debout, bras le long du corps). */
export type Point = P3 | readonly [bone: BoneName, x: number, y: number, z: number]
export type Dir = 'in' | 'out' | 'up' | 'down' | 'fwd' | 'back' | P3

export type Leg = {
  /** Pied posé : [écart, avancée]. La jambe s'y adapte et le pied ne bouge pas. */
  foot?: readonly [x: number, z: number]
  /** Hauteur de l'appui sous le pied. */
  h?: number
  /** Pointe du pied vers l'extérieur. */
  yaw?: number
  /** Talon levé (> 0, pivot sur l'avant du pied) ou pointe levée (< 0, pivot sur le talon). */
  heel?: number
  /** Cheville attachée à un point (pied tenu, posé sur l'autre genou…). */
  ankle?: Point
  /** Garde l'appui sur l'avant du pied, même talon plus bas que la pointe (mollets sur une marche). */
  onBall?: boolean
  /** Direction vers laquelle pointe le genou, si le pied ne suffit pas à la donner. */
  knee?: P3
  /** Jambe libre : angles anatomiques. */
  hip?: number
  abd?: number
  rot?: number
  bend?: number
  /** Pointe tendue (> 0) ou pied fléchi (< 0). */
  point?: number
  /** Plante du pied tournée vers l'intérieur (> 0) ou l'extérieur. */
  invert?: number
  /** Pied tourné autour de la jambe (jambe libre). */
  spin?: number
  /** Orteils relevés, pied au sol. */
  toes?: number
}

export type Arm = {
  /** Paume posée ou accrochée à un point : le bras s'y adapte. */
  hand?: Point
  /** `hand` donne la place du poignet au lieu de la paume : l'avant-bras reste posé, la main et sa charge tournent autour du poignet. */
  pivot?: boolean
  /** Bras tendu qui pend : [écart, avancée] de la main. Avec l'écart seul, la main suit l'épaule. */
  hang?: readonly [x: number, z?: number]
  /** Bras tendu vers le haut : [écart, avancée] de la main. */
  reach?: readonly [x: number, z: number]
  /** Direction du coude, si `hand`. */
  elbow?: P3
  /** Bras libre. up : 0 le long du corps, 90 à l'horizontale, 180 en l'air. */
  up?: number
  /** 0 devant, 90 sur le côté, 180 derrière, négatif : croisé. */
  plane?: number
  /** Rotation externe du bras. */
  turn?: number
  bend?: number
  /** Où pointe le pouce. Sans valeur : main au repos dans l'axe. */
  thumb?: Dir
  /** Main à plat : direction des doigts et de la paume. */
  fingers?: Dir
  palm?: Dir
  /** Poignet : [fléchi vers la paume (> 0) ou relevé, incliné vers le pouce (> 0)]. */
  wrist?: readonly [number, number]
  /** `elbow`, `thumb`, `fingers` et `palm` sont donnés par rapport au buste : ils s'inclinent avec lui. */
  local?: boolean
  /** Coude verrouillé : flexion gardée sur tout le trajet (0 : bras tendu). La main tourne autour de l'épaule à cette distance fixe, sans changer d'écart : la prise sur une barre ne glisse pas. */
  flex?: number
  /** Avec `flex` : la main décrit un arc de cercle en largeur (écartés). */
  arc?: boolean
  /** Coude immobile contre le corps : l'épaule suit le bras et ignore l'avant-bras. */
  still?: boolean
}

export type Morph = 'fist' | 'flat' | 'hook' | 'spread' | 'toesSpread' | 'bigToe' | 'toesCurl'
export type Morphs = Partial<Record<Morph, number>>

export type Pose = {
  /** Hauteur des hanches. Sans valeur : jambes d'appui presque tendues. */
  y?: number
  /** 0 debout, 1 en bas d'un squat complet. */
  depth?: number
  /** Genoux verrouillés, de 0 à 1 : debout sans `y`, la jambe d'appui est tendue. */
  lock?: number
  /** Position des hanches. Sans valeur, debout : le centre de masse se place au-dessus des appuis. */
  x?: number
  z?: number
  /** Le tronc repose sur un support à cette hauteur (sol : 0). */
  on?: number
  /** Articulation fixe : tout le corps s'organise autour d'elle. */
  pin?: Point
  /** Bassin : penché en avant (90 : ventre vers le sol, -90 : dos au sol), tourné à gauche, incliné. */
  tilt?: number
  turn?: number
  roll?: number
  /** Colonne : arrondie (> 0) ou creusée (< 0), inclinée, en rotation. */
  bend?: number
  side?: number
  twist?: number
  /** Tête par rapport au tronc : [vers l'avant, inclinée, tournée]. Sans valeur : regard devant soi. */
  neck?: P3
  /** Menton avancé (> 0) ou rentré (< 0), en dm. */
  chin?: number
  /** Épaules hautes / en avant. */
  shrug?: number
  protract?: number
  /** Ajuste l'inclinaison du bassin pour que la barre tenue bras tendus soit à cette hauteur. */
  bar?: number
  /** Forme des doigts et des orteils dans cette pose (0 à 1). */
  shape?: Morphs
  arms?: Arm
  armL?: Arm
  armR?: Arm
  legs?: Leg
  legL?: Leg
  legR?: Leg
}

export type Muscle =
  | 'quadriceps' | 'fessiers' | 'adducteurs' | 'ischios' | 'erecteurs' | 'abdominaux' | 'mollets' | 'pectoraux'
  | 'dorsaux' | 'hautdos' | 'deltoides' | 'biceps' | 'triceps' | 'avantbras' | 'obliques'

/** smooth : départ et arrivée doux. push : part doucement, finit vite. land : l'inverse. */
export type Ease = 'smooth' | 'push' | 'land' | 'linear'
export type Step = {
  /** Écarts avec la pose de départ. Sans valeur : retour à la pose de départ. */
  to?: Pose
  /** Durée du trajet vers cette pose, puis durée d'arrêt, en secondes. */
  in: number
  hold?: number
  ease?: Ease
  /** Pose traversée sans ralentir ni changer brusquement d'allure : la vitesse est la même avant et après. */
  via?: boolean
  /** Distance que le sol défile pendant ce trajet : le pied d'appui avance avec lui. */
  travel?: number
  /** Effort des muscles principaux dans cette pose, de 0 à 1. */
  effort?: number
}

export type Material = 'steel' | 'dark' | 'pad' | 'wood' | 'wall' | 'band' | 'strap' | 'accent'
/** `elbows` : dans le pli des deux coudes. `upperArms` : posé sur le haut des deux bras, contre les épaules. */
export type Anchor = Point | 'hands' | 'handL' | 'handR' | 'feet' | 'elbows' | 'upperArms'
export type Shape = {
  shape: 'box' | 'cylinder' | 'sphere' | 'kettlebell' | 'line' | 'rope'
  /** box : largeur, hauteur, profondeur. cylinder : rayon, longueur (axe x). sphere : rayon. line : rayon. rope : rayon (corde à sauter, tenue par `at: 'hands'`). */
  size: readonly number[]
  at: Anchor
  /** Autre bout d'une ligne (câble, élastique, sangle). */
  end?: Anchor
  /** Longueur fixe d'une ligne rigide, mesurée depuis `end` : une barre de landmine tourne autour de son pivot sans s'allonger. */
  length?: number
  /** Charge tenue à deux mains qui prolonge les bras au lieu de pendre (kettlebell lancée). */
  along?: boolean
  /** Décalage et rotation dans le repère de l'ancre. */
  offset?: P3
  rotate?: P3
  material: Material
  /** Garde l'orientation du monde au lieu de suivre la main ou l'os. */
  level?: boolean
  /** Objet lâché ou lancé : sa place à chaque pose (départ, étape 1, étape 2…), `null` quand il est tenu. */
  path?: readonly (P3 | null)[]
  /** Rotation autour de la poignée (axe x) à chaque pose, en degrés : 0, la charge pend dans l'axe des doigts ; plus de 90, elle revient contre l'avant-bras, côté dos de la main. */
  swing?: readonly number[]
  /** Tours complets pendant une boucle : manivelle (axe x), corde à sauter. */
  turns?: number
  /** Ne compte pas pour le cadrage. */
  background?: boolean
}

export type View = {
  /** Angle horizontal de la caméra (0 : face, 90 : profil gauche) et hauteur. */
  az?: number
  el?: number
  /** Gros plan : point visé et demi-hauteur visible en dm. */
  on?: Point
  half?: number
}

export type Exercise = {
  /** Ventre rentré, au rythme de l'effort (vacuum). */
  vacuum?: boolean
  /** Nom anglais exact de la bibliothèque (`exercises.name`). */
  name: string
  /** Nom français, affiché et lu par les lecteurs d'écran. */
  label: string
  main: readonly Muscle[]
  help: readonly Muscle[]
  start: Pose
  steps: readonly Step[]
  /** Arrêt sur la pose de départ, en secondes. */
  rest?: number
  /** Mouvement continu, sans arrêt entre les poses (course, pédalage, cercles). */
  flow?: boolean
  /** Distance que le sol défile vers l'arrière pendant une boucle. */
  travel?: number
  props?: readonly Shape[]
  /** Poids de la charge par rapport au corps, pour l'équilibre. */
  load?: number
  /** Mains : 1 fermées sur le matériel, -1 à plat, 0 au repos. */
  grip?: number
  view?: View
}

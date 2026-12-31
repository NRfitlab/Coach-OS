import { exercise, link, mirror } from '../engine/kit'
import type { Pose } from '../engine/types'

/** Un côté : la barre descend en arc vers la hanche gauche, le pied droit pivote. */
const left: Pose = { y: 8.5, x: 0.4, z: -0.6, tilt: 12, turn: 30, twist: 24, legL: { foot: [2, 0], yaw: 22, heel: 0 }, legR: { foot: [2, 0], yaw: -26, heel: 28 }, armL: { hand: [4, 9.4, 2.4], elbow: [1, 0, -0.5], thumb: 'up' }, armR: { hand: [-3.6, 9.2, 2.8], elbow: [-0.3, -0.5, 1], thumb: 'up' } }

/** À mi-chemin, la barre passe loin devant la poitrine. */
const via: Pose = { y: 8.7, x: 0.2, z: -0.6, tilt: 10, turn: 15, twist: 12, legL: { foot: [2, 0], yaw: 16, heel: 0 }, legR: { foot: [2, 0], yaw: -8, heel: 13 }, armL: { hand: [2.4, 12.6, 4.4], elbow: [1, -0.6, 0], thumb: 'up' }, armR: { hand: [-2, 12.4, 4.5], elbow: [0.6, -0.8, 0], thumb: 'up' } }

export default exercise({
  name: 'Landmine rotation',
  label: 'Rotation à la landmine',
  main: ['obliques'],
  help: ['abdominaux', 'deltoides'],
  start: { y: 8.9, x: 0, z: -0.6, tilt: 6, legs: { foot: [2, 0], yaw: 10, heel: 0 }, arms: { hand: [0.3, 14.2, 5.4], elbow: [1, -0.7, 0], thumb: 'up' } },
  rest: 0.2,
  steps: [left, mirror(left)].flatMap((side, i) => [{ to: i ? mirror(via) : via, in: 0.5, ease: 'push' as const, effort: 0.6 }, { to: side, in: 0.55, hold: 0.3, ease: 'land' as const }, { to: i ? mirror(via) : via, in: 0.55, ease: 'push' as const }, i ? { in: 0.5, ease: 'land' as const, effort: 0.6 } : { to: {}, in: 0.5, hold: 0.2, ease: 'land' as const, effort: 0.6 }]),
  grip: 1,
  props: [{ ...link('hands', [0, 0.4, 21], 'steel', 0.18), length: 22, background: true }, { shape: 'cylinder', size: [1.6, 0.4], at: 'hands', offset: [0, -0.9, 1], rotate: [0, 90, 0], level: true, material: 'dark' }],
  view: { az: 24 },
})

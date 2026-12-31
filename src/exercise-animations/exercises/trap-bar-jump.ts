import { exercise } from '../engine/kit'
import type { Shape } from '../engine/types'

const arms = { hang: [2.8, 0.75], thumb: 'fwd' } as const

export default exercise({
  name: 'Trap bar jump',
  label: 'Saut à la barre hexagonale',
  main: ['quadriceps', 'fessiers'],
  help: ['mollets', 'ischios'],
  start: { depth: 0, tilt: 0, legs: { foot: [1.2, 0], yaw: 6, heel: 0 }, arms },
  rest: 0.7,
  steps: [
    { to: { y: 7.7, tilt: 30 }, in: 0.55, effort: 0.7 },
    { to: { y: 10, z: 0, tilt: 2, legs: { foot: [1.2, 0], yaw: 6, heel: 44 } }, in: 0.26, ease: 'push' },
    { to: { y: 11.7, z: 0, tilt: 1, legs: { foot: [1.2, 0], h: 1.7, yaw: 6, heel: 48 } }, in: 0.24, ease: 'land', effort: 0.5 },
    { to: { y: 10, z: 0, tilt: 3, legs: { foot: [1.2, 0], yaw: 6, heel: 42 } }, in: 0.24, ease: 'push', effort: 0.4 },
    { to: { y: 7.9, tilt: 27, legs: { foot: [1.2, 0], yaw: 6, heel: 0 } }, in: 0.32, ease: 'land', effort: 0.9 },
    { in: 0.7, effort: 0.5 },
  ],
  grip: 1, load: 0.4,
  props: [1, -1].flatMap((m): Shape[] => [{ shape: 'box', size: [0.28, 0.28, 5.2], at: 'hands', offset: [m * 2.8, 0, 0], material: 'steel', level: true }, { shape: 'box', size: [3.4, 0.28, 0.28], at: 'hands', offset: [m * 1.55, 0, 2.6], rotate: [0, m * 21, 0], material: 'steel', level: true }, { shape: 'box', size: [3.4, 0.28, 0.28], at: 'hands', offset: [m * 1.55, 0, -2.6], rotate: [0, -m * 21, 0], material: 'steel', level: true }, { shape: 'cylinder', size: [0.25, 3.4], at: 'hands', offset: [m * 5.2, 0, 0], material: 'steel', level: true }, { shape: 'cylinder', size: [1.6, 0.4], at: 'hands', offset: [m * 4.9, 0, 0], material: 'dark', level: true }]),
  view: { az: 48 },
})

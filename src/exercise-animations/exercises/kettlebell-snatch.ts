import { exercise, KB_SWING, kettlebells } from '../engine/kit'
import type { Pose } from '../engine/types'

const free = { up: 24, plane: 80, bend: 12 } as const, legs = { foot: [2.6, 0], yaw: 18, heel: 0 } as const
/** Bras tendu sous les genoux : l'avant-bras passe entre les cuisses sans les toucher. */
const low: Pose = { y: 6.9, tilt: 65, armR: { hand: [-0.2, 3.5, 1.2], elbow: [1, 0, -0.4], thumb: 'in' } }
const back: Pose = { y: 7.5, tilt: 60, armR: { hand: [-0.1, 4.9, 0], elbow: [1, 0.3, -0.4], thumb: 'in' } }
const hip: Pose = { y: 8.4, tilt: 34, armR: { hand: [0.1, 6.4, 3], elbow: [1, 0, -0.4], thumb: 'in' } }

export default exercise({
  name: 'Kettlebell snatch',
  label: 'Arraché au kettlebell',
  main: ['fessiers', 'ischios', 'deltoides'],
  help: ['hautdos', 'avantbras'],
  start: { y: 6.4, tilt: 66, legs, armR: { hand: [0.4, 2.7, 3], elbow: [1, 0, -0.4], thumb: 'in' }, armL: free },
  rest: 0.6,
  steps: [
    { to: low, in: 0.3, via: true, ease: 'push', effort: 0.4 }, { to: back, in: 0.3, ease: 'land', effort: 0.4 },
    { to: hip, in: 0.25, via: true, ease: 'push' },
    // hanches tendues, le coude tire haut et près du corps
    { to: { y: 9.35, tilt: -2, legs: { ...legs, heel: 12 }, armR: { hand: [1.1, 12.6, 3.7], elbow: [1, 0.1, -0.7], thumb: 'in' } }, in: 0.28, via: true, ease: 'linear' },
    // la main passe dans la poignée, la boule se pose sur l'avant-bras
    { to: { depth: 0, tilt: 0, legs, armR: { reach: [2.1, 0.2], elbow: [1, 0, 0], thumb: 'back' }, armL: { up: 36, plane: 85, bend: 10 } }, in: 0.46, hold: 0.85, ease: 'land', effort: 0.7 },
    { to: { y: 9.1, tilt: 4, armR: { hand: [1.1, 12.4, 3.6], elbow: [1, -0.1, -0.7], thumb: 'in' } }, in: 0.55, via: true, ease: 'push', effort: 0.4 },
    { to: hip, in: 0.32, via: true, ease: 'linear', effort: 0.5 },
    { to: back, in: 0.32, ease: 'land', effort: 0.6 },
    { to: low, in: 0.3, via: true, ease: 'push', effort: 0.4 }, { in: 0.3, ease: 'land', effort: 0.4 },
  ],
  grip: 1, load: 0.12,
  props: kettlebells(['handR'], 0.85, { swing: [0, 0, 0, 0, 40, KB_SWING, 40, 0, 0, 0, 0] }),
  view: { az: -44 },
})

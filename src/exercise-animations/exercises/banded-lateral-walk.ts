import { exercise, link, ON_HIPS } from '../engine/kit'
import type { Leg, Pose } from '../engine/types'

const L = (x: number, h = 0): Leg => ({ foot: [x, 0], h, yaw: 4, heel: h ? 8 : 0 })
/** Le pied qui avance se pose loin, l'autre se rapproche sans détendre la bande. Hanches à hauteur constante. */
const at = (x: number, l: number, r: number, hl = 0, hr = 0): Pose => ({ x, legL: L(l, hl), legR: L(r, hr) })

export default exercise({
  name: 'Banded lateral walk',
  label: 'Marche latérale avec bande',
  main: ['fessiers'],
  help: ['quadriceps'],
  start: { y: 8, z: -0.6, tilt: 24, neck: [-6, 0, 0], arms: ON_HIPS, ...at(-1.2, 0.1, 2.5) },
  rest: 0.25,
  steps: [
    { to: at(-0.8, 1.3, 2.5, 0.55), in: 0.35, ease: 'push' }, { to: at(0, 2.5, 2.5), in: 0.35, hold: 0.15, ease: 'land' },
    { to: at(0.7, 2.5, 1.3, 0, 0.55), in: 0.4, ease: 'push', effort: 0.8 }, { to: at(1.2, 2.5, 0.1), in: 0.4, hold: 0.25, ease: 'land', effort: 0.7 },
    { to: at(0.8, 2.5, 1.3, 0, 0.55), in: 0.35, ease: 'push' }, { to: at(0, 2.5, 2.5), in: 0.35, hold: 0.15, ease: 'land' },
    { to: at(-0.7, 1.3, 2.5, 0.55), in: 0.4, ease: 'push', effort: 0.8 }, { in: 0.4, ease: 'land', effort: 0.7 },
  ],
  props: [link(['shinL', 0.35, -3.2, 0.45], ['shinR', -0.35, -3.2, 0.45], 'band', 0.17), link(['shinL', 0.35, -3.2, -0.45], ['shinR', -0.35, -3.2, -0.45], 'band', 0.17)],
  view: { az: 16 },
})

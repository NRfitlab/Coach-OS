import { exercise, link, loop } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (p: number): Pose => { const s = Math.sin(2 * Math.PI * p); return { y: 7.7 + 0.12 * Math.cos(4 * Math.PI * p), tilt: 28, legs: { foot: [2, 0], yaw: 14 }, armL: { hand: [2, 9.4 + 2.5 * s, 4.9], elbow: [0.6, -1, -0.3], thumb: 'up' }, armR: { hand: [2, 9.4 - 2.5 * s, 4.9], elbow: [0.6, -1, -0.3], thumb: 'up' } } }

export default exercise({
  name: 'Battle rope waves',
  label: 'Vagues avec corde ondulatoire',
  main: ['deltoides', 'abdominaux'],
  help: ['avantbras'],
  start: at(0),
  ...loop(Array.from({ length: 7 }, (_, i) => at((i + 1) / 8)), 0.75),
  grip: 1,
  props: [{ ...link('handL', [1.2, 0.3, 17], 'dark', 0.2), background: true }, { ...link('handR', [-1.2, 0.3, 17], 'dark', 0.2), background: true }],
  view: { az: 44 },
})

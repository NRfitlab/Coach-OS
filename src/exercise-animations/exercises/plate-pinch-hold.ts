import { exercise, hold } from '../engine/kit'
import type { Shape } from '../engine/types'

/** Deux disques côté jambe : les doigts restent visibles sur la face extérieure, le pouce serre la face intérieure. */
const plates = (h: 'handL' | 'handR'): Shape[] => [0.085, 0.27].map((x) => ({ shape: 'cylinder', size: [1.7, 0.18], at: h, offset: [h === 'handL' ? -x : x, -2.12, 0], level: true, material: 'dark' }))

export default exercise({
  name: 'Plate pinch hold',
  label: 'Pincement de disques',
  main: ['avantbras'],
  help: ['hautdos'],
  start: { y: 5.95, z: -0.7, tilt: 46, legs: { foot: [0.95, 0], yaw: 4 }, shape: { fist: 0.25, flat: 0 }, arms: { hand: [2.9, 3.86, 0.7], elbow: [0.4, 0, -1], fingers: 'down', palm: 'in' } },
  ...hold({ y: 9.28, z: -0.1, tilt: 0, arms: { hand: [3, 8.3, 0.4], elbow: [0.3, 0, -1], fingers: 'down', palm: 'in' } }, { go: 1.5, hold: 3, back: 1.7 }),
  grip: 0, load: 0.2,
  props: [...plates('handL'), ...plates('handR')],
  view: { az: 34 },
})

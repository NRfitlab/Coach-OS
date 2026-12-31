import { exercise, RELAX, STAND } from '../engine/kit'
import type { Arm } from '../engine/types'

const hand: Arm = { hand: [0.6, 11.6, 4], elbow: [0.6, -1, -0.4], palm: [0.7, 0, -0.6], fingers: 'up' }

export default exercise({
  name: 'Finger tendon glides',
  label: 'Glissements des tendons des doigts',
  main: ['avantbras'],
  help: [],
  start: { ...STAND, armR: hand, armL: RELAX, shape: { fist: 0, hook: 0, flat: 1 } },
  rest: 0.5,
  steps: [{ to: { shape: { hook: 1, flat: 0 } }, in: 0.8, hold: 0.5 }, { to: { shape: { flat: 1 } }, in: 0.7, hold: 0.25 }, { to: { shape: { fist: 1, flat: 0 } }, in: 0.8, hold: 0.5 }, { in: 0.8 }],
  grip: 0,
  view: { az: -34, on: ['handR', 0, -0.9, 0], half: 1.9 },
})

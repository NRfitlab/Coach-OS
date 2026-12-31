import { exercise, RELAX, STAND, lift, link } from '../engine/kit'
import type { Arm } from '../engine/types'

const hand: Arm = { hand: [0.6, 11.6, 4], elbow: [0.6, -1, -0.4], palm: [-0.4, 0, 1], fingers: 'up' }

export default exercise({
  name: 'Banded finger extension',
  label: 'Extension des doigts à la bande',
  main: ['avantbras'],
  help: [],
  start: { ...STAND, armR: hand, armL: RELAX, shape: { fist: 0.35 } },
  ...lift({ shape: { fist: 0, spread: 1 } }, { hold: 0.7, go: 0.8 }),
  grip: 0,
  props: [link(['handR', -0.12, -0.41, 1.18], ['handR', -0.58, -0.93, 0.60], 'band', 0.08), link(['handR', -0.58, -0.93, 0.60], ['handR', -0.86, -0.68, 0.59], 'band', 0.08), link(['handR', -0.86, -0.68, 0.59], ['handR', -0.41, -0.16, 1.17], 'band', 0.08), link(['handR', -0.41, -0.16, 1.17], ['handR', -0.12, -0.41, 1.18], 'band', 0.08)],
  view: { az: 10, on: ['handR', 0, -0.9, 0], half: 1.9 },
})

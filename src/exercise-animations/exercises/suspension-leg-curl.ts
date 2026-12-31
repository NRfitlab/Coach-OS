import { exercise, lift, link, SUPINE } from '../engine/kit'
import type { Shape } from '../engine/types'

export default exercise({
  name: 'Suspension leg curl',
  label: 'Leg curl aux sangles',
  main: ['ischios'],
  help: ['fessiers'],
  start: { ...SUPINE, on: undefined, tilt: -108, arms: { hand: [2.8, 0.05, -1.4], elbow: [1, 0.2, 0], palm: 'down', fingers: [0.1, 0, 1] }, neck: [18, 0, 0], pin: ['neck', 0, 1.05, -5.6], legs: { ankle: [0.9, 2.9, 8.1], point: 0, knee: [0, 1, 0.2] } },
  ...lift({ tilt: -121, neck: [30, 0, 0], legs: { ankle: [0.9, 2.9, 2.9], point: 0, knee: [0.05, 1, 0.3] } }, { go: 1.5, hold: 0.6, back: 2.3 }),
  props: [{ ...link(['footL', 0, 0.1, -0.35], [0.5, 17, 5.5], 'dark', 0.1), background: true }, { ...link(['footR', 0, 0.1, -0.35], [-0.5, 17, 5.5], 'dark', 0.1), background: true }, ...(['footL', 'footR'] as const).map((f): Shape => ({ shape: 'cylinder', size: [0.16, 1.3], at: [f, 0, -0.35, -0.3], material: 'dark' }))],
  view: { az: 72 },
})

import { exercise, block, gait, link } from '../engine/kit'

const p = gait({ step: 2.6, stance: 0.62, seconds: 1.5, y: 7.1, tilt: -4, bounce: 0.08, width: 1.1, heel: 0, toe: 20, lift: 0.6, kick: 6, pose: { z: -1.4, turn: 0, twist: 0, arms: { hand: [0.6, 9.5, 4], elbow: [0.8, -1, -0.2], thumb: 'up' } } })
const all = [p.start, ...p.steps.map((s) => s.to ?? p.start)].reverse()

export default exercise({
  name: 'Sled pull',
  label: 'Traction de traîneau',
  main: ['ischios', 'fessiers'],
  help: ['hautdos', 'avantbras'],
  start: all[0],
  flow: true, rest: 0,
  steps: all.slice(1).map((to) => ({ to, in: 1.5 / 12, effort: 0.8 })),
  travel: -(p.travel ?? 0),
  grip: 1,
  props: [link('hands', [1.6, 1.2, 12.6], 'pad', 0.12), link('hands', [-1.6, 1.2, 12.6], 'pad', 0.12), ...[2.2, -2.2].map((x) => block(0.6, 0.6, 7, x, 15.8, 0, 'dark')), block(4.4, 0.4, 1.6, 0, 15.6, 0.6, 'dark'), { shape: 'cylinder', size: [2, 0.6], at: [0, 1.35, 15.6], rotate: [0, 0, 90], material: 'dark' }, { shape: 'cylinder', size: [2, 0.6], at: [0, 2, 15.6], rotate: [0, 0, 90], material: 'dark' }],
  view: { az: 66 },
})

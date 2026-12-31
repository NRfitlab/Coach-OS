import { exercise, lift, link } from '../engine/kit'

export default exercise({
  name: 'Meadows row',
  label: 'Rowing Meadows',
  main: ['dorsaux', 'hautdos'],
  help: ['biceps', 'deltoides'],
  start: { y: 7.4, z: -0.6, tilt: 62, turn: 0, legL: { foot: [1.1, -3], yaw: 10, heel: 10 }, legR: { foot: [1.1, 1.8], yaw: 6 }, armR: { hand: ['thighR', 0.1, -3.4, 1.35], elbow: [1, 0, -0.4] }, armL: { hang: [0.5, 2.6], thumb: 'in' } },
  ...lift({ armL: { hand: ['waist', 2.3, 0.9, 0.9], elbow: [0.6, 1, -0.2], thumb: 'in' } }),
  grip: 1,
  props: [{ ...link('handL', [14, 0.4, 2.2], 'steel', 0.18), length: 13.8, background: true }, { shape: 'cylinder', size: [1.5, 0.45], at: 'handL', offset: [1.3, 0, 0], rotate: [0, 0, 0], level: true, material: 'dark' }],
  view: { az: 30 },
})

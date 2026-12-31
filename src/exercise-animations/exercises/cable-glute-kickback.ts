import { block, cable, exercise, lift } from '../engine/kit'

export default exercise({
  name: 'Cable glute kickback',
  label: 'Extension de hanche à la poulie',
  main: ['fessiers'],
  help: ['ischios'],
  start: { y: 9.12, x: -0.5, z: 0, roll: -3, tilt: 20, legR: { foot: [0.9, 0], yaw: 6 }, legL: { hip: 46, bend: 40, abd: 0, point: -8 }, arms: { hand: [1.1, 11.8, 5.9], elbow: [0.6, -1, 0], thumb: 'up' } },
  ...lift({ tilt: 38, bend: -8, legL: { hip: -20, bend: 5 } }, { go: 1.2, hold: 0.7, back: 2 }),
  grip: 1,
  props: [...cable([0.4, 0.8, 6.8], ['shinL', 0, -3.7, 0]), { shape: 'cylinder', size: [0.62, 0.5], at: ['shinL', 0.3, -3.7, -0.1], rotate: [0, 0, 90], material: 'dark' }, block(0.3, 3.4, 0.3, 1.1, 5.9, 10.1, 'steel'), block(0.3, 3.4, 0.3, -1.1, 5.9, 10.1, 'steel'), { ...block(2.6, 0.3, 1.6, 0, 6.6, 13.2, 'dark'), background: true }, { ...block(2.6, 0.3, 1.6, 0, 6.6, 10, 'dark'), background: true }],
  view: { az: 74 },
})

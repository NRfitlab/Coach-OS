import { exercise, ON_HIPS, lift, link } from '../engine/kit'

export default exercise({
  name: 'Landmine press',
  label: 'Développé à la landmine',
  main: ['deltoides', 'pectoraux'],
  help: ['triceps', 'abdominaux'],
  start: { y: 8.1, tilt: 10, z: -0.3, legL: { foot: [1, 1.8], yaw: 4 }, legR: { foot: [1, -2.2], yaw: 6, heel: 16 }, armR: { hand: [1.9, 12.3, 2.6], elbow: [0.3, -1, -0.5], thumb: 'up' }, armL: ON_HIPS },
  ...lift({ y: 8.8, tilt: 16, armR: { hand: [1.1, 16.9, 6.9] } }),
  grip: 1,
  props: [{ ...link('handR', [-1.2, 0.4, 20.1], 'steel', 0.18), length: 21.04, background: true }, { shape: 'cylinder', size: [0.26, 2.2], at: 'handR', rotate: [0, 0, 0], material: 'steel' }],
  view: { az: -58 },
})

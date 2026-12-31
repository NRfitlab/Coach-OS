import { exercise, SQUAT, link, rep } from '../engine/kit'

export default exercise({
  name: 'Landmine squat',
  label: 'Squat à la landmine',
  main: ['quadriceps'],
  help: ['fessiers', 'abdominaux'],
  start: { ...SQUAT, tilt: 14, z: 0.6, arms: { hand: ['chest', 0.42, 0.35, 3.5], elbow: [0.7, -1, 0], thumb: 'up' } },
  ...rep({ depth: 0.98, tilt: 18, z: -0.6, arms: { hand: ['chest', 0.42, 0.35, 2.3], elbow: [0.7, -1, 0], thumb: 'up' } }),
  grip: 0.8, load: 0.3,
  props: [{ ...link('hands', [0, 0.4, 24.1], 'steel', 0.16), length: 22.85, background: true }, { shape: 'cylinder', size: [2, 0.4], at: 'hands', offset: [0, -0.75, 1.4], rotate: [0, 90, 0], material: 'dark' }],
  view: { az: 66 },
})

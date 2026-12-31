import { exercise, block, handle, link } from '../engine/kit'

export default exercise({
  name: 'SkiErg',
  label: 'SkiErg',
  main: ['dorsaux', 'triceps'],
  help: ['abdominaux', 'fessiers'],
  start: { y: 9.35, z: -0.5, tilt: 4, legs: { foot: [1.4, 0], yaw: 6, heel: 0 }, arms: { hand: [1.6, 19.85, 2.8], elbow: [0.6, -0.6, 0.4], thumb: 'in' } },
  rest: 0,
  steps: [
    // le tronc lance la traction, les bras encore longs ; hanches, genoux et bras suivent
    { to: { y: 9.1, z: -1, tilt: 24, bend: 8, arms: { hand: [1.7, 16.9, 5.6], elbow: [0.7, -0.8, 0], thumb: 'in' } }, in: 0.36, via: true, ease: 'push', effort: 1 },
    { to: { y: 8.4, z: -1.5, tilt: 38, bend: 10, arms: { hand: [1.9, 10.4, 5.7], elbow: [0.9, -0.5, -0.4], thumb: 'in' } }, in: 0.3, via: true, ease: 'linear', effort: 1 },
    { to: { y: 7.9, z: -1.8, tilt: 45, bend: 12, arms: { hand: [2.4, 6.4, -0.9], elbow: [0.8, 0.2, -0.8], thumb: 'in' } }, in: 0.3, hold: 0.1, ease: 'land', effort: 1 },
    // retour plus long que la traction
    { to: { y: 8.8, z: -1, tilt: 24, bend: 4, arms: { hand: [1.9, 12.4, 5.6], elbow: [0.9, -0.6, -0.4], thumb: 'in' } }, in: 0.64, via: true, ease: 'push', effort: 0.3 },
    { in: 0.6, ease: 'land', effort: 0.2 },
  ],
  grip: 1,
  props: [handle(1, 'handL'), handle(1, 'handR'), link('handL', [1.3, 21.8, 6.4], 'steel', 0.05), link('handR', [-1.3, 21.8, 6.4], 'steel', 0.05), block(3.2, 1, 0.8, 0, 6.6, 21.3, 'dark'), block(1, 21.3, 0.5, 0, 7, 0, 'dark'), { shape: 'cylinder', size: [2, 1], at: [0, 4, 7.4], rotate: [0, 90, 0], material: 'dark' }, block(4.4, 0.3, 3, 0, 6.4, 0, 'dark')],
  view: { az: 62 },
})

import { exercise, sides } from '../engine/kit'

export default exercise({
  name: 'Cossack squat',
  label: 'Squat cosaque',
  main: ['adducteurs', 'fessiers'],
  help: ['quadriceps'],
  start: { x: 0, z: -0.4, y: 7.9, tilt: 3, legs: { foot: [4.7, 0], yaw: 14 }, arms: { hand: ['chest', 0.35, 0.2, 2.4], elbow: [1, -0.8, 0], palm: 'in', fingers: 'up' } },
  ...sides({ x: 3.9, y: 3.4, z: -1.5, tilt: 34, bend: 6, legR: { foot: [4.7, 0], yaw: 14, heel: -34 }, legL: { foot: [4.7, 0], yaw: 22 } }, { go: 1.7, hold: 0.4, back: 1.5 }),
  view: { az: 16 },
})

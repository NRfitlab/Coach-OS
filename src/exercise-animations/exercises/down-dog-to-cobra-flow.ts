import { exercise, DOWN_DOG, floor } from '../engine/kit'

export default exercise({
  name: 'Down dog to cobra flow',
  label: 'Chien tête en bas vers cobra',
  main: ['quadriceps', 'fessiers', 'deltoides', 'abdominaux'],
  help: ['erecteurs', 'ischios'],
  start: { ...DOWN_DOG, arms: { ...floor(2, 5.7) } },
  rest: 0.6,
  steps: [{ to: { y: 4.2, z: 2.1, tilt: 76, neck: [-4, 0, 0], legs: { foot: [1, -7.8], yaw: 0, heel: 66 }, arms: floor(2, 5.7) }, in: 1.4, hold: 0.1 }, { to: { y: 1.55, z: 2.4, tilt: 72, bend: -54, neck: [-6, 0, 0], legs: { foot: [1, -7.8], yaw: 0, heel: 80 }, arms: floor(2, 5.7, [0.5, 0, -1]) }, in: 1.3, hold: 0.9 }, { to: { y: 4.2, z: 2.1, tilt: 76, neck: [-4, 0, 0], legs: { foot: [1, -7.8], yaw: 0, heel: 66 }, arms: floor(2, 5.7) }, in: 1.2 }, { in: 1.3 }],
  grip: -1,
  view: { az: 74 },
})

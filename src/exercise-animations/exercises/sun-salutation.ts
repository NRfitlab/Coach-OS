import { exercise, DOWN_DOG, PLANK, STAND, floor } from '../engine/kit'

const reach = { up: 174, plane: 40, bend: 4 } as const, hands = floor(2, 5.2)

export default exercise({
  name: 'Sun salutation',
  label: 'Salutation au soleil',
  main: ['quadriceps', 'fessiers', 'deltoides', 'abdominaux'],
  help: ['ischios'],
  start: { ...STAND, y: 9.35, arms: reach },
  rest: 0.7,
  steps: [
    { to: { y: 8.7, z: -1.1, tilt: 118, bend: 34, legs: { foot: [1.3, 0], yaw: 4 }, arms: { hand: [1.8, 1.6, 1.7], elbow: [1, 0.2, -0.2] } }, in: 1.5, hold: 0.4 },
    { to: { ...PLANK, z: 0.7, legs: { foot: [0.9, -8.9], yaw: 0, heel: 68 }, arms: hands }, in: 1.3, hold: 0.4 },
    { to: { y: 1.7, z: 1.1, tilt: 87, neck: [-6, 0, 0], legs: { foot: [0.9, -8.9], yaw: 0, heel: 72 }, arms: { ...hands, elbow: [0.4, 0.4, -1] } }, in: 1.2, hold: 0.2 },
    { to: { y: 1.3, z: 1.5, tilt: 72, bend: -52, neck: [-6, 0, 0], legs: { foot: [0.9, -8.9], yaw: 0, heel: 84 }, arms: hands }, in: 1, hold: 0.7 },
    { to: { ...DOWN_DOG, z: -1.4, legs: { foot: [0.9, -5.4], yaw: 0, heel: 14 }, arms: hands }, in: 1.4, hold: 0.8 },
    { to: { y: 8.7, z: -1.1, tilt: 118, bend: 34, legs: { foot: [1.3, 0], yaw: 4 }, arms: { hand: [1.8, 1.6, 1.7], elbow: [1, 0.2, -0.2] } }, in: 1.4, hold: 0.3 },
    { in: 1.6 },
  ],
  grip: -0.7,
  view: { az: 72 },
})

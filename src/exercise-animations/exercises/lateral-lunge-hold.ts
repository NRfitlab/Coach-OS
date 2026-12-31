import { exercise, hold } from '../engine/kit'

export default exercise({
  name: 'Lateral lunge hold',
  label: 'Fente latérale statique',
  main: ['adducteurs'],
  help: ['fessiers', 'ischios'],
  start: { x: 0, z: -0.4, y: 8.1, tilt: 3, legs: { foot: [4.4, 0], yaw: 8 }, arms: { hand: ['chest', 0.35, 0.2, 2.4], elbow: [1, -0.8, 0], palm: 'in', fingers: 'up' } },
  ...hold({ x: 2.8, y: 5.4, z: -2, tilt: 34 }),
  view: { az: 18 },
})

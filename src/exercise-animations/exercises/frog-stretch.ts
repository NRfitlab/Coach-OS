import { exercise, hold } from '../engine/kit'

const frog = { ankle: [4.4, 0.6, -4.2], knee: [1, -0.1, 0.35], point: 0, spin: 80 } as const

export default exercise({
  name: 'Frog stretch',
  label: 'Grenouille',
  main: ['adducteurs'],
  help: ['fessiers'],
  start: { y: 3.8, z: 0.2, tilt: 84, neck: [-4, 0, 0], legs: { ankle: [2.9, 0.6, -4], knee: [0.6, -0.2, 0.6], point: 40, spin: 40 }, arms: { hand: [1.7, 0.35, 7], elbow: [0.3, -0.6, -0.6], palm: 'down', fingers: 'fwd' } },
  ...hold({ y: 2.5, z: -0.9, tilt: 80, legs: frog }),
  grip: -0.7,
  view: { az: 22, el: 36 },
})

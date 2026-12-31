import { exercise, hold } from '../engine/kit'

export default exercise({
  name: 'Butterfly stretch',
  label: 'Papillon',
  main: ['adducteurs'],
  help: ['fessiers', 'erecteurs'],
  start: { y: 1.1, z: 0, tilt: 4, bend: 10, neck: [0, 0, 0], legs: { ankle: [0.85, 1.45, 3.3], knee: [1, 0.55, 0.3], point: 20, spin: 60 }, arms: { hand: ['footL', 0, 0.4, 1], elbow: [1, -0.2, -0.2] } },
  ...hold({ tilt: 20, bend: 4, legs: { ankle: [0.85, 1.45, 3.3], knee: [1, 0.22, 0.3], point: 20, spin: 60 } }),
  view: { az: 26, el: 12 },
})

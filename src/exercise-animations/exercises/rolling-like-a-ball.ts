import { exercise } from '../engine/kit'

export default exercise({
  name: 'Rolling like a ball',
  label: 'Rouler comme une balle',
  main: ['abdominaux'],
  help: ['erecteurs'],
  start: { on: 0, z: 1, tilt: -42, bend: 52, neck: [30, 0, 0], legs: { hip: 112, bend: 126, abd: 3, point: 16 }, arms: { hand: ['shinL', 0.3, -2, 0.9], elbow: [1, 0, 0], palm: 'back', fingers: [-1, 0, 0] } },
  rest: 0.4,
  steps: [{ to: { on: 0, z: -2.4, tilt: -136 }, in: 1.1, ease: 'smooth' }, { in: 1.1 }],
  view: { az: 76, el: 4 },
})

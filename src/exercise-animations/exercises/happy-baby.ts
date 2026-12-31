import { exercise, SUPINE, sway } from '../engine/kit'

export default exercise({
  name: 'Happy baby',
  label: 'Bébé heureux',
  main: ['adducteurs'],
  help: ['fessiers', 'erecteurs'],
  start: { ...SUPINE, z: 0, tilt: -98, bend: 10, legs: { ankle: [2.7, 5.7, -2.7], knee: [1, 0, -0.7], point: -4 }, arms: { hand: ['footL', 0.6, 0, 0.5], elbow: [1, 0, 0.3], palm: 'in' } },
  ...sway({ roll: 9 }, { roll: -9 }, 1.5, 0.3),
  view: { az: 40, el: 14 },
})

import { exercise, ACROSS, sway } from '../engine/kit'

const T = { armL: { hand: [-4.7, 0.1, 6.8], elbow: [0, 1, 0], palm: 'down', fingers: [0, 0, 1] }, armR: { hand: [4.7, 0.1, -6.8], elbow: [0, 1, 0], palm: 'down', fingers: [0, 0, -1] } } as const

export default exercise({
  name: 'Scorpion stretch',
  label: 'Scorpion',
  main: ['quadriceps', 'obliques'],
  help: ['fessiers', 'erecteurs'],
  start: { ...ACROSS, tilt: 90, neck: [0, 0, 0], legs: { hip: 0, bend: 3, abd: 4, point: 60 }, ...T },
  ...sway({ tilt: 42, twist: -46, legL: { hip: -26, bend: 92, abd: -12, point: 30 } }, { tilt: 138, twist: 46, legR: { hip: -26, bend: 92, abd: -12, point: 30 } }, 1.9, 0.8),
  view: { az: 12, el: 34 },
})

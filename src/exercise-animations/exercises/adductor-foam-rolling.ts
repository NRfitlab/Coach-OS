import { exercise, roller, sway } from '../engine/kit'

export default exercise({
  name: 'Adductor foam rolling',
  label: 'Rouleau sur les adducteurs',
  main: ['adducteurs'],
  help: [],
  start: { y: 2.5, z: 0, x: 0, tilt: 86, neck: [-4, 0, 0], legR: { hip: 6, bend: 2, abd: 2, point: 66 }, legL: { hip: 74, abd: 80, bend: 78, rot: 0, point: 60 }, arms: { hand: [1.6, 0.5, 7.2], elbow: [0.4, -0.6, -0.5], palm: 'down', fingers: 'fwd' } },
  ...sway({ x: 0.8 }, { x: -0.7 }, 1.4, 0.2),
  grip: -0.5,
  props: roller(0.1, 0.75, 3.2, 4, 90),
  view: { az: 34, el: 20 },
})

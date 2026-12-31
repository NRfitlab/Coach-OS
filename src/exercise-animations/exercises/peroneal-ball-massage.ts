import { exercise, ACROSS, smallBall, sway } from '../engine/kit'

export default exercise({
  name: 'Peroneal ball massage',
  label: 'Auto-massage des péroniers à la balle',
  main: ['mollets'],
  help: [],
  start: { ...ACROSS, on: undefined, y: 1.75, tilt: 0, roll: 82, side: -8, legR: { hip: 4, abd: -13, bend: 6, point: 0 }, legL: { hip: 62, bend: 92, abd: -4, point: 0 }, armR: { hand: [6.4, 0.3, 2.6], elbow: [0.6, 0.1, -1], palm: 'down', fingers: 'fwd' }, armL: { hand: [-3, 0.02, 3], elbow: [0.4, 0.6, 0], palm: 'down', fingers: 'fwd' } },
  ...sway({ x: 0.75 }, { x: -0.75 }, 1.3, 0.15),
  props: smallBall([5.9, 0.38, 0.3], 0.38),
  view: { az: 10, el: 12 },
})

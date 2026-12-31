import { exercise, ACROSS, roller, sway } from '../engine/kit'

export default exercise({
  name: 'Lat foam rolling',
  label: 'Rouleau sur les grands dorsaux',
  main: ['dorsaux'],
  help: ['hautdos'],
  start: { ...ACROSS, on: undefined, y: 1.9, tilt: -14, roll: 80, side: -10, neck: [0, 10, 0], legR: { hip: 30, abd: -8, bend: 60, point: 20 }, legL: { foot: [-3, 3.4], yaw: 20, knee: [0, 1, 0.5] }, armR: { hand: [9.4, 1.4, 0.6], elbow: [0, 0, 1], palm: 'up' }, armL: { hand: [-1.6, 0.02, 3.4], elbow: [0.4, 0.6, 0], palm: 'down', fingers: 'fwd' } },
  ...sway({ x: 0.7 }, { x: -0.7 }, 1.4, 0.2),
  props: roller(0.4, 0.75, -4.4, 4.2, 90),
  view: { az: 12, el: 14 },
})

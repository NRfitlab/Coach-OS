import { exercise, ACROSS, roller, sway } from '../engine/kit'

export default exercise({
  name: 'Lateral thigh foam rolling',
  label: 'Rouleau sur la face externe de la cuisse',
  main: ['fessiers'],
  help: ['quadriceps'],
  start: { ...ACROSS, on: undefined, y: 2.6, tilt: 0, roll: 74, side: -8, neck: [0, 6, 0], legR: { hip: 2, abd: -10, bend: 3, point: 0 }, legL: { foot: [-2.6, 3.4], yaw: 20, knee: [0, 1, 0.5] }, armR: { hand: [5.2, 0.4, 3], elbow: [0, -1, 0], palm: 'down', fingers: 'fwd' }, armL: { hand: [-3, 0.02, 3.2], elbow: [0.4, 0.6, 0], palm: 'down', fingers: 'fwd' } },
  ...sway({ x: 1 }, { x: -1.1 }, 1.4, 0.2),
  props: roller(0, 0.75, 3.2, 4.2, 90),
  view: { az: 12, el: 12 },
})

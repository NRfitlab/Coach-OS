import { exercise, ACROSS, roller, sway } from '../engine/kit'

export default exercise({
  name: 'TFL foam rolling',
  label: 'Rouleau sur le tenseur du fascia lata',
  main: ['fessiers'],
  help: [],
  start: { ...ACROSS, on: undefined, y: 2.4, tilt: 24, roll: 74, side: -14, neck: [0, 6, 0], legR: { hip: 2, abd: -14, bend: 3, point: 0 }, legL: { foot: [-2.2, 3.6], yaw: 20, knee: [0, 1, 0.5] }, armR: { hand: [5, 0.4, 2.9], elbow: [0, -1, 0], palm: 'down', fingers: 'fwd' }, armL: { hand: [-3, 0.02, 3.4], elbow: [0.4, 0.6, 0], palm: 'down', fingers: 'fwd' } },
  ...sway({ x: 0.5 }, { x: -0.5 }, 1.2, 0.2),
  props: roller(0, 0.75, 0.6, 4.2, 90),
  view: { az: 12, el: 12 },
})

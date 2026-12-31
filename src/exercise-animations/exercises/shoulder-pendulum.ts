import { exercise, block, circle } from '../engine/kit'

export default exercise({
  name: 'Shoulder pendulum',
  label: 'Pendule d’épaule',
  main: [],
  help: ['deltoides'],
  start: { y: 8.7, z: -1.8, tilt: 66, neck: [-4, 0, 0], legL: { foot: [1.4, 1.2], yaw: 6 }, legR: { foot: [1.4, -1.4], yaw: 8 }, armL: { hand: [1.8, 7.75, 5.4], elbow: [1, -0.4, 0], palm: 'down', fingers: 'fwd' }, armR: { hang: [0, 3.2] } },
  ...circle((c, s) => ({ armR: { hang: [1.1 * s, 3.2 + 1.3 * c] } }), 2.2),
  grip: 0.2,
  props: [block(6.4, 0.4, 3.6, 0, 6.8, 7.3, 'wood'), ...[-2.8, 2.8].map((x) => block(0.35, 7.3, 0.35, x, 8.2, 0, 'steel')), ...[-2.8, 2.8].map((x) => block(0.35, 7.3, 0.35, x, 5.4, 0, 'steel'))],
  view: { az: -40 },
})

import { exercise, chair, hold, sit } from '../engine/kit'

export default exercise({
  name: 'Seated hamstring stretch',
  label: 'Ischio-jambiers assis',
  main: ['ischios'],
  help: ['mollets'],
  start: { ...sit(), z: 1, legL: { hip: 62, bend: 3, abd: 0, point: -8 }, legR: { foot: [1.4, 4.6], yaw: 6 } },
  ...hold({ tilt: 34, neck: [-8, 0, 0], legL: { hip: 98 }, armL: { hand: ['thighL', 0.4, -3.4, 1], elbow: [1, 0.2, -0.3], palm: 'down', fingers: [-0.7, -0.1, 0.7] }, armR: { hand: ['thighL', 0.5, -3.1, 1.2], elbow: [1, 0.2, -0.3], palm: 'down', fingers: [-0.7, -0.1, 0.7] } }),
  props: chair(),
  view: { az: 70 },
})

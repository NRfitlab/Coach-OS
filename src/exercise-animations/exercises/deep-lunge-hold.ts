import { exercise, SPLIT, hold } from '../engine/kit'

export default exercise({
  name: 'Deep lunge hold',
  label: 'Fente profonde maintenue',
  main: ['quadriceps', 'fessiers'],
  help: ['mollets'],
  start: { ...SPLIT, z: 0.4, legL: { foot: [1.1, 4.6], yaw: 3 }, legR: { foot: [1.1, -5], yaw: 0, heel: 46 }, y: 7.6 },
  ...hold({ y: 4.6, z: 0.9, tilt: 12, legR: { heel: 66 }, armL: { hand: ['thighL', 0.35, -3.5, 1], elbow: [1, 0.2, -0.2], palm: 'down', fingers: [-0.7, -0.1, 0.7] }, armR: { hand: ['thighL', 0.45, -3.1, 1.3], elbow: [1, 0, 0], palm: 'down', fingers: [-0.7, -0.1, 0.7] } }),
  view: { az: 66 },
})

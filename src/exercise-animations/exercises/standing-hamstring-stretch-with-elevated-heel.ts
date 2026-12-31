import { exercise, ON_HIPS, STAND, block, hold } from '../engine/kit'

export default exercise({
  name: 'Standing hamstring stretch with elevated heel',
  label: 'Ischio-jambiers debout, talon surélevé',
  main: ['ischios'],
  help: ['mollets'],
  start: { ...STAND, z: 0, y: 9.15, legR: { foot: [1.1, 0], yaw: 4 }, legL: { ankle: [1, 5.05, 7.2], knee: [0, 1, 0.3], point: -8 }, arms: ON_HIPS },
  ...hold({ z: -0.6, y: 9, tilt: 44, neck: [-8, 0, 0], armL: { hand: ['shinL', 0.4, -0.4, 1.05], elbow: [1, 0.3, 0] }, armR: { hand: ['shinL', 0.4, -0.1, 1.05], elbow: [1, 0.3, 0] } }),
  props: [block(6, 4.4, 2.6, 0, 7.4, 0, 'wood')],
  view: { az: 64 },
})

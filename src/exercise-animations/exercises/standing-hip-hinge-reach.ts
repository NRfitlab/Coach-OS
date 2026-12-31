import { exercise, STAND, rep } from '../engine/kit'

export default exercise({
  name: 'Standing hip hinge reach',
  label: 'Charnière de hanche debout, bras en avant',
  main: ['fessiers', 'ischios'],
  help: ['erecteurs'],
  start: { ...STAND, arms: { up: 88, plane: 0, turn: -45, bend: 4 } },
  ...rep({ y: 8.6, z: -2.2, tilt: 66, legs: { foot: [1.3, 0], yaw: 6 }, arms: { up: 156 } }, { hold: 0.5 }),
  view: { az: 66 },
})

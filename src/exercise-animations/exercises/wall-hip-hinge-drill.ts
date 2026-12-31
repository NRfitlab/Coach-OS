import { exercise, ON_HIPS, STAND, rep, wall } from '../engine/kit'

export default exercise({
  name: 'Wall hip hinge drill',
  label: 'Charnière de hanche au mur',
  main: ['fessiers', 'ischios'],
  help: ['erecteurs'],
  start: { ...STAND, arms: ON_HIPS },
  ...rep({ y: 8.7, z: -2.35, tilt: 58, legs: { foot: [1.3, 0], yaw: 6 }, arms: ON_HIPS }, { hold: 0.5 }),
  props: wall(-3.75),
  view: { az: 72 },
})

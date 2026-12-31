import { exercise, BAR_BACK, SQUAT, barOnBack, block, rep } from '../engine/kit'

export default exercise({
  name: 'Smith machine squat',
  label: 'Squat à la Smith machine',
  main: ['quadriceps', 'fessiers'],
  help: [],
  start: { ...SQUAT, z: 0, y: 8.9, legs: { foot: [1.8, 1.2], yaw: 16 }, arms: BAR_BACK },
  ...rep({ y: 4.7, z: -0.75, tilt: 16 }),
  grip: 1,
  props: [...barOnBack({ length: 15, plate: 1.9 }), ...[-5.2, 5.2].map((x) => ({ ...block(0.3, 21, 0.3, x, -0.6, 0, 'steel'), background: true }))],
  view: { az: 50 },
})

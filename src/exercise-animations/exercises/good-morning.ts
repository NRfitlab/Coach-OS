import { exercise, BAR_BACK, STAND, barOnBack, rep } from '../engine/kit'

export default exercise({
  name: 'Good morning',
  label: 'Good morning (charnière avec barre sur le dos)',
  main: ['ischios', 'erecteurs'],
  help: ['fessiers'],
  start: { ...STAND, tilt: 3, legs: { foot: [1.5, 0], yaw: 8 }, arms: BAR_BACK },
  ...rep({ y: 8.5, tilt: 72 }),
  grip: 1, load: 0.3,
  props: barOnBack({ plate: 1.6 }),
  view: { az: 58 },
})

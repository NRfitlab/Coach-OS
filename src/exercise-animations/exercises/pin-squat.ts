import { exercise, BAR_BACK, SQUAT, barOnBack, block, rep } from '../engine/kit'

export default exercise({
  name: 'Pin squat',
  label: 'Squat sur butées',
  main: ['quadriceps', 'fessiers'],
  help: ['ischios', 'erecteurs'],
  start: { ...SQUAT, arms: BAR_BACK },
  ...rep({ depth: 0.78, tilt: 34 }, { hold: 1.3 }),
  grip: 1, load: 0.8,
  props: [...barOnBack(), ...[-5.4, 5.4].flatMap((x) => [block(0.35, 0.35, 5, x, -0.4, 9.58, 'steel'), { ...block(0.5, 19, 0.5, x, -3, 0, 'dark'), background: true }])],
  view: { az: 50 },
})

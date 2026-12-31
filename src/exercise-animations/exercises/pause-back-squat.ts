import { exercise, BAR_BACK, SQUAT, barOnBack, rep } from '../engine/kit'

export default exercise({
  name: 'Pause back squat',
  label: 'Squat arrière avec pause',
  main: ['quadriceps', 'fessiers'],
  help: ['erecteurs'],
  start: { ...SQUAT, arms: BAR_BACK },
  ...rep({ depth: 1, tilt: 36 }, { hold: 2.6 }),
  grip: 1, load: 0.8,
  props: barOnBack(),
  view: { az: 50 },
})

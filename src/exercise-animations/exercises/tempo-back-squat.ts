import { exercise, BAR_BACK, SQUAT, barOnBack, rep } from '../engine/kit'

export default exercise({
  name: 'Tempo back squat',
  label: 'Squat arrière avec tempo',
  main: ['quadriceps', 'fessiers'],
  help: ['ischios', 'erecteurs'],
  start: { ...SQUAT, arms: BAR_BACK },
  ...rep({ depth: 0.98, tilt: 36 }, { go: 4.4, hold: 1.2, back: 1.4 }),
  grip: 1, load: 0.8,
  props: barOnBack(),
  view: { az: 50 },
})

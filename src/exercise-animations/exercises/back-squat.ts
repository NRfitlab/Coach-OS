import { exercise, BAR_BACK, SQUAT, barOnBack, rep } from '../engine/kit'

export default exercise({
  name: 'Back squat',
  label: 'Squat arrière (barre sur le dos)',
  main: ['quadriceps', 'fessiers'],
  help: ['adducteurs', 'erecteurs'],
  start: { ...SQUAT, arms: BAR_BACK },
  ...rep({ depth: 0.98, tilt: 36 }),
  grip: 1, load: 0.8,
  props: barOnBack(),
  view: { az: 50 },
})

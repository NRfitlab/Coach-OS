import { exercise, KB_RACK, KB_SWING, SQUAT, kettlebells, rep } from '../engine/kit'

export default exercise({
  name: 'Double kettlebell front squat',
  label: 'Squat avant à deux kettlebells',
  main: ['quadriceps', 'fessiers'],
  help: ['abdominaux', 'hautdos'],
  start: { ...SQUAT, arms: KB_RACK },
  ...rep({ depth: 1, tilt: 22 }),
  grip: 1, load: 0.35,
  props: kettlebells(['handL', 'handR'], 0.85, { swing: [KB_SWING] }),
})

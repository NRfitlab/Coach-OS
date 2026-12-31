import { barbell, exercise, lift } from '../engine/kit'

export default exercise({
  name: 'Snatch-grip deadlift',
  label: 'Soulevé de terre prise d’arraché',
  main: ['fessiers', 'ischios', 'hautdos'],
  help: ['erecteurs', 'quadriceps'],
  start: { y: 5.5, bar: 2.25, tilt: 62, legs: { foot: [1.2, 0], yaw: 10 }, arms: { hang: [4.4, 1.6], thumb: 'in' } },
  rest: 0.9,
  // la barre passe d'abord les genoux, puis les hanches avancent
  steps: [{ to: { y: 7.6, tilt: 55, arms: { hang: [4.4, 1.85], thumb: 'in' } }, in: 1.1, ease: 'push' }, { to: { depth: 0, tilt: 0, arms: { hang: [4.4, 2.1], thumb: 'in' } }, in: 0.9, hold: 0.8, ease: 'land' }, { to: { y: 7.7, tilt: 54, arms: { hang: [4.4, 1.85], thumb: 'in' } }, in: 1.1, ease: 'push', effort: 0.7 }, { in: 1.1, ease: 'land', effort: 0.6 }],
  grip: 1, load: 0.8,
  props: barbell(),
  view: { az: 30 },
})

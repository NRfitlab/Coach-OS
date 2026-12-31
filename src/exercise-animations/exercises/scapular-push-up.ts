import { exercise, PLANK, rep } from '../engine/kit'

export default exercise({
  name: 'Scapular push-up',
  label: 'Pompe scapulaire',
  main: ['hautdos', 'pectoraux'],
  help: ['abdominaux'],
  start: PLANK,
  ...rep({ y: 4.05, protract: -17, tilt: 74 }, { go: 1.2, hold: 0.3, back: 1.1, rest: 0.4 }),
  grip: -1,
  view: { az: 70, el: 10 },
})

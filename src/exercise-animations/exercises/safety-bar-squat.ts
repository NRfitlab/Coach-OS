import { exercise, SQUAT, barOnBack, link, rep } from '../engine/kit'

export default exercise({
  name: 'Safety bar squat',
  label: 'Squat à la barre de sécurité',
  main: ['quadriceps', 'fessiers'],
  help: ['hautdos'],
  start: { ...SQUAT, arms: { hand: ['chest', 1.35, 0.55, 2.6], elbow: [0.5, -1, 0.1], thumb: 'up' } },
  ...rep({ depth: 0.98, tilt: 30 }),
  grip: 1, load: 0.8,
  props: [...barOnBack(), link(['chest', 1.35, 1.75, -0.9], ['chest', 1.35, 1.65, 1.8], 'pad', 0.3), link(['chest', -1.35, 1.75, -0.9], ['chest', -1.35, 1.65, 1.8], 'pad', 0.3), link(['chest', 1.35, 1.65, 1.8], 'handL', 'steel', 0.15), link(['chest', -1.35, 1.65, 1.8], 'handR', 'steel', 0.15)],
  view: { az: 50 },
})

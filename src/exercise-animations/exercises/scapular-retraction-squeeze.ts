import { exercise, STAND, lift } from '../engine/kit'

export default exercise({
  name: 'Scapular retraction squeeze',
  label: 'Serrage des omoplates',
  main: ['hautdos'],
  help: ['deltoides'],
  start: { ...STAND, protract: 10, arms: { up: 10, plane: 80, bend: 10 } },
  ...lift({ protract: -19, shrug: -4, bend: -3, arms: { up: 14, plane: 100, bend: 12 } }, { hold: 1.4 }),
  view: { az: 146, on: ['chest', 0, -1.2, 0], half: 6 },
})

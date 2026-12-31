import { exercise, COBRA, PRONE, floor, lift } from '../engine/kit'

export default exercise({
  name: 'Prone press-up',
  label: 'Extension en appui sur les mains sur le ventre',
  main: ['erecteurs'],
  help: ['abdominaux'],
  start: { ...PRONE, z: 0, arms: floor(2.1, 4.3, [0.4, 0.6, -1]) },
  ...lift({ ...COBRA }, { hold: 1 }),
  grip: -1,
  view: { az: 74 },
})

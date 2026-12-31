import { exercise, PRONE, lift } from '../engine/kit'

export default exercise({
  name: 'Prone thoracic extension lift',
  label: 'Élévation thoracique sur le ventre',
  main: ['hautdos', 'erecteurs'],
  help: ['deltoides'],
  start: { ...PRONE, z: 0, arms: { up: 14, plane: 100, bend: 3, palm: 'down' } },
  ...lift({ bend: -26, neck: [2, 0, 0], arms: { up: 20, plane: 160 } }, { hold: 0.9 }),
  view: { az: 72 },
})

import { exercise, BAR_Y, hang, highBar, lift } from '../engine/kit'

export default exercise({
  name: 'Hanging knee raise',
  label: 'Relevé de genoux suspendu',
  main: ['abdominaux', 'quadriceps'],
  help: ['avantbras'],
  start: hang(2.7),
  ...lift({ y: 11.2, z: 0.5, tilt: -10, bend: 22, neck: [6, 0, 0], legs: { hip: 104, bend: 108, abd: 0, point: 20 } }),
  grip: 1,
  props: highBar(BAR_Y),
  view: { az: 60 },
})

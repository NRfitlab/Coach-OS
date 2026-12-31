import { exercise, BAR_Y, hang, highBar, lift } from '../engine/kit'

export default exercise({
  name: 'Hanging leg raise',
  label: 'Relevé de jambes suspendu',
  main: ['abdominaux', 'quadriceps'],
  help: ['avantbras'],
  start: hang(2.7),
  ...lift({ y: 11.2, z: 1, tilt: -16, bend: 16, neck: [6, 0, 0], legs: { hip: 98, bend: 3, abd: 0, point: 30 } }),
  grip: 1,
  props: highBar(BAR_Y),
  view: { az: 60 },
})

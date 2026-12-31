import { exercise, hold, PRONE } from '../engine/kit'

export default exercise({
  name: 'Superman hold',
  label: 'Superman',
  main: ['erecteurs', 'fessiers'],
  help: ['deltoides', 'hautdos'],
  start: { ...PRONE, neck: [2, 0, 0], arms: { up: 168, plane: 20, bend: 6, palm: 'down', fingers: [0.1, 0, 1] } },
  ...hold({ bend: -26, neck: [10, 0, 0], legs: { hip: -16, bend: 0, abd: 2, point: 74 }, arms: { up: 176, plane: 12, bend: 4, palm: 'down', fingers: [0.1, 0.2, 1] } }, { go: 1.3, hold: 2.8, back: 1.5 }),
  view: { az: 62, el: 14 },
})

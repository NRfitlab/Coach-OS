import { exercise, LONG_SIT, hold } from '../engine/kit'

export default exercise({
  name: 'Quad set',
  label: 'Contraction isométrique du quadriceps',
  main: ['quadriceps'],
  help: [],
  start: { ...LONG_SIT, legL: { hip: 74, bend: 12, abd: 3, point: 6 }, legR: { foot: [1.3, 4.6], yaw: 4 } },
  ...hold({ legL: { hip: 70, bend: 1, abd: 3, point: -10 } }, { go: 0.9, back: 0.9, hold: 2.4 }),
  props: [{ shape: 'cylinder', size: [0.42, 2], at: [1.2, 0.42, 4.3], material: 'wall' }],
  view: { az: 70 },
})

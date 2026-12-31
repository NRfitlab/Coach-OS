import { block, crossed, CROSSED, exercise, KNEEL, rep } from '../engine/kit'

export default exercise({
  name: 'Reverse Nordic curl',
  label: 'Nordic inversé (quadriceps)',
  main: ['quadriceps'],
  help: ['abdominaux'],
  start: { ...KNEEL, neck: [0, 0, 0], arms: CROSSED },
  ...rep({ tilt: -46, neck: [14, 0, 0], legs: { bend: 136 }, arms: crossed(-46) }, { rest: 0.8, go: 2.9, hold: 0.5, back: 2 }),
  props: [block(4.6, 0.3, 7.5, 0, -1.9, -0.3)],
  view: { az: 76 },
})

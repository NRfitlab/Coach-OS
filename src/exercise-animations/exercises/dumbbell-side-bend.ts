import { BEHIND_HEAD, dumbbells, exercise, rep, STAND } from '../engine/kit'

export default exercise({
  name: 'Dumbbell side bend',
  label: 'Inclinaison latérale à l’haltère',
  main: ['obliques'],
  help: [],
  start: { ...STAND, legs: { foot: [1.5, 0], yaw: 8 }, armL: { hang: [2.54, 0.3], thumb: 'fwd' }, armR: BEHIND_HEAD },
  ...rep({ side: -46, roll: -9, x: -0.6, armL: { hang: [2.3, 0.3] } }, { rest: 0.7, go: 1.8, hold: 0.4, back: 1.5 }),
  grip: 0.9, props: dumbbells(['handL'], 0.75),
  view: { az: 8 },
})

import { exercise, dumbbells, rep } from '../engine/kit'

export default exercise({
  name: 'Single-leg Romanian deadlift',
  label: 'Soulevé de terre roumain à une jambe',
  main: ['ischios', 'fessiers'],
  help: ['abdominaux'],
  start: { legL: { foot: [0.7, 0], yaw: 2 }, legR: { hip: 4, bend: 48, point: 20, abd: 0 }, armR: { hang: [2.3, 1], thumb: 'fwd' }, armL: { up: 24, plane: 85, bend: 8 } },
  ...rep({ y: 8.7, tilt: 78, legR: { hip: -4, bend: 8, point: 10 }, armR: { hang: [1.6, 1.2] }, armL: { up: 60, plane: 95 } }),
  grip: 1, load: 0.12,
  props: dumbbells(['handR']),
  view: { az: 66 },
})

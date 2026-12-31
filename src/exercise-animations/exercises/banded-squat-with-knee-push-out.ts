import { exercise, SQUAT, link, rep } from '../engine/kit'

export default exercise({
  name: 'Banded squat with knee push-out',
  label: 'Squat avec bande aux genoux (ouverture)',
  main: ['fessiers', 'quadriceps'],
  help: [],
  start: { ...SQUAT, legs: { foot: [2, 0], yaw: 18, knee: [0.1, 0, 1] }, arms: { up: 64, plane: 2, turn: -45, bend: 7 } },
  ...rep({ depth: 0.98, tilt: 34, legs: { knee: [0.55, 0, 1] }, arms: { up: 118 } }),
  props: [link(['thighL', 0.95, -3.7, 0], ['thighL', 0.1, -3.7, 1.05], 'band', 0.2), link(['thighL', 0.1, -3.7, 1.05], ['thighR', -0.1, -3.7, 1.05], 'band', 0.2), link(['thighR', -0.1, -3.7, 1.05], ['thighR', -0.95, -3.7, 0], 'band', 0.2), link(['thighL', 0.1, -3.7, -0.95], ['thighR', -0.1, -3.7, -0.95], 'band', 0.2), link(['thighL', 0.95, -3.7, 0], ['thighL', 0.1, -3.7, -0.95], 'band', 0.2), link(['thighR', -0.95, -3.7, 0], ['thighR', -0.1, -3.7, -0.95], 'band', 0.2)],
  view: { az: 26 },
})

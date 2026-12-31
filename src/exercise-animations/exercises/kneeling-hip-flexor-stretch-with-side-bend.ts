import { exercise, HALF_KNEEL, ON_HIPS, hold } from '../engine/kit'

export default exercise({
  name: 'Kneeling hip flexor stretch with side bend',
  label: 'Fléchisseurs de hanche à genou avec inclinaison latérale',
  main: ['quadriceps'],
  help: ['obliques'],
  start: { ...HALF_KNEEL, tilt: 2, armR: { up: 60, plane: 60, bend: 20 }, armL: ON_HIPS },
  ...hold({ tilt: -8, side: 24, neck: [0, 6, 0], armR: { up: 168, plane: 84, bend: 14 } }),
  view: { az: 26 },
})

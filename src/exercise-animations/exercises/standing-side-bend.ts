import { exercise, ON_HIPS, STAND, hold } from '../engine/kit'

export default exercise({
  name: 'Standing side bend',
  label: 'Inclinaison latérale debout',
  main: ['obliques'],
  help: ['dorsaux'],
  start: { ...STAND, z: -0.5, x: 0, armL: { up: 170, plane: 88, bend: 8 }, armR: ON_HIPS },
  ...hold({ x: 0.5, side: 34, neck: [0, 6, 0], armL: { up: 166, plane: 88, bend: 14 } }, { hold: 1.8 }),
  view: { az: 8 },
})

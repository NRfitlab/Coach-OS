import { exercise, ON_HIPS, STAND, hold } from '../engine/kit'

export default exercise({
  name: 'Standing crossed-leg side bend',
  label: 'Inclinaison latérale debout, jambes croisées',
  main: ['fessiers'],
  help: ['obliques'],
  start: { ...STAND, x: 0, z: -0.4, y: 9.1, legL: { foot: [0.5, -1.3], yaw: 0 }, legR: { foot: [-0.7, 1.2], yaw: 0 }, armL: { up: 60, plane: 88, bend: 16 }, armR: ON_HIPS },
  ...hold({ x: 0.9, side: 28, neck: [0, 4, 0], armL: { up: 164, plane: 88, bend: 16 } }),
  view: { az: 10 },
})

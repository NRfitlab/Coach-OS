import { exercise, QUAD, sway } from '../engine/kit'

export default exercise({
  name: 'Cat-cow',
  label: 'Chat-vache',
  main: ['erecteurs', 'abdominaux'],
  help: [],
  start: QUAD,
  ...sway({ tilt: 62, bend: 52, neck: [36, 0, 0], legs: { hip: 62 } }, { tilt: 102, bend: -38, neck: [-28, 0, 0], legs: { hip: 102 } }, 1.7, 0.5),
  grip: -1,
  view: { az: 72 },
})

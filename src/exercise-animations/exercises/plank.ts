import { exercise, FOREARM_PLANK, hold } from '../engine/kit'

export default exercise({
  name: 'Plank',
  label: 'Gainage ventral (planche)',
  main: ['abdominaux'],
  help: ['obliques', 'erecteurs'],
  start: { ...FOREARM_PLANK, y: 1.75, z: 0.6, tilt: 76, legs: { foot: [0.9, -9.1], yaw: 0, heel: 68, knee: [0, -1, 0.3] } },
  ...hold(FOREARM_PLANK, { hold: 3.6 }),
  grip: 0.8,
  view: { az: 72 },
})

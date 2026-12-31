import { exercise, CHILD, QUAD, floor } from '../engine/kit'

export default exercise({
  name: 'Cat-cow to child’s pose flow',
  label: 'Chat-vache vers posture de l’enfant',
  main: ['erecteurs', 'hautdos'],
  help: ['fessiers'],
  start: { ...QUAD, tilt: 84 },
  rest: 0.2,
  steps: [{ to: { tilt: 62, bend: 50, neck: [34, 0, 0], legs: { hip: 62 } }, in: 1.3, hold: 0.3 }, { to: { tilt: 100, bend: -36, neck: [-26, 0, 0], legs: { hip: 100 } }, in: 1.5, hold: 0.3 }, { to: { ...CHILD, arms: floor(1.9, 4.9, [1, 0.2, 0]) }, in: 1.7, hold: 1 }, { in: 1.5 }],
  grip: -1,
  view: { az: 68 },
})

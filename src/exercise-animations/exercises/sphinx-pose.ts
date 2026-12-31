import { exercise, FOREARMS, PRONE, hold } from '../engine/kit'

export default exercise({
  name: 'Sphinx pose',
  label: 'Posture du sphinx',
  main: ['abdominaux'],
  help: ['erecteurs', 'quadriceps'],
  start: { ...PRONE, z: 0, arms: { hand: [1.7, 0.3, 7.2], elbow: [1, 0.2, -0.3], palm: 'down', fingers: 'fwd' } },
  ...hold({ y: 1, z: 0.1, tilt: 82, bend: -36, neck: [-4, 0, 0], legs: { hip: -8, bend: 0, point: 72 }, arms: FOREARMS }),
  grip: -1,
  view: { az: 72 },
})

import { exercise, STAND, hold } from '../engine/kit'

export default exercise({
  name: 'Prayer stretch',
  label: 'Posture de la prière (poignets)',
  main: ['avantbras'],
  help: [],
  start: { ...STAND, arms: { hand: ['chest', 0.12, 0.6, 2.4], elbow: [1, -0.6, 0], palm: 'in', fingers: 'up' } },
  ...hold({ arms: { hand: ['chest', 0.12, -1.4, 2.3], elbow: [1, 0.1, 0], palm: 'in', fingers: 'up' } }),
  grip: -1,
  view: { az: 18, on: ['chest', 0, -0.4, 0], half: 5 },
})

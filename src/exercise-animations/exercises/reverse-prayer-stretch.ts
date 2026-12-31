import { exercise, STAND, hold } from '../engine/kit'

export default exercise({
  name: 'Reverse prayer stretch',
  label: 'Posture de la prière inversée (poignets)',
  main: ['avantbras'],
  help: [],
  start: { ...STAND, arms: { hand: ['chest', 0.2, -1.2, 2.6], elbow: [1, -0.4, 0], palm: 'out', fingers: 'down' } },
  ...hold({ arms: { hand: ['chest', 0.2, 0.4, 2.6], elbow: [1, 0, 0], palm: 'out', fingers: 'down' } }),
  grip: -1,
  view: { az: 18, on: ['chest', 0, -0.4, 0], half: 5 },
})

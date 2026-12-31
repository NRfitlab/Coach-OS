import { exercise, RELAX, sides } from '../engine/kit'

export default exercise({
  name: 'Lateral lunge reach',
  label: 'Fente latérale avec bras tendu',
  main: ['adducteurs', 'fessiers'],
  help: ['quadriceps'],
  start: { x: 0, z: -0.6, legs: { foot: [4.2, 0], yaw: 8 }, arms: RELAX, y: 8.3, tilt: 4 },
  ...sides({ x: 2.9, y: 5.6, z: -2.4, tilt: 58, turn: 10, legL: { foot: [4.2, 0], yaw: 12 }, armL: { hand: [4.4, 3.4, 2.4], elbow: [0.6, 0.2, 0] }, armR: { hand: [-3.2, 3.4, 2.6], elbow: [0.6, 0.2, 0] } }, { hold: 0.8, go: 1.6, back: 1.5 }),
  view: { az: 16 },
})

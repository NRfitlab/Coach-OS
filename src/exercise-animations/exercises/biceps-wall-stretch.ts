import { exercise, RELAX, STAND, hold, sideWall } from '../engine/kit'

export default exercise({
  name: 'Biceps wall stretch',
  label: 'Étirement du biceps au mur',
  main: ['biceps'],
  help: ['pectoraux'],
  start: { ...STAND, x: -2, z: 0, armR: { hand: [6.72, 13.7, -1.4], elbow: [0, -1, -0.4], palm: 'out', fingers: 'back' }, armL: RELAX },
  ...hold({ turn: 40, twist: 12, x: -1.5, z: 0.5 }),
  grip: -1,
  props: sideWall(-6.8, 9),
  view: { az: 24 },
})

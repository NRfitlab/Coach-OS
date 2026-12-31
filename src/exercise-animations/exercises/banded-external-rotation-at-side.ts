import { exercise, elbowIn, ON_HIPS, STAND, block, lift, link } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (turn: number): Pose => ({ armR: elbowIn(turn, 9) })

export default exercise({
  name: 'Banded external rotation at side',
  label: 'Rotation externe à la bande, coude au corps',
  main: ['deltoides'],
  help: ['hautdos'],
  start: { ...STAND, ...at(-50), armL: ON_HIPS },
  ...lift(at(45), { hold: 0.5 }),
  grip: 1,
  props: [link('handR', [9, 11.6, 3]), block(0.5, 15, 0.5, 9, 3, 0, 'dark'), { shape: 'cylinder', size: [0.34, 1.3], at: ['chest', -1.85, -2.2, 0], rotate: [0, 90, 0], material: 'wall' }],
  view: { az: 12 },
})

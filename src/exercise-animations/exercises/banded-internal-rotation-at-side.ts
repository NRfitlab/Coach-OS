import { exercise, elbowIn, ON_HIPS, STAND, block, lift, link } from '../engine/kit'
import type { Pose } from '../engine/types'

const at = (turn: number): Pose => ({ armR: elbowIn(turn, 9) })

export default exercise({
  name: 'Banded internal rotation at side',
  label: 'Rotation interne à la bande, coude au corps',
  main: ['deltoides', 'pectoraux'],
  help: ['dorsaux'],
  start: { ...STAND, ...at(45), armL: ON_HIPS },
  ...lift(at(-50), { hold: 0.5 }),
  grip: 1,
  props: [link('handR', [-11, 11.6, 2.6]), block(0.5, 15, 0.5, -11, 2.6, 0, 'dark'), { shape: 'cylinder', size: [0.34, 1.3], at: ['chest', -1.85, -2.2, 0], rotate: [0, 90, 0], material: 'wall' }],
  view: { az: 12 },
})

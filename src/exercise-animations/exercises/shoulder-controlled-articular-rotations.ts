import { exercise, RELAX, STAND } from '../engine/kit'

const at = (up: number, plane: number, turn: number) => ({ armR: { up, plane, turn, bend: 3 } }) as const

export default exercise({
  name: 'Shoulder controlled articular rotations',
  label: 'Rotations articulaires contrôlées de l’épaule',
  main: ['deltoides'],
  help: ['hautdos'],
  start: { ...STAND, armR: { up: 8, plane: 20, turn: 0, bend: 3 }, armL: RELAX },
  rest: 0.2,
  steps: [{ to: at(62, 12, 0), in: 1 }, { to: at(118, 14, 0), in: 1 }, { to: at(172, 40, 0), in: 1 }, { to: at(118, 108, 0), in: 1.1 }, { to: at(66, 140, 0), in: 1.1 }, { to: at(26, 160, 0), in: 0.9 }, { in: 0.8 }],
  view: { az: -54 },
})

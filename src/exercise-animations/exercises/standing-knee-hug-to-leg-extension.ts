import { exercise, STAND } from '../engine/kit'

const hug = (x: number) => ({ hand: ['shinL', x, -0.6, 0.95], elbow: [1, -0.5, -0.2], palm: 'back', fingers: [-Math.sign(x), 0.2, 0] }) as const

export default exercise({
  name: 'Standing knee hug to leg extension',
  label: 'Genou à la poitrine puis extension, debout',
  main: ['ischios', 'fessiers'],
  help: ['quadriceps'],
  start: { ...STAND, x: -0.5, legR: { foot: [0.7, 0], yaw: 3 }, legL: { hip: 125, bend: 130, abd: 0, point: 0 }, armL: hug(0.35), armR: { ...hug(0.35), hand: ['shinL', 0.35, -0.3, 0.95] } },
  rest: 0.6,
  steps: [{ to: { tilt: 0, legL: { hip: 84, bend: 6, abd: 0, point: -6 }, arms: undefined, armL: { up: 58, plane: 70, bend: 24 }, armR: { up: 58, plane: 70, bend: 24 } }, in: 1.2, hold: 0.5 }, { in: 1.1 }],
  view: { az: 56 },
})

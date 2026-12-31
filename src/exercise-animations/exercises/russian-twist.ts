import { exercise, ball } from '../engine/kit'

export default exercise({
  name: 'Russian twist',
  label: 'Rotation russe',
  main: ['obliques'],
  help: ['abdominaux'],
  start: { y: 0.64, z: 0, tilt: -36, bend: 12, neck: [10, 0, 0], legs: { foot: [0.8, 7.2], h: 1.1, yaw: 0, heel: -18, knee: [0, 1, 0.3] }, shape: { flat: 0, fist: 0.35 }, arms: { hand: ['chest', 1.18, 0.6, 3.2], elbow: [1, -0.5, 0], palm: [-1, 0, 0.15], fingers: [0.15, 0.3, 1] } },
  rest: 0, steps: [{ to: { twist: 42, turn: 6, arms: { hand: ['chest', 1.18, -1.2, 3.1] } }, in: 0.75, hold: 0.25, ease: 'land' }, { in: 0.72, ease: 'push', effort: 0.7 }, { to: { twist: -42, turn: -6, arms: { hand: ['chest', 1.18, -1.2, 3.1] } }, in: 0.72, hold: 0.25, ease: 'land' }, { in: 0.75, ease: 'push', effort: 0.7 }],
  props: ball(0.9, 'hands', [0, 0, 0.1]),
  view: { az: 34 },
})

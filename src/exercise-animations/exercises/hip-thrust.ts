import { exercise, barbell, block, lift } from '../engine/kit'

export default exercise({
  name: 'Hip thrust',
  label: 'Poussée de hanche (hip thrust)',
  main: ['fessiers'],
  help: ['ischios'],
  start: { pin: ['chest', 0, 4.96, -3.6], tilt: -34, neck: [10, 0, 0], legs: { foot: [1.5, 3.7], yaw: 10 }, arms: { hand: ['pelvis', 2.7, -0.15, 1.35], elbow: [1, -0.3, -0.6], thumb: 'in' } },
  ...lift({ pin: ['chest', 0, 5.48, -3.7], tilt: -91, neck: [38, 0, 0] }, { hold: 1.2 }),
  grip: 1,
  props: [...barbell(['pelvis', 0, 0, 0], { offset: [0, -0.15, 1.35] }), block(9, 0.9, 2.8, 0, -5.5, 4.2), block(0.5, 4.2, 0.5, 3.6, -5.5, 0, 'steel'), block(0.5, 4.2, 0.5, -3.6, -5.5, 0, 'steel')],
  view: { az: 42, el: 10 },
})

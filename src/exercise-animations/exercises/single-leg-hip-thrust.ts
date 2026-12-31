import { block, exercise, lift } from '../engine/kit'

export default exercise({
  name: 'Single-leg hip thrust',
  label: 'Poussée de hanche à une jambe',
  main: ['fessiers'],
  help: ['ischios', 'abdominaux'],
  start: { pin: ['chest', 0, 4.96, -3.6], tilt: -34, neck: [10, 0, 0], legL: { foot: [0.7, 3.7], yaw: 4 }, legR: { hip: 104, bend: 76, abd: 0, point: 0 }, arms: { hand: [7.62, 5.27, -4.65], elbow: [0, 0.2, -1], palm: 'down', fingers: 'out' } },
  ...lift({ pin: ['chest', 0, 5.48, -3.7], tilt: -91, neck: [38, 0, 0], legR: { hip: 86, bend: 92 } }, { go: 1.3, hold: 1, back: 2 }),
  props: [block(17, 0.9, 2.8, 0, -5.5, 4.2), block(0.5, 4.2, 0.5, 6.9, -5.5, 0, 'steel'), block(0.5, 4.2, 0.5, -6.9, -5.5, 0, 'steel')],
  view: { az: 58, el: 10 },
})

import { barbell, block, exercise, lift } from '../engine/kit'

export default exercise({
  name: 'Rack pull',
  label: 'Soulevé de terre partiel (rack pull)',
  main: ['fessiers', 'erecteurs', 'hautdos'],
  help: ['ischios', 'avantbras'],
  start: { y: 8, bar: 4.95, tilt: 48, legs: { foot: [1.2, 0], yaw: 8 }, arms: { hang: [2.2, 1.75], thumb: 'in' } },
  ...lift({ depth: 0, tilt: 0, arms: { hang: [2.2, 1.9] } }, { go: 1.4, hold: 0.8, back: 1.9 }),
  grip: 1, load: 0.8,
  props: [...barbell(), ...[-5.3, 5.3].flatMap((x) => [block(0.4, 0.4, 4.6, x, 0.7, 4.4, 'steel'), { ...block(0.5, 19, 0.5, x, -1.8, 0, 'dark'), background: true }, block(0.5, 5.2, 0.5, x, 3.2, 0, 'dark')])],
  view: { az: 40 },
})

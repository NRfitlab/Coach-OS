import { exercise, HALF_KNEEL, cable, handle, lift } from '../engine/kit'

export default exercise({
  name: 'Single-arm lat pulldown',
  label: 'Tirage vertical à une main',
  main: ['dorsaux'],
  help: ['biceps'],
  start: { ...HALF_KNEEL, tilt: 6, armR: { hand: [1.9, 16.2, 2.2], elbow: [1, -0.6, 0], thumb: 'in' }, armL: { hand: ['thighL', 0.1, -3.2, 1.35], elbow: [1, 0, -0.4] } },
  ...lift({ tilt: -2, armR: { hand: [2.5, 10.4, 1.7], elbow: [0.5, -1, -0.2], thumb: 'in' } }),
  grip: 1,
  props: [...cable([-2.1, 19, 3.4], 'handR').slice(0, 2), handle(1.1, 'handR')],
  view: { az: -46 },
})

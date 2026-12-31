import { ACROSS, dumbbells, elbowIn, exercise, lift } from '../engine/kit'

export default exercise({
  name: 'Side-lying external rotation',
  label: 'Rotation externe allongé à l’haltère',
  main: ['deltoides'],
  help: ['hautdos'],
  start: { ...ACROSS, on: 0.35, tilt: 0, legs: { hip: 42, bend: 70, abd: 0, point: 10 }, armR: { hand: [4.4, 0.6, 6.4], elbow: [0, 0, -1], palm: 'up', fingers: 'fwd' }, armL: elbowIn(-50, 6) },
  ...lift({ armL: elbowIn(48, 6) }, { go: 1.4, hold: 0.6, back: 2.1 }),
  grip: 0.8, props: dumbbells(['handL'], 0.42),
  view: { az: 12, el: 24 },
})

import { exercise, CHILD, KNEEL, through } from '../engine/kit'

export default exercise({
  name: 'Child’s pose',
  label: 'Posture de l’enfant',
  main: ['erecteurs'],
  help: ['fessiers', 'dorsaux'],
  start: { ...KNEEL, pin: ['shinL', 1.1, 0.55, 0], arms: { hand: ['thighL', 0.25, -1.9, 1.45], elbow: [1, 0, -0.7] } },
  ...through({ pin: ['shinL', 1.1, 0.55, 0], tilt: 40, legs: { hip: 100, bend: 150 }, arms: { hand: [1.8, 1.5, 4], elbow: [1, 0, -0.4], palm: 'down', fingers: 'fwd' } }, CHILD, { go: 2.4, hold: 2.4, back: 2.2 }),
  grip: -1,
  view: { az: 66 },
})

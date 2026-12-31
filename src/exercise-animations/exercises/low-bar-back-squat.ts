import { exercise, SQUAT, barOnBack, rep } from '../engine/kit'

export default exercise({
  name: 'Low-bar back squat',
  label: 'Squat arrière barre basse',
  main: ['fessiers', 'quadriceps'],
  help: ['ischios', 'erecteurs'],
  start: { ...SQUAT, tilt: 6, legs: { foot: [2.1, 0], yaw: 22 }, arms: { hand: ['chest', 4, 0.9, -0.58], elbow: [1, -1.1, -0.7], thumb: 'in', local: true } },
  ...rep({ depth: 0.92, tilt: 48 }),
  grip: 1, load: 0.8,
  props: barOnBack({ offset: [0, 0.9, -0.58] }),
  view: { az: 50 },
})

import { exercise, SIT_BACK, sway } from '../engine/kit'

export default exercise({
  name: 'Windshield wipers',
  label: 'Essuie-glaces de hanches',
  main: ['fessiers'],
  help: ['adducteurs'],
  start: { ...SIT_BACK, legs: { foot: [3, 4.4], yaw: 16, knee: [0, 1, 0] } },
  ...sway({ turn: -8, legL: { ankle: [3, 0.7, 4.2], knee: [-1, 0.1, 0.2] }, legR: { ankle: [3, 0.7, 4.2], knee: [1, 0.1, 0.2] } }, { turn: 8, legL: { ankle: [3, 0.7, 4.2], knee: [1, 0.1, 0.2] }, legR: { ankle: [3, 0.7, 4.2], knee: [-1, 0.1, 0.2] } }, 1.6, 0.6),
  grip: -1,
  view: { az: 14, el: 14 },
})

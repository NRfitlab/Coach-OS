import { exercise, SIT_BACK, sway } from '../engine/kit'

export default exercise({
  name: 'Seated hip internal rotation rock',
  label: 'Bascule en rotation interne de hanche assis',
  main: ['fessiers'],
  help: [],
  start: { ...SIT_BACK, legs: { foot: [2.9, 4.6], yaw: 16, knee: [0, 1, 0] } },
  ...sway({ legL: { ankle: [2.9, 0.7, 4.6], knee: [-1, 0.45, 0.1] }, legR: { ankle: [2.9, 0.7, 4.6], knee: [1, 0.45, 0.1] } }, { legL: { ankle: [2.9, 0.7, 4.6], knee: [1, 0.45, 0.1] }, legR: { ankle: [2.9, 0.7, 4.6], knee: [-1, 0.45, 0.1] } }, 1.5, 0.4),
  grip: -1,
  view: { az: 20, el: 10 },
})

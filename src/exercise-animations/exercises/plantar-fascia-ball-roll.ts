import { exercise, chair, sit, smallBall, sway } from '../engine/kit'

export default exercise({
  name: 'Plantar fascia ball roll',
  label: 'Auto-massage plantaire à la balle',
  main: ['mollets'],
  help: [],
  start: { ...sit(), legL: { ankle: [1.3, 1.62, 3.9], knee: [0, 1, 0.3], point: 6 } },
  ...sway({ legL: { ankle: [1.3, 1.72, 3.2], point: 10 } }, { legL: { ankle: [1.3, 1.55, 4.7], point: 0 } }, 1.3, 0.1),
  props: [...chair(), smallBall([1.35, 0.38, 4.7], 0.38)].flat(),
  view: { az: 56, on: [1.2, 2.2, 4], half: 3.8 },
})

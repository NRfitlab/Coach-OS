import { exercise, ACROSS, sway } from '../engine/kit'

const T = { up: 86, plane: 90, bend: 3 } as const

export default exercise({
  name: 'Supine lumbar rotation',
  label: 'Rotation lombaire allongé, genoux de côté',
  main: ['obliques'],
  help: ['erecteurs'],
  start: { ...ACROSS, tilt: -90, legs: { hip: 58, bend: 96, abd: 0, point: 10 }, arms: T },
  ...sway({ tilt: -40, twist: 48 }, { tilt: -140, twist: -48 }, 1.7, 0.6),
  view: { az: 14, el: 30 },
})

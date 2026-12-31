import { barbell, exercise, lift, STAND } from '../engine/kit'

export default exercise({
  name: 'Reverse curl',
  label: 'Curl prise pronation',
  main: ['avantbras', 'biceps'],
  help: [],
  start: { ...STAND, arms: { up: 12, plane: 8, bend: 12, thumb: 'in', still: true } },
  ...lift({ arms: { bend: 124 } }, { go: 1.4, hold: 0.6, back: 2.3 }),
  grip: 1, props: barbell('hands', { plate: 1.1, length: 12 }),
  view: { az: 56 },
})

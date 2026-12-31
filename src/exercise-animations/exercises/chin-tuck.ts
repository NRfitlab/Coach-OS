import { exercise, NECK_VIEW, chair, lift, sit } from '../engine/kit'

export default exercise({
  name: 'Chin tuck',
  label: 'Rétraction du menton',
  main: ['hautdos'],
  help: [],
  start: { ...sit(), neck: [0, 0, 0], chin: 0.5 },
  ...lift({ chin: -0.75 }, { hold: 1.8 }),
  props: chair(),
  view: { az: 84, ...NECK_VIEW },
})

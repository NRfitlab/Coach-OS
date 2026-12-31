import { exercise, SUPINE_BENT, lift } from '../engine/kit'

export default exercise({
  name: 'Glute bridge',
  label: 'Pont fessier',
  main: ['fessiers'],
  help: ['ischios'],
  start: { ...SUPINE_BENT, pin: ['neck', 0, 1.05, -5.6], on: undefined },
  ...lift({ tilt: -117, neck: [27, 0, 0], pin: ['neck', 0, 1.05, -5.6] }, { hold: 1.2 }),
  view: { az: 74 },
})

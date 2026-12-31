import { exercise, BEHIND_HEAD, chair, hold, sit } from '../engine/kit'

export default exercise({
  name: 'Seated thoracic extension over chair',
  label: 'Extension thoracique assis sur dossier',
  main: ['hautdos'],
  help: ['pectoraux'],
  start: { ...sit(), tilt: 4, bend: 10, neck: [6, 0, 0], arms: BEHIND_HEAD },
  ...hold({ tilt: 0, bend: -40, neck: [-6, 0, 0] }, { hold: 1.6 }),
  props: chair(),
  view: { az: 72 },
})

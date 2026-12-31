import { exercise, SUPINE_BENT, sway } from '../engine/kit'

export default exercise({
  name: 'Suboccipital ball release',
  label: 'Relâchement des sous-occipitaux à la balle',
  main: ['hautdos'],
  help: [],
  start: { ...SUPINE_BENT, tilt: -91, neck: [2, 0, 0] },
  ...sway({ neck: [2, 0, 9] }, { neck: [2, 0, -9] }, 1.8, 0.4),
  props: [{ shape: 'sphere', size: [0.34], at: ['head', 0.35, -0.15, -0.95], material: 'accent' }],
  view: { az: 72, el: 8, on: ['chest', 0, 1.4, 0], half: 4.4 },
})

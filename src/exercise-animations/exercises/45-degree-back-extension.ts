import { exercise, crossed, block, lift, link } from '../engine/kit'

export default exercise({
  name: '45-degree back extension',
  label: 'Extension lombaire à 45°',
  main: ['erecteurs', 'fessiers'],
  help: ['ischios'],
  start: { y: 7.6, z: 0, tilt: 106, bend: 8, legs: { ankle: [1.1, 1.9, -6.35], knee: [0, -0.7, 0.7], point: -4 }, arms: crossed(110) },
  ...lift({ tilt: 47, bend: 0, arms: crossed(47) }),
  props: [block(4, 0.9, 2.6, 0, 0, 4.5, 'pad', [-45, 0, 0]), { shape: 'cylinder', size: [0.42, 4], at: [0, 2.6, -7.1], material: 'pad' }, block(4.2, 0.3, 2.6, 0, -6.9, 1, 'dark', [45, 0, 0]), { ...link([0, 0.3, -7.4], [0, 5, 0], 'steel', 0.22), background: true }, block(4, 0.3, 0.6, 0, 0.4, 0, 'steel'), block(0.4, 5, 0.4, 0, 0.35, 0, 'steel')],
  view: { az: 82 },
})

import { exercise, lift, SUPINE_BENT } from '../engine/kit'

export default exercise({
  name: 'Crunch',
  label: 'Crunch au sol',
  main: ['abdominaux'],
  help: ['obliques'],
  start: { ...SUPINE_BENT, arms: { hand: ['head', 0.95, 0.75, 0.1], elbow: [1, 0, 0.2] } },
  // seules les omoplates se décollent : le bassin et le bas du dos restent au sol
  ...lift({ bend: 40, neck: [10, 0, 0] }, { go: 1.1, hold: 0.6, back: 1.7 }),
  view: { az: 76, el: 8 },
})

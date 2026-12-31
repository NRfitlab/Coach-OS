import { exercise, lift, link, STAND } from '../engine/kit'

export default exercise({
  name: 'Band pull-apart',
  label: 'Écartement de bande devant la poitrine',
  main: ['hautdos', 'deltoides'],
  help: [],
  start: { ...STAND, arms: { hand: [1.9, 13.9, 5.95], elbow: [1, -0.4, 0], thumb: 'up' } },
  ...lift({ arms: { hand: [6.9, 13.8, 0.9], elbow: [0.4, -0.5, -1], thumb: 'up' }, protract: -8 }, { go: 1.2, hold: 0.7, back: 1.9 }),
  grip: 1, props: [link('handL', 'handR')],
  view: { az: 26, el: 14 },
})

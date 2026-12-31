import { exercise, elbowIn, ON_HIPS, STAND, cable, handle, lift } from '../engine/kit'

export default exercise({
  name: 'Cable external rotation',
  label: 'Rotation externe à la poulie',
  main: ['deltoides'],
  help: [],
  start: { ...STAND, armR: elbowIn(-55), armL: ON_HIPS },
  ...lift({ armR: elbowIn(50) }),
  grip: 1,
  props: [...cable([9.5, 11.4, 2.4], 'handR'), handle(1.1, 'handR')],
  view: { az: 8 },
})

import { exercise, cable, handle, lift } from '../engine/kit'

export default exercise({
  name: 'Cable fly',
  label: 'Écarté à la poulie',
  main: ['pectoraux'],
  help: ['deltoides'],
  start: { y: 8.7, tilt: 10, z: -0.4, legL: { foot: [0.9, 1.7], yaw: 4 }, legR: { foot: [0.9, -2], yaw: 6, heel: 16 }, arms: { hand: ['chest', 5.9, 1, 0.9], elbow: [0.3, -0.5, -1], thumb: 'up', flex: 18, arc: true } },
  ...lift({ arms: { hand: ['chest', 0.35, 0.7, 5], elbow: [1, -0.3, 0] } }),
  grip: 1,
  props: [...cable([9.5, 15, -2.5], 'handL'), ...cable([-9.5, 15, -2.5], 'handR'), handle(1, 'handL'), handle(1, 'handR')],
  view: { az: 28 },
})

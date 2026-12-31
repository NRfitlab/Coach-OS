import { exercise, lift } from '../engine/kit'

const frog = (z: number) => ({ ankle: [4.4, 0.6, z], knee: [1, -0.1, 0.35], point: 0, spin: 80 }) as const

export default exercise({
  name: 'Frog rock',
  label: 'Grenouille dynamique',
  main: ['adducteurs'],
  help: ['fessiers'],
  start: { y: 2.6, z: 0.5, tilt: 82, neck: [-4, 0, 0], legs: frog(-3.6), arms: { hand: [1.7, 0.35, 7.2], elbow: [0.3, -0.6, -0.6], palm: 'down', fingers: 'fwd' } },
  ...lift({ y: 2.5, z: -1.6, tilt: 82 }, { hold: 0.6 }),
  grip: -0.7,
  view: { az: 22, el: 36 },
})

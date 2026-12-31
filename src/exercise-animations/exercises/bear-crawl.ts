import { exercise, loop } from '../engine/kit'
import type { Pose } from '../engine/types'

const L = 2.6
const limb = (p: number) => { const q = p - Math.floor(p); return q < 0.55 ? { z: L / 2 - (L * q) / 0.55, h: 0 } : { z: -L / 2 + (L * (q - 0.55)) / 0.45, h: Math.sin((Math.PI * (q - 0.55)) / 0.45) } }
const at = (p: number): Pose => {
  const a = limb(p), b = limb(p + 0.5), hand = (l: { z: number; h: number }) => ({ hand: [1.9, 0.02 + l.h * 0.8, 5 + l.z] as const, elbow: [0.35, 0, -1] as const, palm: 'down' as const, fingers: 'fwd' as const })
  const foot = (l: { z: number; h: number }) => ({ foot: [1.2, -1.9 + l.z] as const, h: l.h * 0.6, heel: 58, yaw: 0 })
  return { y: 4.9, z: 0, tilt: 86, neck: [-8, 0, 0], armL: hand(a), legR: foot(a), armR: hand(b), legL: foot(b) }
}

export default exercise({
  name: 'Bear crawl',
  label: 'Marche de l’ours',
  main: ['abdominaux', 'deltoides'],
  help: ['quadriceps'],
  start: at(0),
  ...loop(Array.from({ length: 11 }, (_, i) => at((i + 1) / 12)), 1.9),
  travel: 2.6 / 0.55,
  grip: -1,
  view: { az: 60 },
})

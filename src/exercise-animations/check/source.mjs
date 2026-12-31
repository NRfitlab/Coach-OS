// Les exercices de la bibliothèque, lus dans les migrations du projet : c'est la même source que Supabase.
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('../../../supabase/migrations/', import.meta.url))
export const slugOf = (name) => name.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
/** Une ligne d'exercice commence par `('Nom anglais','…'`, parfois après l'identifiant de son mouvement (`'mobility', `). Les familles de mouvements (`insert into movements`) sont ignorées. `prefix` : début du nom des fichiers à lire (tous par défaut). */
export function fromMigrations(prefix = '') {
  const found = new Map()
  for (const file of readdirSync(dir).filter((f) => f.startsWith(prefix) && f.endsWith('.sql')).sort()) {
    const text = readFileSync(dir + file, 'utf8').replace(/insert into (public\.)?movements\b[^;]*;/g, '')
    // seuls les blocs qui créent des exercices ; les traductions et les images reprennent des noms déjà créés
    if (!/insert into (public\.)?exercises\b/.test(text)) continue
    for (const [, name, second] of text.matchAll(/^\s*\((?:'[a-z_]+',\s*)?'([A-Z0-9](?:[^']|'')+)',\s*'((?:[^']|'')*)'/gm)) { const n = name.replaceAll("''", "'"); if (!found.has(slugOf(n))) found.set(slugOf(n), { slug: slugOf(n), name: n, second, file }) }
  }
  return [...found.values()]
}

/** « World's greatest stretch » → `worlds-greatest-stretch` : le nom du fichier dans `exercises/`. */
export const slugOf = (name: string): string =>
  name.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// Saca las frases de A Fala para que las revisen hablantes: `npm run frases-fala -- frases.csv`.
import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'

const HABLAS = ['manegu', 'valverdeiru', 'lagarteiru']
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { LOCALES } = await server.ssrLoadModule('/src/i18n/index.ts')
const { BOASTS, LOCAL_SAYINGS, SAYINGS } = await server.ssrLoadModule('/src/content/sayings.ts')

/** Un texto con huecos se enseña con el nombre de cada hueco: «{n} puntos». */
function read(f) {
  const holes = (f.toString().match(/^\(([^)]*)\)/)?.[1] ?? '').split(',').map((h) => `{${h.trim()}}`)
  try { return String(f(...holes)) } catch { try { return String(f(holes)) } catch { return '' } }
}
const at = (x, path) => path.reduce((y, k) => y?.[k], x)
/** Cada texto con el camino hasta él. */
function* leaves(x, path = []) {
  if (typeof x === 'string' || typeof x === 'function') yield path
  else if (x && typeof x === 'object') for (const k of Object.keys(x)) yield* leaves(x[k], [...path, k])
}
const text = (locale, path) => { const v = at(locale, path); return typeof v === 'function' ? read(v) : v }

const rows = new Map()
for (const part of ['t', 'lessons', 'rules']) for (const path of leaves(LOCALES.es[part])) {
  if (['id', 'visual', 'kind'].includes(path.at(-1))) continue
  const [es, ...own] = ['es', ...HABLAS].map((id) => text(LOCALES[id][part], path))
  // Lo que sale igual en las tres es lo que sigue en castellano, o un nombre.
  if (es && own.some((s) => s !== es)) rows.set(es, own)
}
for (const [who, { text: said, speech }] of [...Object.entries(SAYINGS), ...Object.entries(BOASTS), ...Object.entries(LOCAL_SAYINGS)]) rows.set(`(${who}) ${said}`, HABLAS.map((id) => (id === speech ? said : '')))

const cell = (s) => `"${String(s).replaceAll('"', '""')}"`
const out = process.argv[2] ?? 'frases.csv'
writeFileSync(out, [['Castellano', 'Mañegu', 'Valverdeiru', 'Lagarteiru', 'Corrección'], ...[...rows].map(([es, own]) => [es, ...own, ''])].map((r) => r.map(cell).join(',')).join('\n') + '\n')
console.log(`${rows.size} frases en ${out}`)
await server.close()

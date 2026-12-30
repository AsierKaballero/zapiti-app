import type { Messages } from '../locales/es'

type DeepPartial<T> = T extends string | readonly unknown[] | ((...args: never[]) => unknown) ? T : { [K in keyof T]?: DeepPartial<T[K]> }
export type PartialMessages = DeepPartial<Messages>

type Tree = Record<string, unknown>
const isTree = (x: unknown): x is Tree => typeof x === 'object' && x !== null && !Array.isArray(x)

/** Completa una traducción parcial con los textos de otro idioma. */
export function complete(base: Messages, own: PartialMessages): Messages {
  const merge = (a: Tree, b: Tree): Tree => Object.fromEntries(Object.entries(a).map(([key, value]) => {
    const mine = b[key]
    return [key, mine === undefined ? value : isTree(value) && isTree(mine) ? merge(value, mine) : mine]
  }))
  return merge(base, own as Tree) as Messages
}

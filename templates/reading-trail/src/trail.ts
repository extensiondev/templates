export type TrailNode = {
  id: number
  url: string
  title: string
  parent: number | null
  at: number
}

export type Trail = {
  nodes: TrailNode[]
  current: Record<string, number>
  pendingParent: Record<string, number>
  paused: boolean
  nextId: number
}

export const MAX_NODES = 300

export const EMPTY_TRAIL: Trail = {
  nodes: [],
  current: {},
  pendingParent: {},
  paused: false,
  nextId: 1
}

export async function readTrail(): Promise<Trail> {
  const {trail} = await chrome.storage.local.get('trail')

  return {...EMPTY_TRAIL, ...(trail ?? {})}
}

export async function writeTrail(trail: Trail) {
  await chrome.storage.local.set({trail})
}

export function childrenOf(trail: Trail, parent: number | null) {
  return trail.nodes.filter((node) => node.parent === parent)
}

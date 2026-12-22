export type TabNode = {tab: chrome.tabs.Tab; children: TabNode[]}

export function buildTree(tabs: chrome.tabs.Tab[]): TabNode[] {
  const byId = new Map<number, TabNode>()
  const roots: TabNode[] = []

  for (const tab of tabs) {
    if (tab.id !== undefined) byId.set(tab.id, {tab, children: []})
  }

  for (const tab of tabs) {
    const node = tab.id !== undefined ? byId.get(tab.id) : undefined
    const parent = tab.openerTabId !== undefined ? byId.get(tab.openerTabId) : undefined

    if (!node) continue
    if (parent && parent !== node) parent.children.push(node)
    else roots.push(node)
  }

  return roots
}

export function descendants(node: TabNode): number[] {
  return node.children.flatMap((child) => [child.tab.id!, ...descendants(child)])
}

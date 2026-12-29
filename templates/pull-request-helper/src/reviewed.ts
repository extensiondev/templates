export type PullId = {owner: string; repo: string; number: string}

const key = ({owner, repo, number}: PullId) =>
  `reviewed:${owner}/${repo}#${number}`

export async function readReviewed(pull: PullId): Promise<Set<string>> {
  const stored = await chrome.storage.local.get(key(pull))
  const list = stored[key(pull)]

  return new Set(Array.isArray(list) ? (list as string[]) : [])
}

export async function writeReviewed(pull: PullId, reviewed: Set<string>) {
  if (reviewed.size === 0) {
    await chrome.storage.local.remove(key(pull))
    return
  }

  await chrome.storage.local.set({[key(pull)]: [...reviewed].sort()})
}

export type ReviewedPull = {pull: PullId; files: number}

const pattern = /^reviewed:([^/]+)\/([^#]+)#(\d+)$/

export async function listReviewed(): Promise<ReviewedPull[]> {
  const stored = await chrome.storage.local.get(null)

  return Object.entries(stored)
    .flatMap(([name, value]) => {
      const match = pattern.exec(name)

      if (!match || !Array.isArray(value) || value.length === 0) return []

      const [, owner, repo, number] = match

      return [{pull: {owner, repo, number}, files: value.length}]
    })
    .sort((a, b) =>
      `${a.pull.owner}/${a.pull.repo}`.localeCompare(
        `${b.pull.owner}/${b.pull.repo}`,
      ) || Number(b.pull.number) - Number(a.pull.number),
    )
}

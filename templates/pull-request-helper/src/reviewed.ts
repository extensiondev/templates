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

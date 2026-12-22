export const DAILY_URL = 'https://lichess.org/api/puzzle/daily'

export type Puzzle = {
  id: string
  fen: string
  solution: string[]
  rating: number
  themes: string[]
}

export type Saved = {day: string; puzzle: Puzzle; played: number; solved: boolean}

function today() {
  return new Date().toISOString().slice(0, 10)
}

export async function dailyPuzzle(): Promise<Saved> {
  const {daily} = (await chrome.storage.local.get('daily')) as {daily?: Saved}

  if (daily?.day === today()) return daily

  const response = await fetch(DAILY_URL, {headers: {accept: 'application/json'}})

  if (!response.ok) throw new Error(`Lichess answered ${response.status}`)

  const json = await response.json()
  const saved: Saved = {
    day: today(),
    puzzle: {
      id: json.puzzle.id,
      fen: json.puzzle.fen,
      solution: json.puzzle.solution,
      rating: json.puzzle.rating,
      themes: json.puzzle.themes ?? []
    },
    played: 0,
    solved: false
  }

  await chrome.storage.local.set({daily: saved})

  return saved
}

export async function saveProgress(saved: Saved) {
  await chrome.storage.local.set({daily: saved})
}

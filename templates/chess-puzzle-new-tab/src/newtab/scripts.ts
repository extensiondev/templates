import {GLYPH, colorOf, indexOf, parseFen, play, squareAt, type Position} from '../board'
import {dailyPuzzle, saveProgress, type Saved} from '../puzzle'

const REPLY_DELAY_MS = 450

const board = document.querySelector<HTMLDivElement>('#board')!
const message = document.querySelector<HTMLParagraphElement>('#message')!
const meta = document.querySelector<HTMLParagraphElement>('#meta')!
const open = document.querySelector<HTMLAnchorElement>('#open')!

let saved: Saved
let position: Position
let player: 'w' | 'b' = 'w'
let selected: number | null = null
let hinted: number | null = null
let lastMove: string | null = null

function positionAfter(moves: number) {
  let next = parseFen(saved.puzzle.fen)

  for (const move of saved.puzzle.solution.slice(0, moves)) next = play(next, move)

  return next
}

function draw() {
  const order = [...Array(64).keys()]
  const squares = player === 'w' ? order : order.reverse()

  board.replaceChildren(
    ...squares.map((index) => {
      const cell = document.createElement('button')
      const piece = position.squares[index]
      const name = squareAt(index)
      const dark = (Math.floor(index / 8) + (index % 8)) % 2 === 1

      cell.type = 'button'
      cell.className = dark ? 'square dark' : 'square'
      cell.ariaLabel = piece ? `${name} ${piece}` : name
      if (index === selected) cell.classList.add('selected')
      if (index === hinted) cell.classList.add('hint')
      if (lastMove && [lastMove.slice(0, 2), lastMove.slice(2, 4)].includes(name))
        cell.classList.add('last')

      if (piece) {
        const glyph = document.createElement('span')

        glyph.className = colorOf(piece) === 'w' ? 'piece white' : 'piece black'
        glyph.textContent = GLYPH[piece.toLowerCase()]
        cell.append(glyph)
      }

      cell.addEventListener('click', () => void choose(index))

      return cell
    })
  )
}

async function choose(index: number) {
  if (saved.solved) return

  if (selected === null || colorOf(position.squares[index]) === player) {
    selected = colorOf(position.squares[index]) === player ? index : null
    draw()
    return
  }

  const expected = saved.puzzle.solution[saved.played]
  const tried = `${squareAt(selected)}${squareAt(index)}`

  selected = null

  if (!expected.startsWith(tried)) {
    message.textContent = 'Not the move. Try again.'
    draw()
    return
  }

  hinted = null
  position = play(position, expected)
  lastMove = expected
  saved.played += 1
  draw()

  const reply = saved.puzzle.solution[saved.played]

  if (!reply) return finish()

  message.textContent = 'Good move.'
  setTimeout(async () => {
    position = play(position, reply)
    lastMove = reply
    saved.played += 1
    draw()
    if (saved.played >= saved.puzzle.solution.length) await finish()
    else {
      message.textContent = 'Good. Find the next move.'
      await saveProgress(saved)
    }
  }, REPLY_DELAY_MS)
}

async function finish() {
  saved.solved = true
  message.textContent = 'Solved. A new puzzle comes tomorrow.'
  await saveProgress(saved)
}

document.querySelector('#hint')!.addEventListener('click', () => {
  const next = saved?.puzzle.solution[saved.played]

  if (!next || saved.solved) return
  hinted = indexOf(next.slice(0, 2))
  draw()
})

document.querySelector('#reset')!.addEventListener('click', async () => {
  saved.played = 0
  saved.solved = false
  start()
  await saveProgress(saved)
})

function start() {
  position = positionAfter(saved.played)
  player = parseFen(saved.puzzle.fen).turn
  selected = null
  hinted = null
  lastMove = saved.played ? saved.puzzle.solution[saved.played - 1] : null
  message.textContent = saved.solved
    ? 'Solved. A new puzzle comes tomorrow.'
    : `${player === 'w' ? 'White' : 'Black'} to move. Find the best move.`
  draw()
}

async function init() {
  try {
    saved = await dailyPuzzle()
  } catch (error) {
    message.textContent = `Could not load today's puzzle: ${error instanceof Error ? error.message : error}`
    return
  }

  meta.textContent = `Rating ${saved.puzzle.rating} · ${saved.puzzle.themes.slice(0, 3).join(', ')}`
  open.href = `https://lichess.org/training/${saved.puzzle.id}`
  start()
}

void init()

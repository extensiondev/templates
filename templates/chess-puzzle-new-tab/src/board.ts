export type Piece = string | null

export type Position = {squares: Piece[]; turn: 'w' | 'b'}

const FILES = 'abcdefgh'

export function parseFen(fen: string): Position {
  const [placement, turn] = fen.split(' ')
  const squares: Piece[] = []

  for (const row of placement.split('/')) {
    for (const char of row) {
      if (/\d/.test(char)) squares.push(...Array<Piece>(Number(char)).fill(null))
      else squares.push(char)
    }
  }

  return {squares, turn: turn === 'b' ? 'b' : 'w'}
}

export function indexOf(square: string) {
  return (8 - Number(square[1])) * 8 + FILES.indexOf(square[0])
}

export function squareAt(index: number) {
  return `${FILES[index % 8]}${8 - Math.floor(index / 8)}`
}

export function colorOf(piece: Piece) {
  if (!piece) return null

  return piece === piece.toUpperCase() ? 'w' : 'b'
}

export function play(position: Position, uci: string): Position {
  const squares = [...position.squares]
  const from = indexOf(uci.slice(0, 2))
  const to = indexOf(uci.slice(2, 4))
  const piece = squares[from]
  const kind = piece?.toLowerCase()

  if (kind === 'k' && Math.abs(to - from) === 2) {
    const rookFrom = to > from ? from + 3 : from - 4
    const rookTo = to > from ? from + 1 : from - 1

    squares[rookTo] = squares[rookFrom]
    squares[rookFrom] = null
  }

  if (kind === 'p' && from % 8 !== to % 8 && !squares[to]) {
    squares[to + (colorOf(piece) === 'w' ? 8 : -8)] = null
  }

  const promotion = uci[4]

  squares[to] = promotion
    ? colorOf(piece) === 'w'
      ? promotion.toUpperCase()
      : promotion
    : piece
  squares[from] = null

  return {squares, turn: position.turn === 'w' ? 'b' : 'w'}
}

export const GLYPH: Record<string, string> = {
  k: '♚',
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟'
}

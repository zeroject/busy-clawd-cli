import { HEIGHT } from './pixels'
import type { Part } from './pixels'

/**
 * Turns his rectangles into terminal cells. A cell is twice as tall as it is wide, so it stands for 2 x 4 of his pixels,
 * split into four quadrant blocks of 1 x 2. A cell can only hold two colors.
 */
export const COLUMN = 2
export const ROW = 4
export const ROWS = HEIGHT / ROW

const CLEAR = 0x01000000
/** By which quadrants are inked: top left 1, top right 2, bottom left 4, bottom right 8. */
const QUADRANTS = ' ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█'

/** What most of these are. Where it is even, something wins over nothing. */
const most = (colors: readonly number[]): number => {
  const counts = new Map<number, number>()
  for (const color of colors) counts.set(color, (counts.get(color) ?? 0) + 1)
  const weight = ([color, n]: [number, number]): number => n * 2 + (color === CLEAR ? 0 : 1)

  return [...counts].sort((a, b) => weight(b) - weight(a))[0]?.[0] ?? CLEAR
}
const apart = (a: number, b: number): number =>
  a === CLEAR || b === CLEAR ? (a === b ? 0 : 1e9) : [16, 8, 0].reduce((sum, at) => sum + (((a >> at) & 255) - ((b >> at) & 255)) ** 2, 0)

/** One cell, from its four quadrants: the code point, the foreground and the background. */
export const cellOf = (quads: readonly number[]): [number, number, number] => {
  const first = most(quads)
  const rest = quads.filter(color => color !== first)
  if (rest.length === 0) return first === CLEAR ? [32, CLEAR, CLEAR] : [0x2588, first, CLEAR]
  const second = most(rest)
  // Nothing can only be the background: there is no inking with the terminal's own color.
  const [fg, bg] = first === CLEAR ? [second, first] : [first, second]
  const mask = quads.reduce((bits, color, i) => (apart(color, fg) <= apart(color, bg) ? bits | (1 << i) : bits), 0)

  return [QUADRANTS.charCodeAt(mask), fg, bg]
}

/** The cells of a picture `columns` wide, as `Raster` takes them. */
export const cellsOf = (parts: readonly Part[], columns: number): string => {
  // In halves of his pixels, which nothing is finer than.
  const across = columns * COLUMN * 2
  const down = HEIGHT * 2
  const dots = new Uint32Array(across * down).fill(CLEAR)
  for (const [x, y, w, h, color] of parts) {
    const ink = parseInt(color.slice(1), 16)
    const from = Math.max(0, Math.round(x * 2))
    const to = Math.min(across, Math.round((x + w) * 2))
    if (from >= to) continue
    for (let j = Math.max(0, Math.round(y * 2)); j < Math.min(down, Math.round((y + h) * 2)); j++) dots.fill(ink, j * across + from, j * across + to)
  }
  /** A quadrant is 2 x 4 of those halves. */
  const quad = (left: number, top: number): number => {
    const inside: number[] = []
    for (let j = top; j < top + ROW; j++) for (let i = left; i < left + 2; i++) inside.push(dots[j * across + i] ?? CLEAR)

    return most(inside)
  }
  const words = new Uint32Array(columns * ROWS * 3)
  for (let row = 0; row < ROWS; row++)
    for (let column = 0; column < columns; column++) {
      const [x, y] = [column * COLUMN * 2, row * ROW * 2]
      words.set(cellOf([quad(x, y), quad(x + 2, y), quad(x, y + ROW), quad(x + 2, y + ROW)]), (row * columns + column) * 3)
    }

  return new Uint8Array(words.buffer).toBase64()
}

import { read } from 'claude-code'
import type { EngineInterface, On } from 'claude-code'

import type { Doing, Everyone } from '../types'
import { begin, betweenOf, dropOf, FRAME_MS, FRAMES_PER_TICK, hear, idleOf, isMoving, move, tick, timeOf } from './motion'
import type { Live } from './motion'
import { deliver } from './post'
import { cellsOf, COLUMN, ROWS } from './raster'
import { frame, HELPER_WIDTH, MOST_HELPERS, WIDTH } from './scenes'
import { openWardrobe } from './window'

/**
 * Him in the terminal. The desktop app runs his drawing in `clawd.tsx`; here the same loop runs in the hooks module and
 * paints cells above the prompt.
 */

export const KEY = 'clawd'
const HIDDEN = 'hidden'

export const columnsFor = (room: number): number => (WIDTH + room * HELPER_WIDTH) / COLUMN
/** How many helpers fit to his left. */
export const roomIn = (columns: number): number => Math.max(0, Math.min(MOST_HELPERS, Math.floor((columns - columnsFor(0)) / (HELPER_WIDTH / COLUMN))))

let live: Live | undefined
/** Where he is mounted, how wide he has room to be, and the cells last painted there. */
let site: { requestId: string; room: number } | undefined
let painted = ''
let stop: { cancel: () => void } | undefined
let isHidden: boolean | undefined

const draw = (him: Live, room: number): string =>
  cellsOf(frame(him.scene, timeOf(him), him.computer, him.shown, { helpers: him.helpers, room }, dropOf(him), idleOf(him), him.lids.shut > 0, betweenOf(him)), columnsFor(room))

function animate($: EngineInterface): void {
  let frames = 0
  stop ??= $.clock.every(FRAME_MS, () => {
    if (live === undefined || site === undefined || isHidden === true) return
    const { requestId, room } = site
    frames = (frames + 1) % FRAMES_PER_TICK
    if (frames === 0) tick(live, true)
    deliver(live, room, false)
    move(live, room, false)
    // Between ticks there is only something new to draw while someone is on the move.
    if (frames !== 0 && !isMoving(live)) return
    const cells = draw(live, room)
    if (cells === painted) return
    painted = cells
    void $.ui.blit({ requestId, key: KEY, cells }).catch(() => undefined)
  })
}

/** Whether he has been sent out with `/clawd off`, in this session or another. */
export async function isSentOut($: EngineInterface): Promise<boolean> {
  isHidden ??= (await $.store.get(HIDDEN).catch(() => false)) === true

  return isHidden
}
/** Whether there is nobody drawn yet, and so how he arrives still matters. */
export const isNew = (): boolean => live === undefined
/** Nothing of him is mounted, so there is nothing to paint. */
export const leaveTerminal = (): void => {
  site = undefined
}
/** Paints him as he now is for a band drawn under this id, and keeps him moving there. */
export function paintFor($: EngineInterface, requestId: string, room: number, doing: Doing, everyone: Everyone, arrives?: number): { columns: number; cells: string } {
  if (live === undefined) live = begin(doing, everyone, arrives)
  else {
    live.wants = everyone
    hear(live, doing)
  }
  site = { requestId, room }
  painted = draw(live, room)
  animate($)

  return { columns: columnsFor(room), cells: painted }
}

export function standInTerminal(on: On): void {
  on('command.run', { command: 'clawd' }, async ($, e) => {
    const word = e.args.trim()
    if (word === 'off' || word === 'on') {
      isHidden = word === 'off'
      await $.store.set(HIDDEN, isHidden)
      await $.ui.invalidate('ui.render')

      return { text: isHidden ? 'Clawd has stepped out. /clawd on brings him back.' : 'Clawd is back.' }
    }
    await openWardrobe($)

    return { text: 'Opened Clawd’s wardrobe.' }
  })
}

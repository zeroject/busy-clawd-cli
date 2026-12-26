import { expect, mock, test } from 'claude-code/testing'

import { cellOf } from './raster'

const BAND = {
  plugin: 'busy-clawd',
  component: 'AbovePrompt',
  requestId: 'band',
  props: { bodyColumns: 100, maxRows: 30, hasSurvey: false, isWorking: false, isCollapsed: false, scroll: { offset: 0, bodyRows: 30 }, view: {} },
  surface: 'terminal',
} as const

test('a cell keeps two colors, and nothing is only ever the background', () => {
  const clear = 0x01000000
  expect(cellOf([clear, clear, clear, clear])).toEqual([32, clear, clear])
  expect(cellOf([clear, clear, 0xff0000, 0xff0000])).toEqual(['▄'.charCodeAt(0), 0xff0000, clear])
})

test('he stands above the prompt, with as many helpers beside him as fit, and nowhere too small', async ($, on) => {
  mock.clock(on)
  on('store.get', () => ({ value: { value: undefined, version: 0 } }))
  on('store.set', () => ({ value: { isSet: true } }))
  on('ui.render', () => ({ type: 'Box', props: {}, children: [] }))

  const rasterIn = async (bodyColumns: number, maxRows = 30): Promise<string> => {
    const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, bodyColumns, maxRows } })

    const tree = JSON.stringify(await ui.drawn())
    await ui.unmount()

    return tree
  }

  expect(await rasterIn(100)).toContain('"columns":86')
  expect(await rasterIn(200)).toContain('"columns":143')
  expect(await rasterIn(40)).not.toContain('Raster')
  expect(await rasterIn(100, 8)).not.toContain('Raster')
})

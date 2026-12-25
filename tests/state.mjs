import assert from 'node:assert/strict'

export async function testState(page) {
  const consoleErrors = []
  const onConsole = (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  }
  page.on('console', onConsole)

  const val = (id = 'value') => page.getByTestId(id).textContent()
  const click = (id) => page.locator(`#${id}`).click()
  const state = () => page.evaluate(() => window.__s)

  await page.evaluate(() => {
    const h = window.React.createElement
    window.__h = {
      h,
      out: (id, v) => h('output', { 'data-testid': id }, String(v)),
      btn: (id, onClick) => h('button', { id, onClick }, id),
      box: (...children) => h('div', null, ...children),
    }
  })

  try {
    // 1. Uncontrolled: lazy defaultValue, functional/mixed batching, round-trip bailout.
    await page.evaluate(() => {
      const { h, out, btn, box } = window.__h
      const s = (window.__s = { log: [], lazy: 0 })
      const inc = (x) => x + 1
      window.mount(
        h(function Case() {
          const [v, set] = window.ui.useControllableState({
            defaultValue: () => ((s.lazy += 1), 0),
            onChange: (n) => s.log.push(n),
          })
          return box(
            out('value', v),
            btn('double', () => (set(inc), set(inc))),
            btn('mixed', () => (set(10), set((x) => x + 5), set((x) => x * 2))),
            btn('roundtrip', () => (set(inc), set((x) => x - 1))),
            btn('inc', () => set(inc)),
          )
        }),
      )
    })

    assert.equal(await val(), '0')
    assert.equal((await state()).lazy, 1)
    await click('double')
    assert.equal(await val(), '2')
    await click('mixed')
    assert.equal(await val(), '30')
    await click('roundtrip')
    assert.equal(await val(), '30')
    await click('inc')
    assert.equal(await val(), '31')
    assert.deepEqual((await state()).log, [1, 2, 10, 15, 30, 31, 30, 31])

    // 2. Controlled accept & clamping (parent updates or clamps incoming values; defaultValue ignored).
    await page.evaluate(() => {
      const { h, out, btn, box } = window.__h
      const { useState } = window.React
      const s = (window.__s = { accept: [], clamp: [] })
      const inc = (x) => x + 1
      window.mount(
        h(function Case() {
          const [p1, setP1] = useState(0)
          const [v1, set1] = window.ui.useControllableState({
            value: p1,
            defaultValue: 99,
            onChange: (n) => (s.accept.push(n), setP1(n)),
          })
          const [p2, setP2] = useState(9)
          const [v2, set2] = window.ui.useControllableState({
            value: p2,
            defaultValue: 0,
            onChange: (n) => (s.clamp.push(n), setP2(Math.min(10, n))),
          })
          return box(
            out('v1', v1),
            out('v2', v2),
            btn('a-double', () => (set1(inc), set1(inc))),
            btn('a-inc', () => set1(inc)),
            btn('c-double', () => (set2(inc), set2(inc))),
            btn('c-inc', () => set2(inc)),
          )
        }),
      )
    })

    assert.equal(await val('v1'), '0')
    await click('a-double')
    assert.equal(await val('v1'), '2')
    await click('a-inc')
    assert.equal(await val('v1'), '3')
    await click('c-double')
    assert.equal(await val('v2'), '10')
    await click('c-inc')
    assert.equal(await val('v2'), '10')
    assert.deepEqual(await state(), { accept: [1, 2, 3], clamp: [10, 11, 11] })

    // 3. Controlled rejection: parent ignores updates without re-rendering; pending resets per turn.
    await page.evaluate(() => {
      const { h, out, btn, box } = window.__h
      const s = (window.__s = { log: [], renders: 0 })
      const inc = (x) => x + 1
      window.mount(
        h(function Case() {
          s.renders += 1
          const [v, set] = window.ui.useControllableState({
            value: 10,
            defaultValue: 0,
            onChange: (n) => s.log.push(n),
          })
          return box(
            out('value', v),
            btn('set10', () => set(10)),
            btn('set11', () => set(11)),
            btn('inc', () => set(inc)),
            btn('double', () => (set(inc), set(inc))),
          )
        }),
      )
    })

    await click('set10')
    assert.deepEqual((await state()).log, [])
    await click('inc')
    await click('inc')
    await click('set11')
    await click('double')
    await click('inc')
    assert.equal(await val(), '10')
    assert.deepEqual(await state(), { log: [11, 11, 11, 11, 12, 11], renders: 1 })

    // 4. React.StrictMode: double-render active, no duplicate onChange, correct batching.
    await page.evaluate(() => {
      const { h, out, btn, box } = window.__h
      const { StrictMode, useState } = window.React
      const s = (window.__s = { renders: 0, u: [], c: [] })
      const inc = (x) => x + 1
      window.mount(
        h(
          StrictMode,
          null,
          h(function Case() {
            s.renders += 1
            const [u, setU] = window.ui.useControllableState({ defaultValue: 0, onChange: (n) => s.u.push(n) })
            const [p, setP] = useState(0)
            const [c, setC] = window.ui.useControllableState({
              value: p,
              defaultValue: 0,
              onChange: (n) => (s.c.push(n), setP(n)),
            })
            return box(
              out('u', u),
              out('c', c),
              btn('u-double', () => (setU(inc), setU(inc))),
              btn('c-double', () => (setC(inc), setC(inc))),
            )
          }),
        ),
      )
    })

    assert((await state()).renders >= 2, 'Expected StrictMode to double-render in dev harness')
    await click('u-double')
    await click('c-double')
    assert.equal(await val('u'), '2')
    assert.equal(await val('c'), '2')
    assert.deepEqual((await state()).u, [1, 2])
    assert.deepEqual((await state()).c, [1, 2])

    // 5. Stable setter identity across re-renders & latest onChange closure.
    await page.evaluate(() => {
      const { h, out, btn, box } = window.__h
      const { useState } = window.React
      const setters = []
      const s = (window.__s = { log: [], stable: false, count: 0 })
      window.mount(
        h(function Case() {
          const [ver, setVer] = useState(1)
          const [v, set] = window.ui.useControllableState({
            defaultValue: 0,
            onChange: (n) => s.log.push(`v${ver}:${n}`),
          })
          setters.push(set)
          s.count = setters.length
          s.stable = setters.every((fn) => fn === setters[0])
          return box(
            out('value', v),
            out('ver', ver),
            btn('bump', () => setVer((n) => n + 1)),
            btn('call-first', () => setters[0]((x) => x + 1)),
          )
        }),
      )
    })

    await click('bump')
    await click('bump')
    assert.equal(await val('ver'), '3')
    await click('call-first')
    assert.equal(await val(), '1')
    const stableInfo = await state()
    assert.deepEqual(stableInfo.log, ['v3:1'])
    assert(stableInfo.count >= 4 && stableInfo.stable, 'Setter identity must stay stable across renders')

    // 6. Deduping: same value, identity updater, same-batch duplicates, NaN, controlled dup.
    await page.evaluate(() => {
      const { h, out, btn, box } = window.__h
      const s = (window.__s = { u: [], c: [], renders: 0 })
      window.mount(
        h(function Case() {
          s.renders += 1
          const [v, set] = window.ui.useControllableState({ defaultValue: 5, onChange: (n) => s.u.push(n) })
          const [, setC] = window.ui.useControllableState({ value: 5, defaultValue: 0, onChange: (n) => s.c.push(n) })
          return box(
            out('value', v),
            btn('same', () => set(5)),
            btn('id', () => set((x) => x)),
            btn('dup', () => (set(6), set(6))),
            btn('fn-val', () => (set((x) => x + 1), set(7))),
            btn('nan', () => set(Number.NaN)),
            btn('c-dup', () => (setC(6), setC(6))),
          )
        }),
      )
    })

    const initialRenders = (await state()).renders
    await click('same')
    await click('id')
    assert.deepEqual((await state()).u, [])
    assert.equal((await state()).renders, initialRenders)
    await click('dup')
    assert.equal(await val(), '6')
    await click('fn-val')
    assert.equal(await val(), '7')
    await click('nan')
    await click('nan')
    assert.equal(await val(), 'NaN')
    await click('c-dup')
    const dedupe = await page.evaluate(() => ({
      u: window.__s.u.map((v) => (Number.isNaN(v) ? 'NaN' : v)),
      c: window.__s.c,
    }))
    assert.deepEqual(dedupe, { u: [6, 7, 'NaN'], c: [6] })

    // 7. Falsy controlled values (0, false, '', null) & re-entrant setState inside onChange.
    await page.evaluate(() => {
      const { h, out, btn, box } = window.__h
      const s = (window.__s = { log: [] })
      window.mount(
        h(function Case() {
          const [z] = window.ui.useControllableState({ value: 0, defaultValue: 9 })
          const [b] = window.ui.useControllableState({ value: false, defaultValue: true })
          const [e] = window.ui.useControllableState({ value: '', defaultValue: 'fallback' })
          const [n] = window.ui.useControllableState({ value: null, defaultValue: 'fallback' })
          const [count, setCount] = window.ui.useControllableState({
            defaultValue: 0,
            onChange: (next) => {
              s.log.push(next)
              if (next === 1) setCount((prev) => prev + 10)
            },
          })
          return box(
            out('falsy', JSON.stringify([z, b, e, n])),
            out('value', count),
            btn('go', () => setCount((x) => x + 1)),
          )
        }),
      )
    })

    assert.equal(await val('falsy'), '[0,false,"",null]')
    await click('go')
    assert.equal(await val(), '11')
    assert.deepEqual((await state()).log, [1, 11])

    assert.deepEqual(consoleErrors, [], `Unexpected console.error: ${consoleErrors.join('; ')}`)
  } finally {
    page.off('console', onConsole)
  }
}

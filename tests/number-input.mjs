import assert from 'node:assert/strict'

/**
 * Focused Playwright regression suite for NumberInput.
 * Harness contract: fresh Playwright `page` with `window.React`, `window.mount(element)`
 * rendering into `#root`, and `window.ui` (`kit/dist/index.js` bundled), without an HTTP server.
 */
export async function testNumberInput(page) {
  let mountSeq = 0

  async function mountUncontrolled(props = {}) {
    const key = `num-u-${++mountSeq}`
    const label = props.label ?? '数量'
    await page.evaluate(
      ({ key, props, label }) => {
        const h = window.React.createElement
        const { NumberInput } = window.ui
        window.__niLog = { changes: [], commits: [], parentEscapes: 0 }
        window.mount(
          h(
            'div',
            {
              key,
              onKeyDown: (e) => {
                if (e.key === 'Escape') window.__niLog.parentEscapes += 1
              },
            },
            h(NumberInput, {
              label,
              defaultValue: 2,
              max: 10,
              ...props,
              onValueChange: (v) => window.__niLog.changes.push(v),
              onValueCommitted: (v) => window.__niLog.commits.push(v),
            }),
            h('button', { type: 'button', 'data-testid': 'outside' }, 'outside'),
          ),
        )
      },
      { key, props, label },
    )
    const input = page.getByRole('textbox', { name: label })
    await input.waitFor()
    return { input, outside: page.getByTestId('outside') }
  }

  async function mountControlled(mode, { label, initialValue = 2, ...props }) {
    const key = `num-c-${mode}-${++mountSeq}`
    await page.evaluate(
      ({ key, mode, label, initialValue, props }) => {
        const React = window.React
        const h = React.createElement
        const { NumberInput } = window.ui
        window.__niLog = { changes: [], commits: [], parentEscapes: 0 }
        window.__niSetVal = null

        function ControlledHarness() {
          const [val, setVal] = React.useState(initialValue)
          window.__niSetVal = setVal
          const activeValue = mode === 'reject' ? initialValue : val
          return h(
            'div',
            null,
            h(NumberInput, {
              label,
              value: activeValue,
              max: 10,
              ...props,
              onValueChange: (v) => {
                window.__niLog.changes.push(v)
                if (mode === 'live') setVal(v)
              },
              onValueCommitted: (v) => {
                window.__niLog.commits.push(v)
                if (mode === 'commit') setVal(v)
              },
            }),
            h('span', { 'data-testid': 'ctrl-val' }, String(activeValue)),
            h('button', { type: 'button', 'data-testid': 'outside' }, 'outside'),
          )
        }
        window.mount(h(ControlledHarness, { key }))
      },
      { key, mode, label, initialValue, props },
    )
    const input = page.getByRole('textbox', { name: label })
    await input.waitFor()
    return {
      input,
      badge: page.getByTestId('ctrl-val'),
      outside: page.getByTestId('outside'),
    }
  }

  const readLog = () =>
    page.evaluate(() => ({
      changes: [...window.__niLog.changes],
      commits: [...window.__niLog.commits],
      parentEscapes: window.__niLog.parentEscapes,
    }))

  async function waitForCommitted(input, { value, invalid = null }) {
    const handle = await input.elementHandle()
    assert(handle, 'Expected NumberInput element handle')
    try {
      await page.waitForFunction(
        ([el, expectedValue, expectedInvalid]) =>
          el.value === expectedValue &&
          el.getAttribute('aria-invalid') === expectedInvalid &&
          el.getAttribute('data-invalid') === expectedInvalid,
        [handle, value, invalid],
      )
    } finally {
      await handle.dispose()
    }
  }

  async function expectState(input, expected) {
    if (expected.value !== undefined) assert.equal(await input.inputValue(), expected.value)
    if (expected.focused !== undefined) {
      assert.equal(await input.evaluate((el) => document.activeElement === el), expected.focused)
    }
    if (expected.invalid !== undefined) {
      const attr = expected.invalid ? 'true' : null
      assert.equal(await input.getAttribute('aria-invalid'), attr)
      assert.equal(await input.getAttribute('data-invalid'), attr)
    }
    if (
      expected.changes !== undefined ||
      expected.commits !== undefined ||
      expected.parentEscapes !== undefined
    ) {
      const log = await readLog()
      if (expected.changes !== undefined) assert.deepEqual(log.changes, expected.changes)
      if (expected.commits !== undefined) assert.deepEqual(log.commits, expected.commits)
      if (expected.parentEscapes !== undefined) {
        assert.equal(log.parentEscapes, expected.parentEscapes)
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 1. Core review matrix: defaultValue=2, max=10
  // ---------------------------------------------------------------------------
  {
    // 1a. fill 5 + Enter -> change(5) once, commit(5) once, blurred
    const { input } = await mountUncontrolled()
    assert.equal(await input.inputValue(), '2')
    await input.fill('5')
    await expectState(input, { changes: [5], commits: [] })
    await input.press('Enter')
    await expectState(input, { value: '5', focused: false, invalid: false, changes: [5], commits: [5] })
  }
  {
    // 1b. fill 5 + Escape -> restores 2, zero commits, live preview reverted, stops propagation
    const { input } = await mountUncontrolled()
    await input.fill('5')
    await expectState(input, { changes: [5] })
    await input.press('Escape')
    await expectState(input, {
      value: '2',
      focused: false,
      invalid: false,
      changes: [5, 2],
      commits: [],
      parentEscapes: 0,
    })
  }
  {
    // 1c. fill 22 + Enter -> clamps to 10 once (single change, single commit)
    const { input } = await mountUncontrolled()
    await input.fill('22')
    await expectState(input, { changes: [] })
    await input.press('Enter')
    await expectState(input, { value: '10', focused: false, invalid: false, changes: [10], commits: [10] })
  }
  {
    // 1d. fill 22 + Escape -> restores 2, zero changes, zero commits
    const { input } = await mountUncontrolled()
    await input.fill('22')
    await input.press('Escape')
    await expectState(input, {
      value: '2',
      focused: false,
      changes: [],
      commits: [],
      parentEscapes: 0,
    })
  }
  {
    // 1e. Unchanged value -> zero commits across Enter, blur, round-trip, formatting, clamped-to-same
    const { input, outside } = await mountUncontrolled()
    await input.focus()
    await input.press('Enter')
    await input.focus()
    await outside.click()
    await input.fill('5')
    await input.fill('2')
    await input.press('Enter')
    await input.fill('02')
    await input.press('Enter')
    await expectState(input, { value: '2', changes: [5, 2], commits: [] })
  }
  {
    const { input } = await mountUncontrolled({ defaultValue: 10 })
    await input.fill('22')
    await input.press('Enter')
    await expectState(input, { value: '10', changes: [], commits: [] })
  }
  {
    // Commit once, then re-focus and press Enter unchanged -> still only one commit
    const { input } = await mountUncontrolled()
    await input.fill('5')
    await input.press('Enter')
    await input.focus()
    await input.press('Enter')
    await expectState(input, { changes: [5], commits: [5] })
  }

  // ---------------------------------------------------------------------------
  // 2. Blur commit semantics (valid + out-of-range clamp)
  // ---------------------------------------------------------------------------
  {
    const { input, outside } = await mountUncontrolled()
    await input.fill('7')
    await outside.click()
    await expectState(input, { value: '7', changes: [7], commits: [7] })

    await input.fill('22')
    await outside.click()
    await expectState(input, { value: '10', changes: [7, 10], commits: [7, 10] })
  }

  // ---------------------------------------------------------------------------
  // 3. Invalid drafts retained + Escape recovery + integer validation
  // ---------------------------------------------------------------------------
  {
    const { input, outside } = await mountUncontrolled()
    await input.fill('abc')
    await input.press('Enter')
    await expectState(input, { value: 'abc', focused: true, invalid: true, commits: [] })

    await outside.click()
    await expectState(input, { value: 'abc', invalid: true, commits: [] })

    await input.focus()
    await input.press('Escape')
    await expectState(input, { value: '2', invalid: false, commits: [] })
  }
  {
    // Live preview (5) followed by invalid draft ('abc') + blur + re-focus Escape restores 2
    const { input, outside } = await mountUncontrolled()
    await input.fill('5')
    await input.fill('abc')
    await outside.click()
    await expectState(input, { value: 'abc', invalid: true, commits: [] })

    await input.focus()
    await input.press('Escape')
    await expectState(input, { value: '2', invalid: false, changes: [5, 2], commits: [] })
  }
  {
    // Integer mode rejects decimal drafts and retains them
    const { input, outside } = await mountUncontrolled({ integer: true })
    await input.fill('3.5')
    await input.press('Enter')
    await expectState(input, { value: '3.5', focused: true, invalid: true })
    await outside.click()
    await expectState(input, { value: '3.5', invalid: true, changes: [], commits: [] })
  }

  // ---------------------------------------------------------------------------
  // 4. Strict validation option for inline use (validationMode="strict")
  // ---------------------------------------------------------------------------
  {
    const { input, outside } = await mountUncontrolled({ min: 0, validationMode: 'strict' })
    await input.fill('22')
    await input.press('Enter')
    await expectState(input, { value: '22', focused: true, invalid: true, changes: [], commits: [] })

    await outside.click()
    await expectState(input, { value: '22', invalid: true, commits: [] })

    await input.fill('-3')
    await outside.click()
    await expectState(input, { value: '-3', invalid: true, commits: [] })

    await input.focus()
    await input.press('Escape')
    await expectState(input, { value: '2', invalid: false, commits: [] })

    await input.fill('8')
    await input.press('Enter')
    await expectState(input, { value: '8', focused: false, invalid: false, changes: [8], commits: [8] })
  }

  // ---------------------------------------------------------------------------
  // 5. Empty handling (allowEmpty false vs true)
  // ---------------------------------------------------------------------------
  {
    const { input, outside } = await mountUncontrolled({ allowEmpty: false })
    await input.fill('')
    await input.press('Enter')
    await expectState(input, { value: '', focused: true, invalid: true })
    await outside.click()
    await expectState(input, { value: '', invalid: true, changes: [], commits: [] })

    await input.focus()
    await input.press('Escape')
    await expectState(input, { value: '2', invalid: false })
  }
  {
    const { input } = await mountUncontrolled({ allowEmpty: true })
    await input.fill('')
    await expectState(input, { changes: [null], commits: [] })
    await input.press('Enter')
    await expectState(input, { value: '', invalid: false, changes: [null], commits: [null] })
  }
  {
    const { input } = await mountUncontrolled({ allowEmpty: true })
    await input.fill('')
    await input.press('Escape')
    await expectState(input, { value: '2', changes: [null, 2], commits: [] })
  }

  // ---------------------------------------------------------------------------
  // 6. Stepper buttons & ArrowUp / ArrowDown / Shift stepping
  // ---------------------------------------------------------------------------
  {
    const { input, outside } = await mountUncontrolled({ min: 0, step: 1 })
    const inc = page.getByRole('button', { name: '增加数量' })
    const dec = page.getByRole('button', { name: '减少数量' })

    await inc.click()
    assert.equal(await input.inputValue(), '3')
    await dec.click()
    await expectState(input, { value: '2', changes: [3, 2], commits: [3, 2] })

    await input.focus()
    await input.press('Shift+ArrowUp')
    assert.equal(await inc.isDisabled(), true)
    await expectState(input, { value: '10', commits: [3, 2, 10] })

    // Stepping at max produces zero additional events; blur does not double-commit
    await input.press('ArrowUp')
    await outside.click()
    await expectState(input, { changes: [3, 2, 10], commits: [3, 2, 10] })

    await input.focus()
    await input.press('Shift+ArrowDown')
    assert.equal(await dec.isDisabled(), true)
    await input.press('ArrowDown')
    await expectState(input, { value: '0', commits: [3, 2, 10, 0] })

    // Typing a draft then clicking stepper commits stepped value once, no extra commit on blur
    await input.fill('5')
    await inc.click()
    assert.equal(await input.inputValue(), '6')
    await outside.click()
    await expectState(input, { commits: [3, 2, 10, 0, 6] })
  }

  // ---------------------------------------------------------------------------
  // 7. Controlled mode: live acceptance, commit-only + async rollback, rejection
  // ---------------------------------------------------------------------------
  {
    // 7a. Controlled live-preview acceptance
    const { input, badge } = await mountControlled('live', { label: '受控预览' })
    await input.fill('5')
    assert.equal(await badge.textContent(), '5')
    await input.press('Enter')
    assert.equal(await badge.textContent(), '5')
    await expectState(input, { value: '5', changes: [5], commits: [5] })

    // Subsequent edit + Escape reverts parent live preview back to committed baseline 5
    await input.fill('8')
    assert.equal(await badge.textContent(), '8')
    await input.press('Escape')
    assert.equal(await badge.textContent(), '5')
    await expectState(input, { value: '5', changes: [5, 8, 5], commits: [5] })
  }
  {
    // 7b. Controlled commit-only acceptance + async rollback / external update clearing invalid draft
    const { input, outside } = await mountControlled('commit', { label: '受控提交' })
    await input.fill('5')
    assert.equal(await input.inputValue(), '5')
    await input.press('Enter')
    await expectState(input, { value: '5', changes: [5], commits: [5] })

    // Simulate async save failure rolling parent value back to 2 (wait for React commit)
    await page.evaluate(() => window.__niSetVal(2))
    await waitForCommitted(input, { value: '2', invalid: null })

    // Re-trying 5 after rollback commits again
    await input.fill('5')
    await input.press('Enter')
    await expectState(input, { value: '5', commits: [5, 5] })

    // Retained invalid draft is cleared when parent externally updates value
    await input.fill('abc')
    await outside.click()
    await expectState(input, { value: 'abc', invalid: true })
    await page.evaluate(() => window.__niSetVal(8))
    await waitForCommitted(input, { value: '8', invalid: null })
  }
  {
    // 7c. Controlled parent rejection across Enter, blur, and stepper
    const { input, outside } = await mountControlled('reject', { label: '受控拒绝' })
    const inc = page.getByRole('button', { name: '增加受控拒绝' })

    await input.fill('5')
    await input.press('Enter')
    assert.equal(await input.inputValue(), '2')
    // Retry same value 5 still fires commit because baseline reverted to 2
    await input.fill('5')
    await input.press('Enter')
    assert.equal(await input.inputValue(), '2')

    await input.fill('22')
    await outside.click()
    assert.equal(await input.inputValue(), '2')

    await inc.click()
    assert.equal(await input.inputValue(), '2')
    await inc.click()
    await expectState(input, {
      value: '2',
      changes: [5, 5, 10, 3, 3],
      commits: [5, 5, 10, 3, 3],
    })
  }

  // ---------------------------------------------------------------------------
  // 8. IME composition handling
  // ---------------------------------------------------------------------------
  {
    const { input } = await mountUncontrolled()
    await input.focus()

    await input.evaluate((el) => {
      el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '5')
      el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }))
      for (const key of ['Enter', 'Escape', 'ArrowUp']) {
        el.dispatchEvent(
          new KeyboardEvent('keydown', { key, isComposing: true, bubbles: true, cancelable: true }),
        )
      }
    })
    await expectState(input, { value: '5', focused: true, changes: [], commits: [] })

    // Composition end flushes live preview once
    await input.evaluate((el) => {
      el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '5' }))
    })
    await expectState(input, { changes: [5], commits: [] })

    // Legacy keyCode 229 Enter is also ignored even without compositionstart
    await input.evaluate((el) => {
      const evt = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
      Object.defineProperty(evt, 'keyCode', { value: 229 })
      el.dispatchEvent(evt)
    })
    await expectState(input, { focused: true, commits: [] })

    // Normal Enter after composition commits once and blurs
    await input.press('Enter')
    await expectState(input, { value: '5', focused: false, changes: [5], commits: [5] })
  }

  // ---------------------------------------------------------------------------
  // 9. Overlay coordination: NumberInput inside Popover (native popover="auto") & Dialog
  // ---------------------------------------------------------------------------
  async function mountInPopover(props = {}) {
    const key = `num-pop-${++mountSeq}`
    const label = props.label ?? 'n'
    await page.evaluate(
      ({ key, props, label }) => {
        const h = window.React.createElement
        const { Popover, NumberInput } = window.ui
        window.__niLog = { changes: [], commits: [], parentEscapes: 0 }
        window.mount(
          h(
            Popover,
            { key, label: 'open', defaultOpen: true },
            h(NumberInput, {
              label,
              defaultValue: 2,
              max: 10,
              ...props,
              onValueChange: (v) => window.__niLog.changes.push(v),
              onValueCommitted: (v) => window.__niLog.commits.push(v),
            }),
          ),
        )
      },
      { key, props, label },
    )
    const trigger = page.getByRole('button', { name: 'open' })
    const dialog = page.getByRole('dialog', { name: 'open' })
    const popEl = page.locator('[popover][aria-label="open"]')
    const input = page.getByRole('textbox', { name: label })
    await dialog.waitFor()
    await input.waitFor()
    return { trigger, dialog, popEl, input }
  }

  async function isPopoverOpen(popEl) {
    return popEl.evaluate((el) => el.matches(':popover-open'))
  }

  {
    // 9a. Minimal regression: Popover + NumberInput fill 5 + Escape -> restores 2, zero commits,
    // keeps native auto popover open; second Escape closes popover and returns focus to trigger
    const { trigger, dialog, popEl, input } = await mountInPopover()
    assert.equal(await isPopoverOpen(popEl), true)
    assert.equal(await input.inputValue(), '2')

    await input.fill('5')
    await expectState(input, { changes: [5], commits: [] })

    await page.keyboard.press('Escape')
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)))
    assert.equal(await isPopoverOpen(popEl), true, 'First Escape must keep Popover open')
    await expectState(input, {
      value: '2',
      focused: false,
      invalid: false,
      changes: [5, 2],
      commits: [],
    })

    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(await isPopoverOpen(popEl), false, 'Second Escape must close Popover')
    assert.equal(await trigger.evaluate((el) => document.activeElement === el), true)
    const log = await readLog()
    assert.deepEqual(log.changes, [5, 2])
    assert.deepEqual(log.commits, [])
  }
  {
    // 9b. Out-of-range draft (22) inside Popover: Escape restores 2 without clamping/committing
    const { trigger, dialog, popEl, input } = await mountInPopover()
    await input.fill('22')
    await expectState(input, { changes: [], commits: [] })

    await input.press('Escape')
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)))
    assert.equal(await isPopoverOpen(popEl), true, 'First Escape on out-of-range draft must keep Popover open')
    await expectState(input, {
      value: '2',
      focused: false,
      invalid: false,
      changes: [],
      commits: [],
    })

    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(await isPopoverOpen(popEl), false)
    assert.equal(await trigger.evaluate((el) => document.activeElement === el), true)
    const log = await readLog()
    assert.deepEqual(log.changes, [])
    assert.deepEqual(log.commits, [])
  }
  {
    // 9c. Strict invalid draft (22 + Enter) inside Popover: Escape restores 2, keeps Popover open
    const { dialog, popEl, input } = await mountInPopover({ validationMode: 'strict' })
    await input.fill('22')
    await input.press('Enter')
    await expectState(input, { value: '22', focused: true, invalid: true, changes: [], commits: [] })
    assert.equal(await isPopoverOpen(popEl), true)

    await input.press('Escape')
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)))
    assert.equal(await isPopoverOpen(popEl), true)
    await expectState(input, { value: '2', focused: false, invalid: false, changes: [], commits: [] })

    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(await isPopoverOpen(popEl), false)
  }
  {
    // 9d. Clean (non-drafting) and readOnly NumberInput inside Popover close on first Escape
    const { trigger, dialog, popEl, input } = await mountInPopover()
    await input.focus()
    assert.equal(await input.evaluate((el) => document.activeElement === el), true)
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(await isPopoverOpen(popEl), false)
    assert.equal(await trigger.evaluate((el) => document.activeElement === el), true)
    const cleanLog = await readLog()
    assert.deepEqual(cleanLog.changes, [])
    assert.deepEqual(cleanLog.commits, [])

    const ro = await mountInPopover({ readOnly: true })
    await ro.input.focus()
    await page.keyboard.press('Escape')
    await ro.dialog.waitFor({ state: 'hidden' })
    assert.equal(await isPopoverOpen(ro.popEl), false)
  }
  {
    // 9e. IME composition Escape inside Popover neither cancels draft nor closes Popover
    const { dialog, popEl, input } = await mountInPopover()
    await input.focus()
    await input.evaluate((el) => {
      el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '5')
      el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }))
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }),
      )
    })
    assert.equal(await isPopoverOpen(popEl), true)
    await expectState(input, { value: '5', focused: true, changes: [], commits: [] })

    await input.evaluate((el) => {
      el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '5' }))
    })
    await expectState(input, { changes: [5], commits: [] })

    await input.press('Escape')
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)))
    assert.equal(await isPopoverOpen(popEl), true)
    await expectState(input, { value: '2', focused: false, changes: [5, 2], commits: [] })

    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(await isPopoverOpen(popEl), false)
  }
  {
    // 9f. Nested ConfirmDialog -> Popover -> NumberInput preserves 3-layer Escape order
    const key = `num-dlg-pop-${++mountSeq}`
    await page.evaluate(
      ({ key }) => {
        const React = window.React
        const h = React.createElement
        const { ConfirmDialog, Popover, NumberInput } = window.ui
        window.__niLog = { changes: [], commits: [], parentEscapes: 0 }

        function NestedHarness() {
          const [open, setOpen] = React.useState(true)
          return h(
            ConfirmDialog,
            {
              open,
              title: '嵌套设置',
              onConfirm: () => {},
              onClose: () => setOpen(false),
            },
            h(
              Popover,
              { label: '参数弹层', defaultOpen: true },
              h(NumberInput, {
                label: 'n',
                defaultValue: 2,
                max: 10,
                onValueChange: (v) => window.__niLog.changes.push(v),
                onValueCommitted: (v) => window.__niLog.commits.push(v),
              }),
            ),
          )
        }
        window.mount(h(NestedHarness, { key }))
      },
      { key },
    )
    const modal = page.getByRole('dialog', { name: '嵌套设置' })
    const popover = page.getByRole('dialog', { name: '参数弹层' })
    const popEl = page.locator('[popover][aria-label="参数弹层"]')
    const input = page.getByRole('textbox', { name: 'n' })
    await modal.waitFor()
    await popover.waitFor()
    await input.waitFor()

    await input.fill('5')
    await input.press('Escape')
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)))
    assert.equal(await isPopoverOpen(popEl), true, 'First Escape must keep nested Popover open')
    assert.equal(await modal.isVisible(), true, 'First Escape must keep outer Dialog open')
    await expectState(input, { value: '2', focused: false, changes: [5, 2], commits: [] })

    await page.keyboard.press('Escape')
    await popover.waitFor({ state: 'hidden' })
    assert.equal(await isPopoverOpen(popEl), false)
    assert.equal(await modal.isVisible(), true, 'Second Escape must close Popover but keep Dialog open')

    await page.keyboard.press('Escape')
    await modal.waitFor({ state: 'hidden' })
    const log = await readLog()
    assert.deepEqual(log.commits, [])
  }
}

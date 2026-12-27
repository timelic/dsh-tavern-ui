import assert from 'node:assert/strict'

const ctrl = (page) => page.evaluate(() => window.__ctrl)
const isFocused = (loc) => loc.evaluate((el) => document.activeElement === el)

async function pickOption(page, triggerName, itemName, nextTriggerName) {
  await page.getByRole('button', { name: triggerName }).click()
  await page.getByRole('menuitemradio', { name: itemName }).click()
  if (nextTriggerName) await page.getByRole('button', { name: nextTriggerName }).waitFor()
}

async function testToggleCompat(page, name, role) {
  await page.evaluate(
    ({ name }) => {
      const { createElement: h, useState } = window.React
      const Comp = window.ui[name]
      const log = (window.__ctrl = { uncontrolled: [], legacy: [], preferred: [], ignoredLegacy: [], disabled: [] })
      window.mount(
        h(function Case() {
          const [leg, setLeg] = useState(false)
          const [both, setBoth] = useState(false)
          return h(
            'div',
            null,
            h(Comp, { label: `${name}-u`, defaultChecked: true, onCheckedChange: (n) => log.uncontrolled.push(n) }),
            h(Comp, { label: `${name}-l`, checked: leg, onChange: (n) => (log.legacy.push(n), setLeg(n)) }),
            h(Comp, {
              label: `${name}-b`,
              checked: both,
              onCheckedChange: (n) => (log.preferred.push(n), setBoth(n)),
              onChange: (n) => log.ignoredLegacy.push(n),
            }),
            h(Comp, { label: `${name}-d`, checked: false, disabled: true, onCheckedChange: (n) => log.disabled.push(n) }),
          )
        }, { key: `${name}-compat` }),
      )
    },
    { name },
  )

  const checked = async (loc) => (role === 'switch' ? (await loc.getAttribute('aria-checked')) === 'true' : loc.isChecked())
  const unc = page.getByRole(role, { name: `${name}-u` })
  assert.equal(await checked(unc), true)
  await unc.click()
  assert.equal(await checked(unc), false)
  await unc.click()
  assert.equal(await checked(unc), true)

  const leg = page.getByRole(role, { name: `${name}-l` })
  await leg.click()
  assert.equal(await checked(leg), true)

  const both = page.getByRole(role, { name: `${name}-b` })
  await both.click()
  assert.equal(await checked(both), true)

  assert.equal(await page.getByRole(role, { name: `${name}-d` }).isDisabled(), true)
  assert.deepEqual(await ctrl(page), {
    uncontrolled: [false, true],
    legacy: [true],
    preferred: [true],
    ignoredLegacy: [],
    disabled: [],
  })
}

export async function testControls(page) {
  // 1. Select: controlled onValueChange/onOpenChange (no dup on same value), legacy fallback, no double dispatch.
  await page.evaluate(() => {
    const { createElement: h, useState } = window.React
    const { Select } = window.ui
    const log = (window.__ctrl = { values: [], opens: [], legacy: [], preferred: [], ignoredLegacy: [] })
    window.mount(
      h(function Case() {
        const [v1, setV1] = useState('auto')
        const [open, setOpen] = useState(false)
        const [v2, setV2] = useState('a')
        const [v3, setV3] = useState('x')
        return h(
          'div',
          null,
          h(Select, {
            label: '推理强度',
            value: v1,
            open,
            onOpenChange: (n) => (log.opens.push(n), setOpen(n)),
            onValueChange: (n) => (log.values.push(n), setV1(n)),
            options: [{ value: 'auto', label: '模型默认' }, { value: 'high', label: '高' }, { value: 'low', label: '低' }],
          }),
          h(Select, {
            label: '旧回调选择',
            value: v2,
            onChange: (n) => (log.legacy.push(n), setV2(n)),
            options: [{ id: 'a', label: '选项 A' }, { id: 'b', label: '选项 B' }],
          }),
          h(Select, {
            label: '去重选择',
            value: v3,
            onValueChange: (n) => (log.preferred.push(n), setV3(n)),
            onChange: (n) => log.ignoredLegacy.push(n),
            options: [{ value: 'x', label: '甲' }, { value: 'y', label: '乙' }],
          }),
        )
      }, { key: 'select-core' }),
    )
  })

  await pickOption(page, '推理强度 · 模型默认', '模型默认')
  assert.deepEqual((await ctrl(page)).values, [])
  await pickOption(page, '推理强度 · 模型默认', '高', '推理强度 · 高')
  await pickOption(page, '旧回调选择 · 选项 A', '选项 B', '旧回调选择 · 选项 B')
  await pickOption(page, '去重选择 · 甲', '乙', '去重选择 · 乙')
  assert.deepEqual(await ctrl(page), {
    values: ['high'],
    opens: [true, false, true, false],
    legacy: ['b'],
    preferred: ['y'],
    ignoredLegacy: [],
  })

  // 2. Select: uncontrolled defaultValue + ArrowDown + FormData + form reset.
  await page.evaluate(() => {
    const { createElement: h } = window.React
    const log = (window.__ctrl = { values: [] })
    window.mount(
      h(
        'form',
        { key: 'select-form', id: 'select-form' },
        h(window.ui.Select, {
          name: 'count',
          label: '候选项数量',
          defaultValue: '4',
          options: ['2', '4', '6'],
          onValueChange: (n) => log.values.push(n),
        }),
        h('button', { type: 'reset' }, '重置'),
      ),
    )
  })

  const formCount = () => page.locator('#select-form').evaluate((f) => new FormData(f).get('count'))
  await page.getByRole('button', { name: '候选项数量 · 4' }).press('ArrowDown')
  await page.getByRole('menuitemradio', { name: '6' }).click()
  await page.getByRole('button', { name: '候选项数量 · 6' }).waitFor()
  assert.equal(await formCount(), '6')
  await page.getByRole('button', { name: '重置' }).click()
  await page.getByRole('button', { name: '候选项数量 · 4' }).waitFor()
  assert.equal(await formCount(), '4')
  assert.deepEqual((await ctrl(page)).values, ['6', '4'])

  // 3. Switch & Checkbox: controlled + upstream props + compat matrix.
  await page.evaluate(() => {
    const { createElement: h, useState } = window.React
    const { Switch, Checkbox } = window.ui
    const log = (window.__ctrl = { sw: [], cb: [] })
    window.mount(
      h(function Case() {
        const [sw, setSw] = useState(false)
        const [cb, setCb] = useState(false)
        const [ind, setInd] = useState(true)
        return h(
          'div',
          null,
          h(Switch, {
            label: '联网搜索',
            checked: sw,
            describedBy: 'sw-desc',
            title: '切换联网搜索',
            className: 'custom-switch',
            autoFocus: true,
            onCheckedChange: (n) => (log.sw.push(n), setSw(n)),
          }),
          h('span', { id: 'sw-desc' }, '仅影响当前对话'),
          h(Checkbox, {
            label: '全选条目',
            checked: cb,
            indeterminate: ind,
            title: '部分选中',
            className: 'custom-checkbox',
            onCheckedChange: (n) => (log.cb.push(n), setCb(n), setInd(false)),
          }),
        )
      }, { key: 'toggles-controlled' }),
    )
  })

  const sw = page.getByRole('switch', { name: '联网搜索' })
  assert.equal(await sw.getAttribute('aria-checked'), 'false')
  assert.equal(await sw.getAttribute('aria-describedby'), 'sw-desc')
  assert.equal(await sw.getAttribute('title'), '切换联网搜索')
  assert.equal(await sw.evaluate((el) => el.classList.contains('custom-switch')), true)
  assert.equal(await isFocused(sw), true)
  await sw.click()
  assert.equal(await sw.getAttribute('aria-checked'), 'true')
  await sw.click()
  assert.equal(await sw.getAttribute('aria-checked'), 'false')

  const cb = page.getByRole('checkbox', { name: '全选条目' })
  assert.equal(await cb.evaluate((el) => el.indeterminate), true)
  assert.equal(await cb.evaluate((el) => el.closest('label')?.getAttribute('title')), '部分选中')
  assert.equal(await cb.evaluate((el) => el.closest('label')?.classList.contains('custom-checkbox')), true)
  await cb.click()
  assert.equal(await cb.isChecked(), true)
  assert.equal(await cb.evaluate((el) => el.indeterminate), false)
  assert.deepEqual(await ctrl(page), { sw: [true, false], cb: [true] })

  await page.evaluate(() => window.mount(window.React.createElement(window.ui.Checkbox, { label: '焦点', modalAutofocus: true })))
  assert.equal(await isFocused(page.getByRole('checkbox', { name: '焦点' })), true)
  await testToggleCompat(page, 'Switch', 'switch')
  await testToggleCompat(page, 'Checkbox', 'checkbox')

  // 4. Input (Field + ref + icon + ChangeEvent), SearchInput (default/custom clear + focus), Textarea (showCount + error + ref).
  await page.evaluate(() => {
    const { createElement: h, useRef, useState } = window.React
    const { Field, Input, SearchInput, Textarea } = window.ui
    const log = (window.__ctrl = {
      input: { events: [], refTag: null, sameTarget: false },
      search: { nativeEvents: [], customClears: 0, customChangeValues: [] },
      textarea: { events: [], sameTarget: false },
    })
    window.mount(
      h(function Case() {
        const [val, setVal] = useState('')
        const [q1, setQ1] = useState('')
        const [q2, setQ2] = useState('初始')
        const [text, setText] = useState('')
        const inputRef = useRef(null)
        const taRef = useRef(null)
        return h(
          'div',
          null,
          h(
            Field,
            { label: '玩家称呼', description: '用于开场白', error: val.trim() ? undefined : '称呼不能为空', required: true },
            h(Input, {
              ref: inputRef,
              icon: h('span', { 'data-testid': 'lead-icon' }, '#'),
              value: val,
              placeholder: '输入称呼',
              onChange: (e) => {
                log.input.events.push({ type: e.type, isInput: e.target instanceof HTMLInputElement, value: e.target.value })
                log.input.refTag = inputRef.current?.tagName ?? null
                log.input.sameTarget = inputRef.current === e.target
                setVal(e.target.value)
              },
            }),
          ),
          h(SearchInput, {
            label: '默认清空搜索',
            clearLabel: '清除默认搜索',
            value: q1,
            onChange: (e) => {
              log.search.nativeEvents.push({ type: e.type, isInput: e.target instanceof HTMLInputElement, value: e.target.value })
              setQ1(e.target.value)
            },
          }),
          h(SearchInput, {
            label: '自定义清空搜索',
            clearLabel: '清除自定义搜索',
            value: q2,
            onChange: (e) => (log.search.customChangeValues.push(e.target.value), setQ2(e.target.value)),
            onClear: () => ((log.search.customClears += 1), setQ2('')),
          }),
          h(Textarea, {
            ref: taRef,
            'aria-label': '世界书正文',
            showCount: true,
            maxLength: 20,
            error: true,
            value: text,
            onChange: (e) => {
              log.textarea.events.push({ type: e.type, isTextarea: e.target instanceof HTMLTextAreaElement, value: e.target.value })
              log.textarea.sameTarget = taRef.current === e.target
              setText(e.target.value)
            },
          }),
        )
      }, { key: 'text-controls' }),
    )
  })

  const textInput = page.getByRole('textbox', { name: '玩家称呼' })
  assert.equal(await textInput.getAttribute('aria-invalid'), 'true')
  assert.equal(await textInput.getAttribute('aria-required'), 'true')
  assert.equal(await page.getByTestId('lead-icon').textContent(), '#')
  assert((await textInput.getAttribute('aria-describedby'))?.length > 0)
  await textInput.fill('阿舟')
  assert.equal(await textInput.inputValue(), '阿舟')
  assert.equal(await textInput.getAttribute('aria-invalid'), null)

  const search1 = page.getByRole('searchbox', { name: '默认清空搜索' })
  await search1.fill('灯塔')
  await page.getByRole('button', { name: '清除默认搜索' }).click()
  assert.equal(await search1.inputValue(), '')
  assert.equal(await isFocused(search1), true)

  const search2 = page.getByRole('searchbox', { name: '自定义清空搜索' })
  await page.getByRole('button', { name: '清除自定义搜索' }).click()
  assert.equal(await search2.inputValue(), '')
  assert.equal(await isFocused(search2), true)

  const textarea = page.getByRole('textbox', { name: '世界书正文' })
  assert.equal(await textarea.getAttribute('aria-invalid'), 'true')
  assert.equal(await textarea.getAttribute('data-invalid'), 'true')
  await textarea.fill('测试正文')
  await page.getByText('4 / 20', { exact: true }).waitFor()

  const textLog = await ctrl(page)
  assert.equal(textLog.input.refTag, 'INPUT')
  assert.equal(textLog.input.sameTarget, true)
  assert.deepEqual(textLog.input.events.at(-1), { type: 'change', isInput: true, value: '阿舟' })
  assert.deepEqual(textLog.search, {
    nativeEvents: [
      { type: 'change', isInput: true, value: '灯塔' },
      { type: 'change', isInput: true, value: '' },
    ],
    customClears: 1,
    customChangeValues: [],
  })
  assert.equal(textLog.textarea.sameTarget, true)
  assert.deepEqual(textLog.textarea.events, [{ type: 'change', isTextarea: true, value: '测试正文' }])

  // 5. Button & IconButton: ref forwarding, default/submit type, loading (disabled + aria-busy), danger/block.
  await page.evaluate(() => {
    const { createElement: h, useEffect, useRef } = window.React
    const { Button, IconButton } = window.ui
    const log = (window.__ctrl = { clicks: [], refTag: null })
    window.mount(
      h(function Case() {
        const btnRef = useRef(null)
        useEffect(() => { log.refTag = btnRef.current?.tagName ?? null }, [])
        return h(
          'div',
          null,
          h(Button, { ref: btnRef, variant: 'primary', block: true, onClick: () => log.clicks.push('primary') }, '确认保存'),
          h(Button, { type: 'submit', variant: 'outline', danger: true, loading: true, onClick: () => log.clicks.push('loading') }, '删除中'),
          h(IconButton, { name: 'settings', label: '打开设置', tooltip: false, onClick: () => log.clicks.push('icon') }),
        )
      }, { key: 'button-core' }),
    )
  })

  const primaryBtn = page.getByRole('button', { name: '确认保存' })
  assert.equal(await primaryBtn.getAttribute('type'), 'button')
  await primaryBtn.click()
  const loadingBtn = page.getByRole('button', { name: '删除中' })
  assert.equal(await loadingBtn.getAttribute('type'), 'submit')
  assert.equal(await loadingBtn.isDisabled(), true)
  assert.equal(await loadingBtn.getAttribute('aria-busy'), 'true')
  await page.getByRole('button', { name: '打开设置' }).click()
  assert.deepEqual(await ctrl(page), { clicks: ['primary', 'icon'], refTag: 'BUTTON' })

  // 6. Popover / Combobox / ColorPicker surface sync: controlled rejection, native dismiss, programmatic open/close, disabled, unmount RAF cleanup.
  const waitFrames = () =>
    page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
  const popOpenCount = (sel) =>
    page.locator(sel).isVisible()

  // 6a. Controlled rejection (open=false rejects native open; open=true rejects native light-dismiss & Escape) without duplicate notifications.
  await page.evaluate(() => {
    const { createElement: h } = window.React
    const { Popover } = window.ui
    const log = (window.__ctrl = { popClosed: [] })
    window.mount(
      h(
        Popover,
        { label: '拒绝打开', open: false, onOpenChange: (n) => log.popClosed.push(n) },
        h('button', { type: 'button' }, '内容'),
      ),
    )
  })
  await waitFrames()
  const rejectClosedPop = '[role="dialog"][aria-label="拒绝打开"]'
  assert.equal(await popOpenCount(rejectClosedPop), false)
  // Click trigger on controlled open=false -> reconciles closed, single true notification per click
  await page.getByRole('button', { name: '拒绝打开' }).click()
  await waitFrames()
  assert.equal(await popOpenCount(rejectClosedPop), false)
  await page.getByRole('button', { name: '拒绝打开' }).click()
  await waitFrames()
  assert.equal(await popOpenCount(rejectClosedPop), false)
  assert.deepEqual((await ctrl(page)).popClosed, [true, true])

  await page.evaluate(() => {
    const { createElement: h } = window.React
    const { Popover } = window.ui
    const log = (window.__ctrl = { popOpen: [] })
    window.mount(
      h(
        'div',
        null,
        h('button', { type: 'button', 'data-testid': 'outside' }, '外部'),
        h(
          Popover,
          { label: '拒绝关闭弹层', open: true, onOpenChange: (n) => log.popOpen.push(n) },
          h('button', { type: 'button' }, '保持打开'),
        ),
      ),
    )
  })
  await waitFrames()
  const rejectOpenPop = '[role="dialog"][aria-label="拒绝关闭弹层"]'
  assert.equal(await popOpenCount(rejectOpenPop), true)
  assert.deepEqual((await ctrl(page)).popOpen, [])

  // Native light-dismiss (click outside) on controlled open=true -> reconciles open, single false notification
  await page.getByTestId('outside').click()
  await waitFrames()
  assert.equal(await popOpenCount(rejectOpenPop), true)
  assert.deepEqual((await ctrl(page)).popOpen, [false])

  // Escape on controlled open=true -> stays open, single false notification
  await page.keyboard.press('Escape')
  await waitFrames()
  assert.equal(await popOpenCount(rejectOpenPop), true)
  assert.deepEqual((await ctrl(page)).popOpen, [false, false])

  // Unmount immediately after native light-dismiss cancels pending reconciliation RAF cleanly
  await page.getByTestId('outside').click()
  await page.evaluate(() => window.unmount())
  await waitFrames()

  // Controlled rejection on Combobox (preserves query!) & ColorPicker
  await page.evaluate(() => {
    const { createElement: h } = window.React
    const { Combobox } = window.ui
    const log = (window.__ctrl = { combo: [] })
    window.mount(
      h(
        'div',
        null,
        h('button', { type: 'button', 'data-testid': 'outside' }, '外部'),
        h(Combobox, {
          label: '受控组合',
          open: true,
          onOpenChange: (n) => log.combo.push(n),
          options: [
            { value: 'a', label: '深蓝' },
            { value: 'b', label: '浅绿' },
          ],
        }),
      ),
    )
  })
  await waitFrames()
  const comboSearch = page.getByRole('searchbox', { name: '搜索选项…' })
  await comboSearch.fill('深')
  await page.getByTestId('outside').click()
  await waitFrames()
  assert.equal(await popOpenCount('[role=listbox]'), true)
  assert.equal(await comboSearch.inputValue(), '深')
  assert.deepEqual((await ctrl(page)).combo, [false])

  await page.evaluate(() => {
    const { createElement: h } = window.React
    const { ColorPicker } = window.ui
    const log = (window.__ctrl = { color: [] })
    window.mount(
      h(
        'div',
        null,
        h('button', { type: 'button', 'data-testid': 'outside' }, '外部'),
        h(ColorPicker, {
          label: '受控取色',
          open: true,
          onOpenChange: (n) => log.color.push(n),
        }),
      ),
    )
  })
  await waitFrames()
  await page.getByTestId('outside').click()
  await waitFrames()
  assert.equal(await popOpenCount('[role="dialog"][aria-label="受控取色"]'), true)
  assert.deepEqual((await ctrl(page)).color, [false])

  // 6b. Programmatic open/close & native open/dismiss without duplicate notifications + side effects (focus/query/draft).
  await page.evaluate(() => {
    const { createElement: h, useState } = window.React
    const { Popover, Combobox, ColorPicker } = window.ui
    const log = (window.__ctrl = { pop: [], combo: [], color: [] })
    window.mount(
      h(function Case() {
        const [po, setPo] = useState(false)
        const [co, setCo] = useState(false)
        const [ko, setKo] = useState(false)
        return h(
          'div',
          null,
          h('button', { type: 'button', 'data-testid': 'outside' }, '外部'),
          h('button', { type: 'button', onClick: () => setPo((v) => !v) }, '切弹层'),
          h('button', { type: 'button', onClick: () => setCo((v) => !v) }, '切组合'),
          h('button', { type: 'button', onClick: () => setKo((v) => !v) }, '切取色'),
          h(
            Popover,
            { label: '受控弹层', open: po, onOpenChange: (n) => (log.pop.push(n), setPo(n)) },
            h('button', { type: 'button', 'data-testid': 'pop-focus' }, '聚焦项'),
          ),
          h(Combobox, {
            label: '可控组合',
            open: co,
            onOpenChange: (n) => (log.combo.push(n), setCo(n)),
            options: [
              { value: 'a', label: '甲' },
              { value: 'b', label: '乙' },
            ],
          }),
          h(ColorPicker, {
            label: '可控取色',
            open: ko,
            onOpenChange: (n) => (log.color.push(n), setKo(n)),
          }),
        )
      }, { key: 'popover-programmatic' }),
    )
  })

  // DOM click avoids an outside pointerdown dismissal before the controlled update.
  // Programmatic open/close on Popover -> zero onOpenChange calls, focuses first interactive element
  await page.getByRole('button', { name: '切弹层' }).evaluate((el) => el.click())
  await waitFrames()
  assert.equal(await popOpenCount('[role="dialog"][aria-label="受控弹层"]'), true)
  assert.equal(await isFocused(page.getByTestId('pop-focus')), true)
  await page.getByRole('button', { name: '切弹层' }).evaluate((el) => el.click())
  await waitFrames()
  assert.equal(await popOpenCount('[role="dialog"][aria-label="受控弹层"]'), false)
  assert.deepEqual((await ctrl(page)).pop, [])

  // Native trigger open + outside light-dismiss -> exactly [true, false]
  await page.getByRole('button', { name: '受控弹层' }).click()
  await waitFrames()
  assert.equal(await popOpenCount('[role="dialog"][aria-label="受控弹层"]'), true)
  await page.getByTestId('outside').click()
  await waitFrames()
  assert.equal(await popOpenCount('[role="dialog"][aria-label="受控弹层"]'), false)
  assert.deepEqual((await ctrl(page)).pop, [true, false])

  // Programmatic open/close on Combobox -> focuses search, clears query on close, zero spurious notifications
  await page.getByRole('button', { name: '切组合' }).evaluate((el) => el.click())
  await waitFrames()
  const progSearch = page.getByRole('searchbox', { name: '搜索选项…' })
  assert.equal(await isFocused(progSearch), true)
  await progSearch.fill('甲')
  await page.getByRole('button', { name: '切组合' }).evaluate((el) => el.click())
  await waitFrames()
  await page.getByRole('button', { name: '切组合' }).evaluate((el) => el.click())
  await waitFrames()
  assert.equal(await progSearch.inputValue(), '')
  await page.getByTestId('outside').click()
  await waitFrames()
  assert.deepEqual((await ctrl(page)).combo, [false])

  // Programmatic open/close on ColorPicker -> resets invalid hex draft on close, zero spurious notifications
  await page.getByRole('button', { name: '切取色' }).evaluate((el) => el.click())
  await waitFrames()
  const hexInput = page.getByRole('textbox', { name: '可控取色色值' })
  await hexInput.fill('bad')
  await hexInput.press('Enter')
  await page.getByRole('alert').waitFor()
  await page.getByRole('button', { name: '切取色' }).evaluate((el) => el.click())
  await waitFrames()
  await page.getByRole('button', { name: '切取色' }).evaluate((el) => el.click())
  await waitFrames()
  assert.equal(await hexInput.inputValue(), '')
  assert.equal(await page.getByRole('alert').count(), 0)
  await page.getByTestId('outside').click()
  await waitFrames()
  assert.deepEqual((await ctrl(page)).color, [false])

  // 6c. Disabled popover surfaces: suppress initial open, close when disabled dynamically, stay closed when re-enabled.
  await page.evaluate(() => {
    const { createElement: h, useState } = window.React
    const { Popover, Combobox, ColorPicker } = window.ui
    const log = (window.__ctrl = { pop: [], combo: [], color: [], initDis: [] })
    window.mount(
      h(function Case() {
        const [dis, setDis] = useState(false)
        return h(
          'div',
          null,
          h('button', { type: 'button', onClick: () => setDis((v) => !v) }, '切换禁用'),
          h(
            Popover,
            { label: '初始禁用弹层', open: true, disabled: true, onOpenChange: (n) => log.initDis.push(n) },
            h('span', null, '隐藏'),
          ),
          h(
            Popover,
            { label: '动态禁用弹层', defaultOpen: true, disabled: dis, onOpenChange: (n) => log.pop.push(n) },
            h('span', null, '弹层内容'),
          ),
          h(Combobox, {
            label: '动态禁用组合',
            disabled: dis,
            onOpenChange: (n) => log.combo.push(n),
            options: [{ value: 'a', label: '甲' }],
          }),
          h(ColorPicker, {
            label: '动态禁用取色',
            disabled: dis,
            onOpenChange: (n) => log.color.push(n),
          }),
        )
      }, { key: 'popover-disabled' }),
    )
  })
  await waitFrames()
  assert.equal(await page.getByRole('button', { name: '初始禁用弹层' }).isDisabled(), true)
  assert.equal(await popOpenCount('[role="dialog"][aria-label="初始禁用弹层"]'), false)
  assert.equal(await popOpenCount('[role="dialog"][aria-label="动态禁用弹层"]'), true)
  assert.deepEqual((await ctrl(page)).initDis, [])

  // Disable dynamically -> closes open popover and disables all triggers
  await page.getByRole('button', { name: '切换禁用' }).click()
  await waitFrames()
  assert.equal(await popOpenCount('[role="dialog"][aria-label="动态禁用弹层"]'), false)
  assert.equal(await page.getByRole('button', { name: '动态禁用弹层' }).isDisabled(), true)
  assert.equal(await page.getByRole('button', { name: '动态禁用组合 · 请选择' }).isDisabled(), true)
  assert.equal(await page.getByRole('button', { name: '动态禁用取色：自动' }).isDisabled(), true)

  // Re-enable -> stays closed (does not unexpectedly reopen)
  await page.getByRole('button', { name: '切换禁用' }).click()
  await waitFrames()
  assert.equal(await popOpenCount('[role="dialog"][aria-label="动态禁用弹层"]'), false)
  assert.deepEqual((await ctrl(page)).pop, [false])
}

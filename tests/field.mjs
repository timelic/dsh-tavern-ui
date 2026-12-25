import assert from 'node:assert/strict'

/**
 * Focused regression suite for `<Field>` explicit single-control contract.
 * Expects a fresh Playwright `page` exposing `window.React`, `window.mount(element)`,
 * and `window.ui` (bundled `kit/dist/index.js`).
 */
export async function testField(page) {
  const pageErrors = []
  const onPageError = (err) => pageErrors.push(err?.message ?? String(err))
  page.on('pageerror', onPageError)

  const describedTexts = (selector) =>
    page.evaluate((sel) => {
      const ids = document.querySelector(sel)?.getAttribute('aria-describedby') ?? ''
      return ids.split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)?.textContent ?? '')
    }, selector)

  try {
    // 1. Original bug: explicit direct native child `id` keeps label.control connected, merges describedBy, focuses on click, and tracks dynamic id changes
    await page.evaluate(() => {
      const { createElement: h, Fragment, useState } = window.React
      const { Field } = window.ui
      function NativeIdDemo() {
        const [mode, setMode] = useState('own')
        return h(
          Fragment,
          null,
          h(
            Field,
            { label: '名称', id: 'field-fallback', required: true, description: '最多 24 字', error: '名称不能为空' },
            h('input', { ...(mode === 'auto' ? {} : { id: mode }), 'aria-describedby': 'local-hint' }),
          ),
          h('span', { id: 'local-hint' }, '本地补充说明'),
          h('button', { type: 'button', onClick: () => setMode('own-b') }, '切换B'),
          h('button', { type: 'button', onClick: () => setMode('auto') }, '切换自动'),
        )
      }
      window.mount(h(NativeIdDemo))
    })

    assert.deepEqual(
      await page.evaluate(() => {
        const label = document.querySelector('label')
        const input = document.getElementById('own')
        return {
          htmlFor: label?.htmlFor,
          labelControlId: label?.control?.id ?? null,
          ariaInvalid: input?.getAttribute('aria-invalid'),
          ariaRequired: input?.getAttribute('aria-required'),
          alertText: document.querySelector('[role="alert"]')?.textContent ?? null,
        }
      }),
      { htmlFor: 'own', labelControlId: 'own', ariaInvalid: 'true', ariaRequired: 'true', alertText: '名称不能为空' },
    )
    assert.deepEqual(await describedTexts('#own'), ['本地补充说明', '名称不能为空', '最多 24 字'])

    await page.locator('label').click()
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'own')
    await page.getByRole('button', { name: '切换B' }).click()
    assert.equal(await page.evaluate(() => document.querySelector('label')?.control?.id), 'own-b')
    await page.getByRole('button', { name: '切换自动' }).click()
    assert.equal(await page.evaluate(() => document.querySelector('label')?.control?.id), 'field-fallback')

    // 2. Direct kit controls (Input & Select with explicit id), extra slot isolation, and nested Stack demo
    await page.evaluate(() => {
      const { createElement: h } = window.React
      const { Field, Input, Select, SearchInput, Stack } = window.ui
      window.mount(
        h(
          Stack,
          { gap: 12 },
          h(Field, { label: '角色名称', required: true, error: '至少 2 字' }, h(Input, { id: 'kit-input-own' })),
          h(
            Field,
            { label: '目标模型', required: true, error: '请选择模型', extra: h(SearchInput, { label: '附加槽搜索' }) },
            h(Select, { id: 'select-own', options: [{ value: 'chat', label: 'DeepSeek Chat' }] }),
          ),
          h(
            Field,
            { label: '嵌套布局输入', id: 'stack-field', description: 'Stack 内继承上下文' },
            h(Stack, { gap: 8 }, h(Input, { defaultValue: '灯塔' })),
          ),
        ),
      )
    })

    assert.deepEqual(
      await page.evaluate(() => {
        const labels = Array.from(document.querySelectorAll('label'))
        const extraSearch = document.querySelector('input[aria-label="附加槽搜索"]')
        return {
          inputControlId: labels[0]?.control?.id ?? null,
          inputInvalid: document.getElementById('kit-input-own')?.getAttribute('aria-invalid'),
          selectControlId: labels[1]?.control?.id ?? null,
          selectRequired: document.getElementById('select-own')?.getAttribute('aria-required'),
          extraSearchId: extraSearch?.getAttribute('id'),
          extraSearchInvalid: extraSearch?.getAttribute('aria-invalid'),
          stackControlId: labels[2]?.control?.id ?? null,
          stackHasDesc: Boolean(document.getElementById('stack-field')?.getAttribute('aria-describedby')),
        }
      }),
      {
        inputControlId: 'kit-input-own',
        inputInvalid: 'true',
        selectControlId: 'select-own',
        selectRequired: 'true',
        extraSearchId: null,
        extraSearchInvalid: null,
        stackControlId: 'stack-field',
        stackHasDesc: true,
      },
    )

    // 3. Nested primary via Field.Control (element & render prop) + secondary isolation via Field.Reset
    await page.evaluate(() => {
      const { createElement: h } = window.React
      const { Field, Inline, SearchInput, Button } = window.ui
      function OpaqueRow() {
        return h(
          'div',
          null,
          h(Field.Control, null, (props) => h('input', props)),
          h(Field.Reset, null, h(SearchInput, { label: '隔离搜索' })),
          h(Button, { type: 'button' }, '重置'),
        )
      }
      window.mount(
        h(
          'div',
          null,
          h(
            Field,
            { label: '主关键词', id: 'nested-main', required: true, error: '不能为空', description: '仅绑定主控件' },
            h(
              Inline,
              { gap: 8 },
              h(Field.Control, null, h('input', { 'data-testid': 'main' })),
              h(Field.Reset, null, h(SearchInput, { label: '辅助搜索' })),
              h('input', { type: 'search', 'aria-label': '原生搜索框' }),
            ),
          ),
          h(Field, { label: '深层字段', id: 'opaque-main', error: '格式错误', disabled: true }, h(OpaqueRow)),
        ),
      )
    })

    assert.deepEqual(
      await page.evaluate(() => {
        const labels = Array.from(document.querySelectorAll('label'))
        const main = document.querySelector('[data-testid="main"]')
        const auxSearch = document.querySelector('input[aria-label="辅助搜索"]')
        const nativeSearch = document.querySelector('input[aria-label="原生搜索框"]')
        const opaqueMain = document.getElementById('opaque-main')
        const isolatedSearch = document.querySelector('input[aria-label="隔离搜索"]')
        const allIds = Array.from(document.querySelectorAll('#root [id]')).map((el) => el.id)
        return {
          mainControlId: labels[0]?.control?.id ?? null,
          mainId: main?.id ?? null,
          mainInvalid: main?.getAttribute('aria-invalid'),
          mainRequired: main?.getAttribute('aria-required'),
          auxSearchId: auxSearch?.getAttribute('id'),
          auxSearchInvalid: auxSearch?.getAttribute('aria-invalid'),
          nativeSearchId: nativeSearch?.getAttribute('id'),
          opaqueControlId: labels[1]?.control?.id ?? null,
          opaqueDisabled: opaqueMain?.disabled ?? false,
          opaqueInvalid: opaqueMain?.getAttribute('aria-invalid'),
          isolatedSearchId: isolatedSearch?.getAttribute('id'),
          isolatedSearchDisabled: isolatedSearch?.disabled ?? false,
          hasDuplicateIds: allIds.length !== new Set(allIds).size,
        }
      }),
      {
        mainControlId: 'nested-main',
        mainId: 'nested-main',
        mainInvalid: 'true',
        mainRequired: 'true',
        auxSearchId: null,
        auxSearchInvalid: null,
        nativeSearchId: null,
        opaqueControlId: 'opaque-main',
        opaqueDisabled: true,
        opaqueInvalid: 'true',
        isolatedSearchId: null,
        isolatedSearchDisabled: false,
        hasDuplicateIds: false,
      },
    )
    await page.locator('label').first().click()
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'nested-main')

    // 4. Disabled & focus: Slider (enabled vs disabled), non-disableable div[role="textbox"], and native disabled
    await page.evaluate(() => {
      const { createElement: h } = window.React
      const { Field, Slider } = window.ui
      window.mount(
        h(
          'div',
          null,
          h(Field, { label: '采样温度' }, h(Slider, { min: 0, max: 2, step: 0.1, defaultValue: 0.8 })),
          h(Field, { label: '禁用温度', disabled: true }, h(Slider, { min: 0, max: 2, step: 0.1, defaultValue: 0.8 })),
          h(
            Field,
            { label: '禁用自定义控件', disabled: true },
            h(Field.Control, null, h('div', { id: 'custom-div-ctrl', role: 'textbox', tabIndex: 0 }, '只读')),
          ),
          h(Field, { label: '禁用原生输入', disabled: true }, h('input', { id: 'disabled-native' })),
        ),
      )
    })

    const labels = page.locator('label')
    await labels.nth(0).click()
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('role')), 'slider')
    await labels.nth(1).click()
    assert.notEqual(await page.evaluate(() => document.activeElement?.getAttribute('aria-disabled')), 'true')
    await labels.nth(2).click()

    assert.deepEqual(
      await page.evaluate(() => {
        const divCtrl = document.getElementById('custom-div-ctrl')
        return {
          focusedCustomDiv: document.activeElement?.id === 'custom-div-ctrl',
          divHasHtmlDisabled: divCtrl?.hasAttribute('disabled'),
          divAriaDisabled: divCtrl?.getAttribute('aria-disabled'),
          divDataDisabled: divCtrl?.getAttribute('data-disabled'),
          nativeDisabled: document.getElementById('disabled-native')?.disabled ?? false,
        }
      }),
      {
        focusedCustomDiv: false,
        divHasHtmlDisabled: false,
        divAriaDisabled: 'true',
        divDataDisabled: 'true',
        nativeDisabled: true,
      },
    )

    // 5. Dynamic error toggle updates aria-invalid, role="alert", and aria-describedby cleanly
    await page.evaluate(() => {
      const { createElement: h, useState } = window.React
      const { Field } = window.ui
      function ErrorToggleDemo() {
        const [err, setErr] = useState(undefined)
        return h(
          'div',
          null,
          h(Field, { label: '动态校验', description: '辅助说明', error: err }, h('input', { id: 'toggle-input' })),
          h('button', { type: 'button', onClick: () => setErr('不能为空') }, '触发错误'),
          h('button', { type: 'button', onClick: () => setErr(undefined) }, '清除错误'),
        )
      }
      window.mount(h(ErrorToggleDemo))
    })

    const readToggle = async () => ({
      invalid: await page.evaluate(() => document.getElementById('toggle-input')?.getAttribute('aria-invalid')),
      alerts: await page.locator('[role="alert"]').count(),
      texts: await describedTexts('#toggle-input'),
    })

    assert.deepEqual(await readToggle(), { invalid: null, alerts: 0, texts: ['辅助说明'] })
    await page.getByRole('button', { name: '触发错误' }).click()
    assert.deepEqual(await readToggle(), { invalid: 'true', alerts: 1, texts: ['不能为空', '辅助说明'] })
    await page.getByRole('button', { name: '清除错误' }).click()
    assert.deepEqual(await readToggle(), { invalid: null, alerts: 0, texts: ['辅助说明'] })

    // 6. Field ARIA across all 9 refactored controls: ID, label precedence, describedBy, local invalid, disabled
    await page.evaluate(() => {
      const { createElement: h } = window.React
      const {
        Field,
        Input,
        SearchInput,
        Textarea,
        Select,
        NumberInput,
        Slider,
        ChipInput,
        Combobox,
        ColorPicker,
      } = window.ui
      window.mount(
        h(
          'div',
          null,
          h('span', { id: 'ext-label' }, '外部标题'),
          h('span', { id: 'ext-desc' }, '补充说明'),
          h(
            Field,
            { id: 'f-input', label: '单行输入', required: true, error: '输入错误', description: '输入描述' },
            h(Input, { 'aria-describedby': 'ext-desc' }),
          ),
          h(
            Field,
            { id: 'f-search', label: '搜索字段', required: true, error: '搜索错误' },
            h(SearchInput, null),
          ),
          h(
            Field,
            { id: 'f-textarea', label: '多行文本', description: '文本描述' },
            h(Textarea, { error: true }),
          ),
          h(
            Field,
            { id: 'f-select', label: '下拉选择', required: true, error: '选择错误' },
            h(Select, { options: [{ value: 'a', label: '甲' }] }),
          ),
          h(
            Field,
            { id: 'f-number', label: '数值字段', description: '数值描述' },
            h(NumberInput, { defaultValue: 2, validationMode: 'strict', max: 5 }),
          ),
          h(
            Field,
            { id: 'f-slider', label: '滑杆字段', required: true, error: '滑杆错误' },
            h(Slider, { min: 0, max: 10, defaultValue: 5 }),
          ),
          h(
            Field,
            { id: 'f-chip', label: '词条字段', description: '词条描述' },
            h(ChipInput, {
              'aria-describedby': 'ext-desc',
              validate: (next) => (next.includes('bad') ? '包含禁用词' : undefined),
            }),
          ),
          h(
            Field,
            { id: 'f-combo', label: '组合选择', required: true, error: '组合错误' },
            h(Combobox, { defaultOpen: true, options: [{ value: 'x', label: '选项X' }] }),
          ),
          h(
            Field,
            { id: 'f-color', label: '颜色字段', required: true, error: '颜色错误' },
            h(ColorPicker, null),
          ),
          // Label precedence & disabled inheritance / explicit override
          h(
            Field,
            { id: 'f-prec-label', label: '字段标签' },
            h(SearchInput, { label: '组件标签' }),
          ),
          h(
            Field,
            { id: 'f-prec-aria', label: '字段标签' },
            h(Combobox, { label: '组件标签', 'aria-label': '显式名称', options: [{ value: 'x', label: 'X' }] }),
          ),
          h(
            Field,
            { id: 'f-prec-by', label: '字段标签' },
            h(Input, { 'aria-labelledby': 'ext-label' }),
          ),
          h(
            Field,
            { id: 'f-dis-inherit', label: '继承禁用', disabled: true },
            h(ColorPicker, null),
          ),
          h(
            Field,
            { id: 'f-dis-override', label: '覆盖禁用', disabled: true },
            h(Input, { disabled: false }),
          ),
        ),
      )
    })

    // Trigger local validation errors on NumberInput and ChipInput
    const numEl = page.locator('#f-number')
    await numEl.fill('9')
    await numEl.press('Enter')
    const chipEl = page.locator('#f-chip')
    await chipEl.fill('bad')
    await chipEl.press('Enter')

    const matrix = await page.evaluate(() => {
      const read = (id) => {
        const el = document.getElementById(id)
        return {
          exists: Boolean(el),
          ariaLabel: el?.getAttribute('aria-label') ?? null,
          ariaLabelledBy: el?.getAttribute('aria-labelledby') ?? null,
          ariaInvalid: el?.getAttribute('aria-invalid') ?? null,
          dataInvalid: el?.getAttribute('data-invalid') ?? null,
          ariaRequired: el?.getAttribute('aria-required') ?? null,
          disabled: Boolean(el?.hasAttribute('disabled') || el?.getAttribute('aria-disabled') === 'true'),
        }
      }
      const comboList = document.querySelector('[role="listbox"]')
      return {
        input: read('f-input'),
        search: read('f-search'),
        textarea: read('f-textarea'),
        select: read('f-select'),
        number: read('f-number'),
        slider: read('f-slider'),
        chip: read('f-chip'),
        combo: read('f-combo'),
        color: read('f-color'),
        precLabel: read('f-prec-label'),
        precAria: read('f-prec-aria'),
        precBy: read('f-prec-by'),
        disInherit: read('f-dis-inherit'),
        disOverride: read('f-dis-override'),
        comboListLabelledBy: comboList?.getAttribute('aria-labelledby') ?? null,
      }
    })

    for (const [key, id] of [
      ['input', 'f-input'],
      ['search', 'f-search'],
      ['select', 'f-select'],
      ['slider', 'f-slider'],
      ['combo', 'f-combo'],
      ['color', 'f-color'],
    ]) {
      assert.deepEqual(matrix[key], {
        exists: true,
        ariaLabel: null,
        ariaLabelledBy: `${id}-label`,
        ariaInvalid: 'true',
        dataInvalid: 'true',
        ariaRequired: 'true',
        disabled: false,
      })
    }
    assert.equal(matrix.textarea.ariaInvalid, 'true')
    assert.equal(matrix.textarea.dataInvalid, 'true')
    assert.equal(matrix.textarea.ariaLabelledBy, 'f-textarea-label')
    assert.equal(matrix.number.ariaInvalid, 'true')
    assert.equal(matrix.number.dataInvalid, 'true')
    assert.equal(matrix.number.ariaLabelledBy, 'f-number-label')
    assert.equal(matrix.chip.ariaInvalid, 'true')
    assert.equal(matrix.chip.dataInvalid, 'true')
    assert.equal(matrix.chip.ariaLabelledBy, 'f-chip-label')
    assert.equal(matrix.comboListLabelledBy, 'f-combo-label')

    assert.deepEqual(await describedTexts('#f-input'), ['补充说明', '输入错误', '输入描述'])
    assert.deepEqual(await describedTexts('#f-chip'), ['补充说明', '词条描述', '包含禁用词'])

    assert.equal(matrix.precLabel.ariaLabel, '组件标签')
    assert.equal(matrix.precLabel.ariaLabelledBy, null)
    assert.equal(matrix.precAria.ariaLabel, '显式名称')
    assert.equal(matrix.precAria.ariaLabelledBy, null)
    assert.equal(matrix.precBy.ariaLabelledBy, 'ext-label')
    assert.equal(matrix.disInherit.disabled, true)
    assert.equal(matrix.disOverride.disabled, false)

    assert.deepEqual(pageErrors, [])
  } finally {
    page.off('pageerror', onPageError)
  }
}

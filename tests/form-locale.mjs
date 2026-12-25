import assert from 'node:assert/strict'

const EN_FORM_LOCALE = {
  clear: 'Clear',
  selectPlaceholder: 'Choose…',
  searchOptionsPlaceholder: 'Filter…',
  noMatchingItems: 'No items',
  noMatchingOptions: 'No options',
  clearField: (label) => `Clear ${label}`,
  decreaseLabel: (label) => (label ? `Less ${label}` : 'Less'),
  increaseLabel: (label) => (label ? `More ${label}` : 'More'),
  chipPlaceholder: 'Type and Enter…',
  removeChip: (item) => `Delete ${item}`,
  createChip: (value) => `Add [${value}]`,
  colorAuto: 'Auto',
  colorHexRequired: 'Enter #RRGGBB',
  colorHexInvalid: 'Must be #RRGGBB',
  colorPaletteLabel: 'Swatches',
  colorHexLabel: (label) => (label ? `${label} hex` : 'Hex value'),
  colorTriggerLabel: (label, value) => `${label} = ${value}`,
  pickColorFromScreen: 'Pick screen',
}

/**
 * Contract suite for locale wiring in form controls:
 * `SearchInput`, `Select`, `Combobox`, `NumberInput`, `ChipInput`, and `ColorPicker`.
 */
export async function testFormLocale(page) {
  const btn = (scope, name) => scope.getByRole('button', { name, exact: true })
  const text = (scope, value) => scope.getByText(value, { exact: true }).waitFor()
  const waitFrames = () =>
    page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )

  await page.evaluate(() => {
    window.__prevEyeDropper = window.EyeDropper
    window.EyeDropper = class MockEyeDropper {
      open() {
        return Promise.resolve({ sRGBHex: '#22c55e' })
      }
    }
  })

  try {
    // 1. Default zhCN rendering without TavernUIProvider across all 6 form controls
    await page.evaluate(() => {
      const { createElement: h } = window.React
      const u = window.ui
      window.mount(
        h(
          'div',
          null,
          h(u.SearchInput, { label: '关键词', defaultValue: '灯塔' }),
          h(u.Select, {
            label: '主模型',
            value: '',
            searchable: true,
            options: [{ value: 'a', label: '深蓝' }],
          }),
          h(u.Combobox, {
            label: '模型',
            clearable: true,
            options: [{ value: 'ds', label: 'DeepSeek' }],
          }),
          h('div', { 'data-testid': 'combo-unlabeled' },
            h(u.Combobox, {
              'aria-label': '未命名组合',
              clearable: true,
              defaultValue: 'a',
              options: [{ value: 'a', label: '甲' }],
            }),
          ),
          h(u.NumberInput, { label: '温度', defaultValue: 5 }),
          h('div', { 'data-testid': 'num-unlabeled' },
            h(u.NumberInput, { 'aria-label': '未命名数值', defaultValue: 5 }),
          ),
          h('div', { 'data-testid': 'chip-empty' },
            h(u.ChipInput, { label: '空标签' }),
          ),
          h('div', { 'data-testid': 'chip-filled' },
            h(u.ChipInput, {
              label: '角色标签',
              defaultValue: ['科幻'],
              suggestions: ['科幻', '奇幻'],
            }),
          ),
          h(u.ColorPicker, { label: '台词颜色' }),
          h('div', { 'data-testid': 'color-strict' },
            h(u.ColorPicker, { 'aria-label': '严格色值', allowAuto: false }),
          ),
        ),
      )
    })

    // SearchInput default clear label
    await btn(page, '清除').first().waitFor()

    // Select default placeholder, search placeholder, clear label, empty message
    await btn(page, '主模型 · 请选择').click()
    const selectSearch = page.getByRole('textbox', { name: '搜索选项…' }).or(
      page.getByRole('searchbox', { name: '搜索选项…' }),
    )
    await selectSearch.fill('zzz')
    await text(page, '没有匹配项')
    await page.getByRole('button', { name: '清除', exact: true }).last().waitFor()
    await page.keyboard.press('Escape')

    // Combobox default placeholder, search placeholder, empty text, labeled & unlabeled clear labels
    await btn(page, '模型 · 请选择').click()
    await waitFrames()
    const comboSearch = page.getByRole('searchbox', { name: '搜索选项…' })
    await comboSearch.fill('zzz')
    await text(page, '没有匹配的选项')
    await comboSearch.fill('')
    await page.getByRole('option', { name: 'DeepSeek' }).click()
    await waitFrames()
    await btn(page, '清除模型').waitFor()
    await btn(page.getByTestId('combo-unlabeled'), '清除').waitFor()

    // NumberInput labeled & unlabeled stepper labels
    await btn(page, '减少温度').waitFor()
    await btn(page, '增加温度').waitFor()
    await btn(page.getByTestId('num-unlabeled'), '减少').waitFor()
    await btn(page.getByTestId('num-unlabeled'), '增加').waitFor()

    // ChipInput placeholder, removeChip, createChip
    assert.equal(
      await page.getByTestId('chip-empty').getByRole('textbox').getAttribute('placeholder'),
      '输入后回车添加…',
    )
    await btn(page.getByTestId('chip-filled'), '移除 科幻').waitFor()
    const chipBox = page.getByTestId('chip-filled').getByRole('combobox')
    await chipBox.click()
    await chipBox.fill('赛博')
    await page.getByRole('option', { name: '新建「赛博」' }).waitFor()
    await page.keyboard.press('Escape')

    // ColorPicker autoLabel, colorTriggerLabel, palette group, hex label, EyeDropper, validation errors
    const colorTrigger = btn(page, '台词颜色：自动')
    await colorTrigger.waitFor()
    assert.equal(await colorTrigger.textContent(), '自动')
    await colorTrigger.click()
    await waitFrames()
    const colorDlg = page.getByRole('dialog', { name: '台词颜色' })
    await btn(colorDlg, '自动').waitFor()
    await colorDlg.getByRole('group', { name: '常用颜色' }).waitFor()
    await colorDlg.getByRole('textbox', { name: '台词颜色色值' }).waitFor()
    const dropper = btn(colorDlg, '从屏幕取色')
    await dropper.waitFor()
    assert.equal(await dropper.getAttribute('title'), '从屏幕取色')
    await page.keyboard.press('Escape')
    await waitFrames()

    await btn(page.getByTestId('color-strict'), '严格色值').click()
    await waitFrames()
    const strictHex = page.getByRole('textbox', { name: '十六进制色值' })
    await strictHex.press('Enter')
    await text(page, '请输入 #RRGGBB')
    await strictHex.fill('bad')
    await strictHex.press('Enter')
    await text(page, '格式需为 #RRGGBB')
    await page.keyboard.press('Escape')

    // 2. Provider overrides and explicit per-prop priority
    await page.evaluate(() => {
      const { createElement: h } = window.React
      const u = window.ui
      const en = (window.__formEn = {
        clear: 'Clear',
        selectPlaceholder: 'Choose…',
        searchOptionsPlaceholder: 'Filter…',
        noMatchingItems: 'No items',
        noMatchingOptions: 'No options',
        clearField: (label) => `Clear ${label}`,
        decreaseLabel: (label) => (label ? `Less ${label}` : 'Less'),
        increaseLabel: (label) => (label ? `More ${label}` : 'More'),
        chipPlaceholder: 'Type and Enter…',
        removeChip: (item) => `Delete ${item}`,
        createChip: (value) => `Add [${value}]`,
        colorAuto: 'Auto',
        colorHexRequired: 'Enter #RRGGBB',
        colorHexInvalid: 'Must be #RRGGBB',
        colorPaletteLabel: 'Swatches',
        colorHexLabel: (label) => (label ? `${label} hex` : 'Hex value'),
        colorTriggerLabel: (label, value) => `${label} = ${value}`,
        pickColorFromScreen: 'Pick screen',
      })
      window.mount(
        h(
          u.TavernUIProvider,
          { locale: en },
          // Provider-driven controls
          h('div', { 'data-testid': 'p-search' },
            h(u.SearchInput, { label: 'Query', defaultValue: 'abc' }),
          ),
          h(u.Select, {
            label: 'Model',
            value: '',
            searchable: true,
            options: [{ value: 'a', label: 'Alpha' }],
          }),
          h(u.Combobox, {
            label: 'Preset',
            clearable: true,
            options: [{ value: 'p1', label: 'Balanced' }],
          }),
          h('div', { 'data-testid': 'p-combo-unlabeled' },
            h(u.Combobox, {
              'aria-label': 'Nameless combo',
              clearable: true,
              defaultValue: 'x',
              options: [{ value: 'x', label: 'X' }],
            }),
          ),
          h(u.NumberInput, { label: 'Temp', defaultValue: 2 }),
          h('div', { 'data-testid': 'p-num-unlabeled' },
            h(u.NumberInput, { 'aria-label': 'Nameless num', defaultValue: 2 }),
          ),
          h('div', { 'data-testid': 'p-chip-empty' },
            h(u.ChipInput, { label: 'Empty chips' }),
          ),
          h('div', { 'data-testid': 'p-chip-filled' },
            h(u.ChipInput, {
              label: 'Tags',
              defaultValue: ['alpha'],
              suggestions: ['alpha', 'gamma'],
            }),
          ),
          h(u.ColorPicker, { label: 'Accent' }),
          h('div', { 'data-testid': 'p-color-strict' },
            h(u.ColorPicker, { 'aria-label': 'Strict color', allowAuto: false }),
          ),
          // Explicit per-prop overrides beat provider
          h('div', { 'data-testid': 'o-search' },
            h(u.SearchInput, { label: 'OwnQuery', defaultValue: 'abc', clearLabel: 'Own Clear' }),
          ),
          h(u.Select, {
            label: 'OwnSel',
            value: '',
            searchable: true,
            placeholder: 'Own Pick',
            searchPlaceholder: 'Own Search',
            emptyMessage: 'Own EmptyMsg',
            emptyText: 'Own EmptyText',
            options: [{ value: 'a', label: 'Alpha' }],
          }),
          h(u.Select, {
            label: 'OwnSelText',
            value: '',
            searchable: true,
            emptyText: 'Own EmptyTextOnly',
            options: [{ value: 'a', label: 'Alpha' }],
          }),
          h(u.Combobox, {
            label: 'OwnCombo',
            'aria-label': 'Own ComboAria',
            placeholder: 'Own Combo',
            searchPlaceholder: 'Own ComboSearch',
            emptyText: 'Own ComboEmpty',
            options: [{ value: 'a', label: 'Alpha' }],
          }),
          h('div', { 'data-testid': 'o-chip' },
            h(u.ChipInput, { label: 'Own chips', placeholder: 'Own Chips' }),
          ),
          h(u.ColorPicker, { label: 'Ink', autoLabel: 'Default' }),
          h(u.ColorPicker, { label: 'Bg', 'aria-label': 'Own ColorAria' }),
        ),
      )
    })

    // Provider-driven assertions
    await btn(page.getByTestId('p-search'), 'Clear').waitFor()
    await btn(page, 'Model · Choose…').click()
    const pSelSearch = page.getByRole('textbox', { name: 'Filter…' }).or(
      page.getByRole('searchbox', { name: 'Filter…' }),
    )
    await pSelSearch.fill('zzz')
    await text(page, 'No items')
    assert.equal(await page.getByRole('button', { name: 'Clear', exact: true }).count(), 3)
    await page.keyboard.press('Escape')

    await btn(page, 'Preset · Choose…').click()
    await waitFrames()
    const pComboSearch = page.getByRole('searchbox', { name: 'Filter…' })
    await pComboSearch.fill('zzz')
    await text(page, 'No options')
    await pComboSearch.fill('')
    await page.getByRole('option', { name: 'Balanced' }).click()
    await waitFrames()
    await btn(page, 'Clear Preset').waitFor()
    await btn(page.getByTestId('p-combo-unlabeled'), 'Clear').waitFor()

    await btn(page, 'Less Temp').waitFor()
    await btn(page, 'More Temp').waitFor()
    await btn(page.getByTestId('p-num-unlabeled'), 'Less').waitFor()
    await btn(page.getByTestId('p-num-unlabeled'), 'More').waitFor()

    assert.equal(
      await page.getByTestId('p-chip-empty').getByRole('textbox').getAttribute('placeholder'),
      'Type and Enter…',
    )
    await btn(page.getByTestId('p-chip-filled'), 'Delete alpha').waitFor()
    const pChipBox = page.getByTestId('p-chip-filled').getByRole('combobox')
    await pChipBox.click()
    await pChipBox.fill('beta')
    await page.getByRole('option', { name: 'Add [beta]' }).waitFor()
    await page.keyboard.press('Escape')

    await btn(page, 'Accent = Auto').click()
    await waitFrames()
    const pColorDlg = page.getByRole('dialog', { name: 'Accent' })
    await btn(pColorDlg, 'Auto').waitFor()
    await pColorDlg.getByRole('group', { name: 'Swatches' }).waitFor()
    await pColorDlg.getByRole('textbox', { name: 'Accent hex' }).waitFor()
    const pDropper = btn(pColorDlg, 'Pick screen')
    await pDropper.waitFor()
    assert.equal(await pDropper.getAttribute('title'), 'Pick screen')
    await page.keyboard.press('Escape')
    await waitFrames()

    await btn(page.getByTestId('p-color-strict'), 'Strict color').click()
    await waitFrames()
    const pStrictHex = page.getByRole('textbox', { name: 'Hex value' })
    await pStrictHex.press('Enter')
    await text(page, 'Enter #RRGGBB')
    await pStrictHex.fill('bad')
    await pStrictHex.press('Enter')
    await text(page, 'Must be #RRGGBB')
    await page.keyboard.press('Escape')

    // Explicit prop priority assertions
    await btn(page.getByTestId('o-search'), 'Own Clear').waitFor()

    await btn(page, 'OwnSel · Own Pick').click()
    const oSelSearch = page.getByRole('textbox', { name: 'Own Search' }).or(
      page.getByRole('searchbox', { name: 'Own Search' }),
    )
    await oSelSearch.fill('zzz')
    await text(page, 'Own EmptyMsg')
    await page.keyboard.press('Escape')

    await btn(page, 'OwnSelText · Choose…').click()
    const oSelTextSearch = page.getByRole('textbox', { name: 'Filter…' }).or(
      page.getByRole('searchbox', { name: 'Filter…' }),
    )
    await oSelTextSearch.fill('zzz')
    await text(page, 'Own EmptyTextOnly')
    await page.keyboard.press('Escape')

    const oComboTrigger = btn(page, 'Own ComboAria')
    await oComboTrigger.waitFor()
    assert.equal(await oComboTrigger.textContent(), 'Own Combo')
    await oComboTrigger.click()
    await waitFrames()
    const oComboSearch = page.getByRole('searchbox', { name: 'Own ComboSearch' })
    await oComboSearch.fill('zzz')
    await text(page, 'Own ComboEmpty')
    await page.keyboard.press('Escape')
    await waitFrames()

    assert.equal(
      await page.getByTestId('o-chip').getByRole('textbox').getAttribute('placeholder'),
      'Own Chips',
    )

    const inkTrigger = btn(page, 'Ink = Default')
    await inkTrigger.waitFor()
    assert.equal(await inkTrigger.textContent(), 'Default')
    await inkTrigger.click()
    await waitFrames()
    await btn(page.getByRole('dialog', { name: 'Ink' }), 'Default').waitFor()
    await page.keyboard.press('Escape')
    await waitFrames()

    await btn(page, 'Own ColorAria').waitFor()

    // 3. Live locale switching in-place (including dynamic ColorPicker validation errors & draft preservation)
    await page.evaluate(() => {
      const { createElement: h, useState } = window.React
      const u = window.ui
      const en = window.__formEn
      function LiveForm() {
        const [lang, setLang] = useState('zh')
        window.__toggleFormLocale = () => setLang((v) => (v === 'zh' ? 'en' : 'zh'))
        return h(
          u.TavernUIProvider,
          { locale: lang === 'en' ? en : undefined },
          h('div', { 'data-testid': 'live-search' },
            h(u.SearchInput, { label: '搜索', defaultValue: 'keep' }),
          ),
          h(u.Select, {
            label: '引擎',
            value: '',
            options: [{ value: 'a', label: 'A' }],
          }),
          h(u.Combobox, {
            label: '预设',
            clearable: true,
            defaultValue: 'a',
            options: [{ value: 'a', label: '默认' }],
          }),
          h(u.NumberInput, { label: '步长', defaultValue: 5 }),
          h('div', { 'data-testid': 'live-chip' },
            h(u.ChipInput, {
              label: '词条',
              defaultValue: ['alpha'],
              suggestions: ['alpha', 'gamma'],
            }),
          ),
          h(u.ColorPicker, { label: '主色', allowAuto: false }),
        )
      }
      window.mount(h(LiveForm))
    })

    // Open ColorPicker and verify dynamic validation errors update live without remounting or closing
    await btn(page, '主色：自动').click()
    await waitFrames()
    const liveDlg = page.getByRole('dialog', { name: '主色' })
    const liveHex = liveDlg.getByRole('textbox', { name: '主色色值' })
    await liveHex.press('Enter')
    await text(liveDlg, '请输入 #RRGGBB')

    // Switch zh -> en in place while ColorPicker stays open
    await page.evaluate(() => window.__toggleFormLocale())
    await text(liveDlg, EN_FORM_LOCALE.colorHexRequired)
    await liveDlg.getByRole('group', { name: 'Swatches' }).waitFor()
    await liveDlg.getByRole('textbox', { name: '主色 hex' }).waitFor()
    await btn(liveDlg, 'Pick screen').waitFor()
    await btn(page, '主色 = Auto').waitFor()

    // Trigger invalid hex error in en, then switch en -> zh in place and verify draft + live alert
    const liveHexEn = liveDlg.getByRole('textbox', { name: '主色 hex' })
    await liveHexEn.fill('bad')
    await liveHexEn.press('Enter')
    await text(liveDlg, EN_FORM_LOCALE.colorHexInvalid)

    await page.evaluate(() => window.__toggleFormLocale())
    await text(liveDlg, '格式需为 #RRGGBB')
    assert.equal(await liveDlg.getByRole('textbox', { name: '主色色值' }).inputValue(), 'bad')
    await page.keyboard.press('Escape')
    await waitFrames()

    // Verify other form controls switch live while keeping draft state
    const liveChipInput = page.getByTestId('live-chip').getByRole('combobox')
    await liveChipInput.click()
    await liveChipInput.fill('delta')
    await page.getByRole('option', { name: '新建「delta」' }).waitFor()

    await page.evaluate(() => window.__toggleFormLocale())
    assert.equal(await liveChipInput.inputValue(), 'delta')
    await page.getByRole('option', { name: 'Add [delta]' }).waitFor()
    await btn(page.getByTestId('live-chip'), 'Delete alpha').waitFor()
    await btn(page.getByTestId('live-search'), 'Clear').waitFor()
    await btn(page, '引擎 · Choose…').waitFor()
    await btn(page, 'Clear 预设').waitFor()
    await btn(page, 'Less 步长').waitFor()
    await btn(page, 'More 步长').waitFor()
  } finally {
    await page.evaluate(() => {
      if (window.__prevEyeDropper === undefined) delete window.EyeDropper
      else window.EyeDropper = window.__prevEyeDropper
      delete window.__prevEyeDropper
      delete window.__formEn
      delete window.__toggleFormLocale
    })
  }
}

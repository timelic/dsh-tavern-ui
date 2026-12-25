import assert from 'node:assert/strict'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** Contract suite for TavernUIProvider, useTavernLocale, and zhCN. */
export async function testLocale(page) {
  const btn = (scope, name) => scope.getByRole('button', { name, exact: true })
  const btns = (scope, names) => Promise.all(names.map((n) => btn(scope, n).waitFor()))
  const text = (scope, v) => scope.getByText(v, { exact: typeof v === 'string' }).waitFor()
  const status = (scope, name) => scope.getByRole('status', { name }).waitFor()

  try {
    // 1. Default zhCN without TavernUIProvider across core & newly wired components
    await page.evaluate(() => {
      const { createElement: h, useState } = window.React
      const u = window.ui
      const Boom = () => { throw new Error('boom') }
      const added = ({ collapsible = false, elapsed = 500, sec = 'Sec', row = 'Row' } = {}) => [
        h(u.HelpTip, { key: 'ht' }, 'Tip'),
        h(u.Section, { key: 'sc', title: sec, collapsible, help: 'H' }, h(u.SettingRow, { title: row, help: 'R' })),
        h('div', { key: 'eb', 'data-testid': 'eb' }, h(u.ErrorBoundary, null, h(Boom))),
        h(u.PanelSkeleton, { key: 'sk', count: 1, elapsedDelayMs: elapsed }),
      ]
      window.__l = { h, u, Boom, added }
      window.mount(h(function Defaults() {
        const locale = u.useTavernLocale()
        const [dlg, setDlg] = useState('confirm')
        window.__localeMeta = { sameRef: locale === u.zhCN, frozen: Object.isFrozen(u.zhCN) }
        return h('div', null,
          h(u.Alert, { closable: true, onClose: () => {} }, '默认提示'),
          h(u.FailureNotice, { message: '加载失败', onRetry: () => {} }),
          h(u.InlineAdd, { label: '分组', onConfirm: () => {} }),
          h(u.Field, { label: '称呼', help: '字段帮助' }, h('input')),
          ...added({ collapsible: true, sec: '基础', row: '外观' }),
          h(u.PanelSkeleton, { shape: 'line' }),
          h('button', { type: 'button', onClick: () => setDlg('prompt') }, 'open-prompt'),
          h(u.ConfirmDialog, { open: dlg === 'confirm', title: '默认确认', onConfirm: () => Promise.reject(''), onClose: () => setDlg('none') }),
          h(u.PromptDialog, { open: dlg === 'prompt', title: '默认输入', initialValue: '林舟', onSubmit: () => Promise.reject(''), onClose: () => setDlg('none') }),
        )
      }))
    })

    assert.deepEqual(await page.evaluate(() => window.__localeMeta), { sameRef: true, frozen: true })
    const confirmDlg = page.getByRole('dialog', { name: '默认确认' })
    await btn(confirmDlg, '取消').waitFor()
    await btn(confirmDlg, '确认').click()
    await text(confirmDlg, '操作失败，请稍后重试')
    await btn(confirmDlg, '关闭').click()
    await btn(page, 'open-prompt').click()
    const promptDlg = page.getByRole('dialog', { name: '默认输入' })
    await btn(promptDlg, '确认').click()
    await text(promptDlg, '保存失败，请稍后重试')
    await btn(promptDlg, '关闭').click()
    await btns(page, ['关闭提示', '称呼说明', '查看说明', '基础说明', '外观说明'])
    await btn(page, '查看说明').click()
    await page.getByRole('tooltip', { name: '查看说明' }).waitFor()
    await btn(page, '分组').click()
    await btns(page, ['确认分组', '取消'])
    await Promise.all([text(page.getByTestId('eb'), '这一项暂时无法显示'), btn(page.getByTestId('eb'), '重试').waitFor()])
    assert.equal(await page.getByRole('status', { name: '正在载入…' }).count(), 2)
    await text(page, /^正在载入… [1-9]\d* 秒$/)

    // 2. Nested providers (inner > outer > zhCN) + explicit undefined does not clobber outer
    await page.evaluate(() => {
      const { h, u, added } = window.__l
      const { useState } = window.React
      window.mount(h(function Nested() {
        const [open, setOpen] = useState(true)
        return h(u.TavernUIProvider, {
          locale: { cancel: 'Outer Cancel', retry: 'Outer Retry', saveFailed: 'Outer save failed', viewHelp: 'Outer Help', helpLabel: (t) => `Outer ${t}`, errorBoundaryMessage: 'Outer Broken', loading: 'Outer Load', loadingElapsed: (l, s) => `${l} (${s}s)` },
        },
          h('div', { 'data-testid': 'outer' }, h(u.FailureNotice, { message: 'O', onRetry: () => {} })),
          h(u.TavernUIProvider, { locale: { confirm: 'Inner OK', cancel: undefined, retry: 'Inner Retry', loading: 'Inner Load' } },
            h('div', { 'data-testid': 'inner' }, h(u.Alert, { closable: true, onClose: () => {} }, 'I'), ...added()),
            h(u.PromptDialog, { open, title: 'Nested prompt', initialValue: 'x', onSubmit: () => Promise.reject(''), onClose: () => setOpen(false) }),
          ),
        )
      }))
    })

    const nestedPrompt = page.getByRole('dialog', { name: 'Nested prompt' })
    await btn(nestedPrompt, 'Outer Cancel').waitFor()
    await btn(nestedPrompt, 'Inner OK').click()
    await text(nestedPrompt, 'Outer save failed')
    await btn(nestedPrompt, '关闭').click()
    await btn(page.getByTestId('outer'), 'Outer Retry').waitFor()
    const inner = page.getByTestId('inner')
    await Promise.all([
      btns(inner, ['关闭提示', 'Outer Help', 'Outer Sec', 'Outer Row', 'Inner Retry']),
      text(inner, 'Outer Broken'), status(inner, 'Inner Load'), text(inner, /^Inner Load \([1-9]\d*s\)$/),
    ])

    // 3. Explicit per-prop overrides beat provider
    await page.evaluate(() => {
      const { h, u, Boom } = window.__l
      const { useState } = window.React
      window.mount(h(function PropsOverride() {
        const [open, setOpen] = useState(false)
        return h(u.TavernUIProvider, {
          locale: { confirm: 'P OK', cancel: 'P Cancel', close: 'P Close', closeAlert: 'P Dismiss', retry: 'P Retry', confirmAction: () => 'P Add', viewHelp: 'P Tip', helpLabel: () => 'P Help', errorBoundaryMessage: 'P Err', loading: 'P Load', loadingElapsed: (l, s) => `${l} ${s}s` },
        },
          h(u.Alert, { closable: true, closeLabel: 'Own Close', onClose: () => {} }, 'A'),
          h(u.FailureNotice, { message: 'F', retryLabel: 'Own Retry', onRetry: () => {} }),
          h(u.Field, { label: 'Fld', help: 'H', helpLabel: 'Own Field Help' }, h('input')),
          h(u.InlineAdd, { label: 'Entry', confirmLabel: 'Own Add', cancelLabel: 'Own Abort', onConfirm: () => {} }),
          h(u.HelpTip, { label: 'Own Tip' }, 'T'),
          h(u.Section, { title: 'Sec', help: 'H', helpLabel: 'Own Sec Help' }, h(u.SettingRow, { title: 'Row', help: 'H', helpLabel: 'Own Row Help' })),
          h(u.ErrorBoundary, { message: 'Own Fallback', retryLabel: 'Own Recover' }, h(Boom)),
          h(u.PanelSkeleton, { label: 'Syncing', count: 1, elapsedDelayMs: 500 }),
          h('button', { type: 'button', onClick: () => setOpen(true) }, 'open-prop-dlg'),
          h(u.ConfirmDialog, { open, title: 'Prop dialog', confirmLabel: 'Own Confirm', cancelLabel: 'Own Keep', closeLabel: 'Own Exit', onConfirm: () => {}, onClose: () => setOpen(false) }),
        )
      }))
    })

    await Promise.all([
      btns(page, ['Own Close', 'Own Retry', 'Own Field Help', 'Own Tip', 'Own Sec Help', 'Own Row Help', 'Own Recover']),
      text(page, 'Own Fallback'), status(page, 'Syncing'), text(page, /^Syncing [1-9]\d*s$/),
    ])
    await btn(page, 'Entry').click()
    await btns(page, ['Own Add', 'Own Abort'])
    await btn(page, 'open-prop-dlg').click()
    const propDlg = page.getByRole('dialog', { name: 'Prop dialog' })
    await btns(propDlg, ['Own Confirm', 'Own Keep'])
    await btn(propDlg, 'Own Exit').click()

    // 4. Live locale updates propagate in-place without remounting state
    await page.evaluate(() => {
      const { h, u, added } = window.__l
      const { useState } = window.React
      const en = { cancel: 'Cancel', closeAlert: 'Close alert', retry: 'Retry', viewHelp: 'View help', confirmAction: (l) => `Confirm ${l}`, helpLabel: (t) => `${t} help`, errorBoundaryMessage: 'Unavailable', loading: 'Loading...' }
      window.mount(h(function Live() {
        const [lang, setLang] = useState('zh')
        return h(u.TavernUIProvider, { locale: lang === 'en' ? en : undefined },
          h('button', { type: 'button', onClick: () => setLang((v) => (v === 'zh' ? 'en' : 'zh')) }, 'toggle-lang'),
          h(u.Alert, { closable: true, onClose: () => {} }, 'L'),
          h(u.InlineAdd, { label: 'Group', onConfirm: () => {} }),
          ...added({ elapsed: 0 }),
        )
      }))
    })

    await btn(page, 'Group').click()
    const draft = page.getByRole('textbox', { name: 'Group' })
    await draft.fill('keep-me')
    await btn(page, 'toggle-lang').click()
    assert.equal(await draft.inputValue(), 'keep-me')
    await Promise.all([
      btns(page, ['Close alert', 'Confirm Group', 'Cancel', 'View help', 'Sec help', 'Row help', 'Retry']),
      text(page, 'Unavailable'), status(page, 'Loading...'),
    ])
    await btn(page, 'toggle-lang').click()
    await Promise.all([btn(page, '查看说明').waitFor(), text(page, '这一项暂时无法显示'), status(page, '正在载入…')])

    // 5. Isolation across concurrent independent React roots sharing one kit instance
    await page.evaluate(() => window.unmount())
    const bundle = await build({
      stdin: { contents: `import * as React from 'react'; import { flushSync } from 'react-dom'; import { createRoot } from 'react-dom/client'; import * as ui from './kit/dist/index.js'; window.__mr = { React, flushSync, createRoot, ui }`, resolveDir: repoRoot, sourcefile: 'locale-multi-root.js', loader: 'js' },
      bundle: true, write: false, format: 'iife', platform: 'browser', define: { 'process.env.NODE_ENV': '"development"' },
    })
    await page.addScriptTag({ content: bundle.outputFiles[0].text })
    await page.evaluate(() => {
      const { React, flushSync, createRoot, ui } = window.__mr
      const h = React.createElement
      const Boom = () => { throw new Error('x') }
      const [hostA, hostB] = ['root-a', 'root-b'].map((id) => Object.assign(document.createElement('div'), { id }))
      document.body.append(hostA, hostB)
      const [rootA, rootB] = [createRoot(hostA), createRoot(hostB)]
      window.__roots = { hostA, hostB, rootA, rootB }
      const tree = () => h('div', null, h(ui.HelpTip, null, 'H'), h(ui.ErrorBoundary, null, h(Boom)), h(ui.PanelSkeleton, { shape: 'line' }))
      flushSync(() => {
        rootA.render(h(ui.TavernUIProvider, { locale: { viewHelp: 'Root A Help', errorBoundaryMessage: 'Root A Err', retry: 'Root A Retry', loading: 'Root A Load' } }, tree()))
        rootB.render(tree())
      })
    })
    const [rootA, rootB] = [page.locator('#root-a'), page.locator('#root-b')]
    await Promise.all([
      btns(rootA, ['Root A Help', 'Root A Retry']), text(rootA, 'Root A Err'), status(rootA, 'Root A Load'),
      btn(rootB, '查看说明').waitFor(), text(rootB, '这一项暂时无法显示'), status(rootB, '正在载入…'),
    ])
    await page.evaluate(() => window.__mr.flushSync(() => window.__roots.rootA.unmount()))
    await Promise.all([btn(rootB, '查看说明').waitFor(), status(rootB, '正在载入…')])
  } finally {
    await page.evaluate(() => {
      const { hostA, hostB, rootA, rootB } = window.__roots ?? {}
      for (const r of [rootA, rootB]) { try { window.__mr?.flushSync(() => r?.unmount()) } catch {} }
      hostA?.remove(); hostB?.remove()
      delete window.__roots; delete window.__mr; delete window.__l; delete window.__localeMeta
    })
  }
}

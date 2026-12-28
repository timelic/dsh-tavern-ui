import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Icon, iconNames, iconPath, tavernIconNames } from '@dsh-tavern/ui'

const names = [...iconNames, ...tavernIconNames]
assert.equal(new Set(names).size, names.length)
assert.equal(iconPath('constructor'), undefined)
for (const name of names) {
  const tavern = tavernIconNames.includes(name)
  const svg = renderToStaticMarkup(createElement(Icon, { name, size: 18, label: name }))
  assert.ok(svg.includes('aria-label="' + name + '"'))
  assert.ok(svg.includes(tavern ? 'viewBox="0 0 24 24"' : 'viewBox="0 0 16 16"'), name)
  if (tavern) {
    assert.match(svg, /stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/)
    assert.doesNotMatch(svg, /#[0-9a-f]{3}/i)
  } else {
    assert.match(iconPath(name), /^M/)
    assert.ok(svg.includes('d="' + iconPath(name) + '"'), name)
  }
}
assert.notEqual(iconPath('sortAscending'), iconPath('sortDescending'))
assert.match(renderToStaticMarkup(createElement(Icon, { name: 'starFilled' })), /fill="currentColor"/)
console.log('Verified', iconNames.length, 'monochrome and', tavernIconNames.length, 'tavern icons')
for (const name of ['more', 'moreVertical', 'drag']) {
  const svg = renderToStaticMarkup(createElement(Icon, { name }))
  assert.match(svg, /fill="currentColor" stroke="none"/)
  assert.equal(iconPath(name).split('Z').length - 1, name === 'drag' ? 6 : 3)
}

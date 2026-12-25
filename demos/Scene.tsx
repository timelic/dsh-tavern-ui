import React from 'react'

type SceneSpec = {
  sky: [string, string, string]
  orb: { cx: number; cy: number; r: number; fill: string }
  far: string
  near: string
  water: string
  motif: 'lighthouse' | 'harbor' | 'observatory' | 'sail' | 'train' | 'radio' | 'archive' | 'alley'
}

const scenes: SceneSpec[] = [
  {
    sky: ['#f3b39a', '#d7929c', '#5b5680'],
    orb: { cx: 196, cy: 52, r: 24, fill: '#fff3d6' },
    far: '#816582',
    near: '#453654',
    water: '#614a6a',
    motif: 'harbor',
  },
  {
    sky: ['#253b80', '#4f6ec4', '#a8b7e8'],
    orb: { cx: 158, cy: 48, r: 22, fill: '#fff6d8' },
    far: '#3b4e8f',
    near: '#1b264d',
    water: '#2b3d75',
    motif: 'lighthouse',
  },
  {
    sky: ['#141e46', '#2c3e86', '#7b6cb2'],
    orb: { cx: 92, cy: 40, r: 16, fill: '#f4f0ff' },
    far: '#2a2e63',
    near: '#131636',
    water: '#1e2452',
    motif: 'observatory',
  },
  {
    sky: ['#3ca2b8', '#7ac9c7', '#e6f0c9'],
    orb: { cx: 224, cy: 44, r: 20, fill: '#fff9de' },
    far: '#3c7f99',
    near: '#21546b',
    water: '#2b6d87',
    motif: 'sail',
  },
  {
    sky: ['#3e2d5c', '#985675', '#f0a686'],
    orb: { cx: 120, cy: 54, r: 20, fill: '#ffebd2' },
    far: '#5b395c',
    near: '#2c1e36',
    water: '#402945',
    motif: 'train',
  },
  {
    sky: ['#284b7a', '#6a96c7', '#d8e9f5'],
    orb: { cx: 236, cy: 38, r: 18, fill: '#ffffff' },
    far: '#4e6f99',
    near: '#243a59',
    water: '#365278',
    motif: 'radio',
  },
  {
    sky: ['#3c3330', '#8f6249', '#e5b586'],
    orb: { cx: 176, cy: 48, r: 21, fill: '#fff0cf' },
    far: '#5e453b',
    near: '#2e221e',
    water: '#47342c',
    motif: 'archive',
  },
  {
    sky: ['#212946', '#4a4578', '#987eb0'],
    orb: { cx: 112, cy: 46, r: 17, fill: '#f8e9ff' },
    far: '#3a355c',
    near: '#1b1933',
    water: '#292647',
    motif: 'alley',
  },
]

function motifSvg(s: SceneSpec): string {
  switch (s.motif) {
    case 'lighthouse':
      return `<g><path d="M236 136 L243 80 L255 80 L262 136 Z" fill="#f8fafc" opacity="0.92"/><rect x="242" y="72" width="14" height="8" rx="1.5" fill="#1e293b"/><path d="M249 76 L112 44 L112 66 Z" fill="#fef3c7" opacity="0.18"/><circle cx="249" cy="76" r="3" fill="#fef08a"/></g>`
    case 'harbor':
      return `<g fill="${s.near}" opacity="0.9"><rect x="34" y="128" width="96" height="5" rx="1"/><rect x="52" y="133" width="4" height="16"/><rect x="86" y="133" width="4" height="16"/><rect x="116" y="133" width="4" height="16"/><path d="M214 134 L250 134 L244 142 L220 142 Z"/><path d="M232 134 L232 108 L244 128 Z" fill="#fff7ed" opacity="0.82"/></g>`
    case 'observatory':
      return `<g><path d="M204 128 A26 26 0 0 1 256 128 Z" fill="#e2e8f0" opacity="0.86"/><rect x="198" y="126" width="64" height="16" rx="2" fill="${s.near}"/><path d="M226 104 L238 86" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round" opacity="0.85"/></g>`
    case 'sail':
      return `<g><path d="M96 136 L142 136 L134 145 L104 145 Z" fill="${s.near}"/><path d="M118 135 L118 92 L139 131 Z" fill="#ffffff" opacity="0.9"/><path d="M115 135 L115 104 L100 131 Z" fill="#e0f2fe" opacity="0.8"/></g>`
    case 'train':
      return `<g fill="${s.near}"><rect x="0" y="136" width="320" height="5"/><rect x="136" y="121" width="136" height="15" rx="3"/><g fill="#fde68a" opacity="0.85"><rect x="148" y="125" width="14" height="6" rx="1"/><rect x="170" y="125" width="14" height="6" rx="1"/><rect x="192" y="125" width="14" height="6" rx="1"/><rect x="214" y="125" width="14" height="6" rx="1"/><rect x="236" y="125" width="14" height="6" rx="1"/></g></g>`
    case 'radio':
      return `<g><path d="M94 142 L106 80 L118 142" fill="none" stroke="#f8fafc" stroke-width="2.5" opacity="0.85"/><line x1="99" y1="116" x2="113" y2="116" stroke="#f8fafc" stroke-width="1.8" opacity="0.7"/><circle cx="106" cy="78" r="3" fill="#f87171"/><circle cx="106" cy="78" r="10" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.4"/><circle cx="106" cy="78" r="18" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.2"/></g>`
    case 'archive':
      return `<g><rect x="196" y="102" width="76" height="40" rx="2" fill="${s.near}"/><path d="M188 102 L234 80 L280 102 Z" fill="${s.near}"/><g fill="#fde68a" opacity="0.75"><rect x="210" y="112" width="10" height="16" rx="1"/><rect x="229" y="112" width="10" height="16" rx="1"/><rect x="248" y="112" width="10" height="16" rx="1"/></g></g>`
    case 'alley':
      return `<g><rect x="28" y="96" width="54" height="52" rx="2" fill="${s.near}"/><rect x="224" y="90" width="66" height="58" rx="2" fill="${s.near}"/><rect x="44" y="112" width="18" height="20" rx="2" fill="#fde68a" opacity="0.72"/><rect x="242" y="106" width="16" height="16" rx="2" fill="#fde68a" opacity="0.58"/></g>`
  }
}

export function sceneDataUrl(index: number) {
  const s = scenes[((index % scenes.length) + scenes.length) % scenes.length]
  const stars =
    s.motif === 'lighthouse' || s.motif === 'observatory' || s.motif === 'alley'
      ? `<g fill="#fff" opacity="0.55"><circle cx="44" cy="28" r="1.2"/><circle cx="78" cy="18" r="0.9"/><circle cx="128" cy="30" r="1.1"/><circle cx="242" cy="24" r="1.2"/><circle cx="282" cy="38" r="0.9"/></g>`
      : ''
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0%" stop-color="${s.sky[0]}"/><stop offset="60%" stop-color="${s.sky[1]}"/><stop offset="100%" stop-color="${s.sky[2]}"/>` +
    `</linearGradient></defs>` +
    `<rect width="320" height="180" fill="url(#g)"/>` +
    stars +
    `<circle cx="${s.orb.cx}" cy="${s.orb.cy}" r="${s.orb.r * 1.6}" fill="${s.orb.fill}" opacity="0.16"/>` +
    `<circle cx="${s.orb.cx}" cy="${s.orb.cy}" r="${s.orb.r}" fill="${s.orb.fill}" opacity="0.94"/>` +
    `<path d="M0 122 Q72 96 154 116 T320 108 L320 180 L0 180 Z" fill="${s.far}" opacity="0.82"/>` +
    `<path d="M0 138 Q92 126 196 138 T320 130 L320 180 L0 180 Z" fill="${s.water}" opacity="0.9"/>` +
    `<ellipse cx="${s.orb.cx}" cy="152" rx="34" ry="3.2" fill="${s.orb.fill}" opacity="0.22"/>` +
    motifSvg(s) +
    `<path d="M0 156 Q86 144 176 156 T320 148 L320 180 L0 180 Z" fill="${s.near}"/>` +
    `</svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

export default function Scene({ index }: { index: number }) {
  return (
    <img
      src={sceneDataUrl(index)}
      alt=""
      aria-hidden="true"
      draggable={false}
      style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
    />
  )
}

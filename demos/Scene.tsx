import React, { useId } from 'react'

// The same coastline at different times of day, shared by the picker and the home preview.
const palettes = [
  ['#9181b7', '#ffb592', '#fff3b3', '#97668a', '#483659'],
  ['#233981', '#778fee', '#ffb799', '#50589d', '#182650'],
  ['#151947', '#4256a4', '#c995cc', '#484581', '#14183a'],
  ['#509ac4', '#85dcd7', '#ffeab8', '#387e92', '#17495b'],
  ['#7d638f', '#ed8986', '#ffd48a', '#925474', '#412847'],
  ['#7796bc', '#bddeed', '#fff6ea', '#7997b3', '#344d72'],
  ['#536d89', '#89b2b9', '#f8d5ac', '#517785', '#253649'],
  ['#525797', '#b994cc', '#ffd7ce', '#716495', '#322950'],
]
export default function Scene({ index }: { index: number }) {
  const id = useId()
  const [sky, haze, light, ridge, ink] = palettes[index]
  const sun = index % 2 ? 174 : 310
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 520 200"
      preserveAspectRatio="xMidYMid slice"
      width="100%"
      height="100%"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset=".48" stopColor={haze} />
          <stop offset=".69" stopColor={light} />
          <stop offset=".7" stopColor={haze} />
          <stop offset="1" stopColor={ridge} />
        </linearGradient>
      </defs>
      <path fill={`url(#${id})`} d="M0 0h520v200H0z" />
      {Array.from({ length: 48 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 137) % 519}
          cy={(i * i * 13) % 94}
          r={i % 5 === 0 ? 1.25 : 0.6}
          fill="white"
          opacity=".8"
        />
      ))}
      <circle cx={sun} cy="75" r="45" fill="#fffbd6" opacity=".1" />
      <circle cx={sun} cy="75" r="31" fill="#fff7d7" />
      <path
        fill="#fff0db"
        opacity=".4"
        d="M0 57l58 2 19 5 62 4H0zm520-19-98 5-14 4-76 6h188zM80 89l81-6 26 4 48 2zM270 99l66-6 38 6z"
      />
      <path fill={ridge} opacity=".55" d="M0 68l70 28 47-5 75 31 56-9 60 14 71-29 31 3 110-31v70H0z" />
      <path fill={ridge} d="M0 93l57 11 51 20 59 8 46 9H0zm520-9-89 23-37 18-76 14h202z" />
      {Array.from({ length: 25 }, (_, i) => (
        <rect
          key={i}
          x={sun - 32 + ((i * 17) % 54)}
          y={141 + ((i * 11) % 57)}
          width={7 + ((i * 19) % 38)}
          height="1.6"
          rx="1"
          fill="#fff4d9"
          opacity=".65"
        />
      ))}
      <g transform={index % 2 ? '' : 'translate(520 0) scale(-1 1)'}>
        <path fill="#ffe8a1" opacity=".32" d="M343 63L0 119V68z" />
        <path fill={ink} d="M520 93l-42 9-37 25-41 4-19 8-41-2-39 19-5 11-36 16-27 17h287z" />
        <path fill="#fff1d3" d="M338 73h16l8 70h-32z" />
        <path fill={ridge} d="M348 73h6l8 70h-12z" />
        <path
          fill={ink}
          d="M332 70h28v5h-28zm4-14h20v14h-20zm-4 0 14-10 14 10zm13-17h2v10h-2zm-5 46h4v7h-4zm-2 23h4v7h-4zm3 22h6v13h-6z"
        />
        <path fill="#ffdf88" d="M338 58h6v10h-6zm8 0h8v10h-8z" />
        <path fill={ink} d="M357 118l18-12 18 12v21h-36z" />
        <path fill="#ffc476" d="M363 122h5v6h-5zm10 0h5v6h-5zm10 0h5v6h-5z" />
        {[398, 414, 438, 452, 470, 485, 508, 22, 46, 80].map((x, i) => (
          <path
            key={x}
            transform={`translate(${x} ${i > 6 ? 190 : 142 - i * 3}) scale(${0.6 + (i % 4) * 0.27})`}
            fill={ink}
            d="M0-60l-9 23h5l-11 19h7l-13 20h42L8-18h7L4-37h5z"
          />
        ))}
        <path fill={ink} d="M0 160l35 6 24 12 43 6 49 16H0zm112-10h34l-6 6h-22z" />
        <path fill="#fff4dc" d="M130 120v28h-15zm2 7 11 21h-11z" />
        <path
          fill="none"
          stroke={ink}
          strokeWidth="1.7"
          d="M222 54q6-2 10 4 1-6 8-8m5-10q5-1 8 3 2-5 6-6m-45 39q4-2 7 2 2-5 6-5"
        />
      </g>
    </svg>
  )
}

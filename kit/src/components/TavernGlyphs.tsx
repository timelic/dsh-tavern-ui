// Fixed fills on a 24-unit grid. Keep overlapping shapes independent of the host theme.
const paper = '#DDE3E8'
const gray = '#AAB2BF'
const slate = '#6A6F7F'
const ink = '#324350'
const blue = '#4CC3FA'
const gold = '#FBCD2C'
const pink = '#FF7D95'
const green = '#3BCE4A'

export const tavernGlyphs = {
  tavernStatus: () => (
    <>
      <g strokeWidth="4" strokeLinecap="round">
        <path stroke={slate} d="M3.75 18.75A9.5 9.5 0 0 1 3.75 9.25" />
        <path stroke={gray} d="M6.75 6.08A9.5 9.5 0 0 1 14.3 4.78" />
        <path stroke={blue} d="M18.32 6.9A9.5 9.5 0 0 1 20.23 18.75" />
      </g>
      <path fill={slate} d="M10.25 12.62 16.14 8.4c.65-.47 1.41.2.99.92l-3.06 6.6a2.6 2.6 0 1 1-3.82-3.3Z" />
      <circle cx="11.7" cy="14.8" r="1" fill="white" />
    </>
  ),
  sessionSettings: () => (
    <>
      <g fill={slate}>
        {[0, 45, 90, 135].map((angle) => (
          <rect
            key={angle}
            transform={`rotate(${angle} 12 12)`}
            x="9.5"
            y="1"
            width="5"
            height="22"
            rx="1.2"
          />
        ))}
        <circle cx="12" cy="12" r="9" />
      </g>
      <circle cx="12" cy="12" r="6.25" fill={paper} />
      <circle cx="12" cy="12" r="4.25" fill={blue} />
    </>
  ),
  characterCards: () => (
    <>
      <rect x="6" y="2" width="15" height="19" rx="2" transform="rotate(10 13.5 11.5)" fill={gray} />
      <rect x="2" y="4" width="16" height="19" rx="2" fill={gold} />
      <circle cx="10" cy="11" r="3.25" fill="white" />
      <path fill="white" d="M4.5 19c0-2 2.5-3.6 5.5-3.6s5.5 1.6 5.5 3.6a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1Z" />
    </>
  ),
  worldBooks: () => (
    <>
      <path
        fill={slate}
        d="M1 6.75c0-.7.55-1.25 1.25-1.25h19.5c.7 0 1.25.55 1.25 1.25V19c0 .7-.55 1.25-1.25 1.25-3.6 0-6.3.25-8.8 1.53a2.1 2.1 0 0 1-1.9 0c-2.5-1.28-5.2-1.53-8.8-1.53C1.55 20.25 1 19.7 1 19Z"
      />
      <path
        fill={paper}
        d="M3 3.5c0-.7.55-1.25 1.25-1.22C7.2 2.4 9.8 3.04 12 4.64v15c-2.15-1.52-4.85-2.22-7.85-2.35A1.2 1.2 0 0 1 3 16.1Z"
      />
      <path
        fill={blue}
        d="M21 3.5c0-.7-.55-1.25-1.25-1.22C16.8 2.4 14.2 3.04 12 4.64v15c2.15-1.52 4.85-2.22 7.85-2.35A1.2 1.2 0 0 0 21 16.1Z"
      />
      <path
        fill="white"
        d="M16.18 6.55q.32-1.1.64 0c.48 1.85 1.12 2.53 2.62 3.08q.94.37 0 .74c-1.5.55-2.14 1.23-2.62 3.08q-.32 1.1-.64 0c-.48-1.85-1.12-2.53-2.62-3.08q-.94-.37 0-.74c1.5-.55 2.14-1.23 2.62-3.08Z"
      />
    </>
  ),
  presets: () => (
    <>
      <path
        fill={slate}
        d="m2 15 9-4.7a2.2 2.2 0 0 1 2 0l9 4.7a1.35 1.35 0 0 1 0 2.4l-9 4.8a2.2 2.2 0 0 1-2 0l-9-4.8A1.35 1.35 0 0 1 2 15Z"
      />
      <path
        fill={paper}
        d="m2 10.8 9-4.7a2.2 2.2 0 0 1 2 0l9 4.7a1.35 1.35 0 0 1 0 2.4L13 18a2.2 2.2 0 0 1-2 0l-9-4.8a1.35 1.35 0 0 1 0-2.4Z"
      />
      <path
        fill={blue}
        d="m2 6.6 9-4.7a2.2 2.2 0 0 1 2 0l9 4.7a1.35 1.35 0 0 1 0 2.4l-9 4.8a2.2 2.2 0 0 1-2 0L2 9a1.35 1.35 0 0 1 0-2.4Z"
      />
    </>
  ),
  personas: () => (
    <>
      <path fill={slate} d="M10 1.5c3.2 0 5 2.1 5 5.1 0 3.2-2.3 6-5 6s-5-2.8-5-6c0-3 1.8-5.1 5-5.1Z" />
      <path
        fill={slate}
        d="M2.5 21.5c-.85 0-1.5-.6-1.4-1.45.35-3.35 4.15-6.05 8.9-6.05 1.73 0 3.05.28 4.35.8l-2.85 2.85q-.55.55-.72 1.3l-.6 2.55Z"
      />
      <g transform="translate(12 22.35) rotate(45) scale(1.05)">
        <path fill={gold} d="M-2.25-10H2.25V-2.8L.54-.36Q0 .36-.54-.36L-2.25-2.8Z" />
        <path fill={gray} d="M-2.25-11.25v-1.25q0-1.5 1.5-1.5h1.5q1.5 0 1.5 1.5v1.25Z" />
      </g>
    </>
  ),
  guideLibrary: () => (
    <>
      <rect x="3" y="2" width="18" height="20" rx="2" fill={slate} />
      <path fill={paper} d="M7 2h12q2 0 2 2v16q0 2-2 2H7Z" />
      <path fill={pink} d="M13 2h5v9l-2.5-1.8L13 11Z" />
      <path stroke={slate} strokeWidth="2" strokeLinecap="round" d="M10 14h7m-7 3.5h4" />
    </>
  ),
  cardMemory: () => (
    <>
      <rect x="2" y="2" width="16" height="20" rx="2.5" fill={gray} />
      <path d="M6 7h8m-8 4h4" stroke="white" strokeLinecap="round" strokeWidth="2" />
      <circle cx="16.5" cy="16.5" r="6.5" fill={blue} />
      <path
        d="M16.5 13v3.5l2.5 1.5"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  regexLibrary: () => (
    <>
      <rect x="1.5" y="3.5" width="21" height="17" rx="3" fill={slate} />
      <circle cx="6" cy="16" r="2" fill={gold} />
      <path
        stroke={blue}
        strokeWidth="2.4"
        strokeLinecap="round"
        d="M14.5 7v9m-3.9-6.75 7.8 4.5m0-4.5-7.8 4.5"
      />
    </>
  ),
  scriptLibrary: () => (
    <>
      <rect x="4" y="2" width="17" height="20" rx="2.5" fill={gold} />
      <path stroke={slate} strokeWidth="2.5" strokeLinecap="round" d="M2.5 7H6m-3.5 5H6m-3.5 5H6" />
      <path fill="white" d="M10 8.6q0-1.45 1.3-.75l6.1 3.4q1.3.75 0 1.5l-6.1 3.4Q10 16.85 10 15.4Z" />
    </>
  ),
  skillLibrary: () => (
    <>
      <rect x="2" y="2" width="16" height="20" rx="2.5" fill={gray} />
      <path d="M6 7h8m-8 4h4" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <path
        fill={gold}
        d="M16 10q.5-1.6 1 0c.8 3.5 2 4.7 5.5 5.5q1.6.5 0 1c-3.5.8-4.7 2-5.5 5.5q-.5 1.6-1 0c-.8-3.5-2-4.7-5.5-5.5q-1.6-.5 0-1c3.5-.8 4.7-2 5.5-5.5Z"
      />
      <path fill={pink} d="M8 15q.5 3 3 3.5Q8.5 19 8 22q-.5-3-3-3.5Q7.5 18 8 15Z" />
    </>
  ),
  stageSettings: () => (
    <>
      <rect x="1" y="2.5" width="22" height="17" rx="2.5" fill={slate} />
      <path d="M6 7v8m6-8v8m6-8v8" stroke={paper} strokeWidth="2" strokeLinecap="round" />
      <circle cx="6" cy="10" r="2.5" fill={blue} />
      <circle cx="12" cy="14" r="2.5" fill={gold} />
      <circle cx="18" cy="8" r="2.5" fill={pink} />
      <rect x="6" y="20.5" width="12" height="2" rx="1" fill={slate} />
    </>
  ),
  stageAssets: () => (
    <>
      <rect x="3" y="3" width="18" height="16" rx="2" fill={paper} />
      <circle cx="15.5" cy="7.5" r="2.5" fill={gold} />
      <path fill={green} d="m3 14 5.3-6q.7-.8 1.4 0l5.3 6 3-3 3 3v4H3Z" />
      <path fill={slate} d="M1 13h6l2 3h6l2-3h6v7q0 2-2 2H3q-2 0-2-2Z" />
    </>
  ),
  stageEngine: () => (
    <>
      <path
        stroke={gray}
        strokeWidth="2.4"
        strokeLinecap="round"
        d="M7 2v20M12 2v20M17 2v20M2 7h20M2 12h20M2 17h20"
      />
      <rect x="4" y="4" width="16" height="16" rx="2.5" fill={slate} />
      <path fill={gold} d="M13 5.8 7.5 13h4L10 18.2l6.5-8h-4Z" />
    </>
  ),
  fateDice: () => (
    <>
      <path
        fill={blue}
        d="M11 1.32a2 2 0 0 1 2 0l8 4.6a2 2 0 0 1 1 1.74v8.68a2 2 0 0 1-1 1.74l-8 4.6a2 2 0 0 1-2 0l-8-4.6a2 2 0 0 1-1-1.74V7.66a2 2 0 0 1 1-1.74Z"
      />
      <path
        fill="#0077FA"
        d="M2 16.34 6.5 15h11l4.5 1.34a2 2 0 0 1-1 1.74l-8 4.6a2 2 0 0 1-2 0l-8-4.6a2 2 0 0 1-1-1.74Z"
      />
      <path fill="white" opacity=".30" d="m2.4 6.45 9.6-.95 9.6.95L17.5 15 12 22.95 6.5 15Z" />
      <path fill={blue} d="m12 5.5 5.5 9.5h-11Z" />
      <path
        stroke="white"
        strokeWidth="1.05"
        strokeLinejoin="round"
        d="M12 1.1v4.4M2.4 6.45 12 5.5l9.6.95M12 5.5 6.5 15h11Zm-9.7 11.6L6.5 15l5.5 7.6 5.5-7.6 4.2 2.1"
      />
    </>
  ),
  narrativeDamper: () => (
    <>
      <g transform="rotate(26 12 12)">
        <rect x="9.5" y="2" width="5" height="20" rx="1" fill={gray} />
        <path stroke={slate} strokeWidth="2.8" strokeLinecap="round" d="M6.5 2.6h11m-10 18.8h9" />
        <path stroke={pink} strokeWidth="3.1" strokeLinecap="round" d="M5.5 7.7 18.5 5.4m-13 6.7 13-2.3" />
        <path fill={gray} d="M6 14h12v2.5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 6 16.5Z" />
        <rect x="4.75" y="13" width="14.5" height="3.25" rx="1.5" fill={slate} />
      </g>
    </>
  ),
  plotCompass: () => (
    <>
      <circle cx="12" cy="12" r="10.5" fill={slate} />
      <circle cx="12" cy="12" r="8" fill={paper} />
      <path fill={pink} d="m9 9 8.4-3.25q1.35-.5.85.85L15 15Z" />
      <path fill={ink} d="m15 15-8.4 3.25q-1.35.5-.85-.85L9 9Z" />
      <circle cx="12" cy="12" r="1.65" fill="white" />
    </>
  ),
  storyDirector: () => (
    <>
      <path fill={slate} d="M2 9h20v10.5a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 19.5Z" />
      <g transform="rotate(-12 2 9)">
        <path fill={gray} d="M2 9V6.5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2V9Z" />
        <path fill={paper} d="M5 4.5h3.5L11 9H7.5Zm8 0h3.5L19 9h-3.5Z" />
      </g>
      <path fill={gold} d="M10 12q-.9-.5-.9.6v5.8q0 1.1.9.6l5.6-2.95q.95-.55 0-1.1Z" />
    </>
  ),
  whiteGlove: () => (
    <>
      <circle cx="12" cy="12" r="11" fill={blue} />
      <path
        fill="white"
        d="m8.6 18-4.1-6.1c-1-1.6.9-2.9 2.1-1.6L8 11.8V6.6a1.05 1.05 0 0 1 2.1 0v3a.35.35 0 0 0 .7 0V4.9a1.1 1.1 0 0 1 2.2 0v4.7a.35.35 0 0 0 .7 0V6a1.05 1.05 0 0 1 2.1 0v4.4a.35.35 0 0 0 .7 0V8.6a1 1 0 0 1 2 0V13c0 2-.8 3.3-2 5Z"
      />
      <rect x="8" y="18" width="9" height="3" rx="1" fill={ink} />
    </>
  ),
  importExport: () => (
    <>
      <path fill={gray} d="M1 16.5 3.3 12a1.8 1.8 0 0 1 1.6-1h14.2a1.8 1.8 0 0 1 1.6 1l2.3 4.5V19H1Z" />
      <path fill={paper} d="M3.5 16.5 5 13h14l1.5 3.5V20h-17Z" />
      <path
        fill={slate}
        d="M1 16h6.3q.8 0 1.2.7l.6 1q.3.55 1 .55h3.8q.7 0 1-.55l.6-1q.4-.7 1.2-.7H23v3.5a2.5 2.5 0 0 1-2.5 2.5h-17A2.5 2.5 0 0 1 1 19.5Z"
      />
      <g strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path stroke={blue} d="M7 12V3L3.5 6.5M7 3l3.5 3.5" />
        <path stroke={pink} d="M17 3v9l-3.5-3.5M17 12l3.5-3.5" />
      </g>
    </>
  ),
  files: () => (
    <>
      <path fill="#F0B114" d="M1 5.5A2.5 2.5 0 0 1 3.5 3h5q1 0 1.7.7l2 2H20.5A2.5 2.5 0 0 1 23 8.2V17H1Z" />
      <rect x="3" y="8" width="18" height="9" rx="1" fill="white" />
      <path fill={gold} d="M1 10h22v8.5a2.5 2.5 0 0 1-2.5 2.5h-17A2.5 2.5 0 0 1 1 18.5Z" />
      <rect x="4" y="14" width="7" height="2.5" rx="1.25" fill="white" />
    </>
  ),
  cardScripts: () => (
    <>
      <path
        fill={slate}
        d="M3 4a2.5 2.5 0 0 1 2.5-2.5H14l7 7V20a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 20Z"
      />
      <path fill={blue} d="M14 1.5v5a2 2 0 0 0 2 2h5Z" />
      <path
        d="m10.6 9-1.7 10m6-10-1.7 10M7.4 12h9.8m-10.5 4h9.8"
        stroke="white"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </>
  ),
  attachmentPreview: () => (
    <>
      <path fill={slate} d="M1 5a2 2 0 0 1 2-2h5q1 0 1.7.7l1.6 1.6H18a2 2 0 0 1 2 2V21H3a2 2 0 0 1-2-2Z" />
      <rect x="3" y="7.5" width="15" height="10" rx="1" fill={paper} />
      <path
        fill={blue}
        d="M4.6 11.4A2 2 0 0 1 6.5 10h15q2 0 1.4 2l-2.3 7.5A2.1 2.1 0 0 1 18.5 21H2.75q-1.25 0-.85-1.2Z"
      />
      <path
        fill="white"
        fillRule="evenodd"
        d="M7 15.5q5.5-6.6 11 0-5.5 6.6-11 0Zm7.25 0a1.75 1.75 0 1 0-3.5 0 1.75 1.75 0 1 0 3.5 0Z"
      />
    </>
  ),
  sideChat: () => (
    <>
      <path
        fill={blue}
        d="M1 6a3.5 3.5 0 0 1 3.5-3.5h10A3.5 3.5 0 0 1 18 6v6a3.5 3.5 0 0 1-3.5 3.5H9l-4 3q-1 .7-1-.6v-2.44A3.5 3.5 0 0 1 1 12Z"
      />
      <path
        fill={slate}
        d="M10 12a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v4.5a3 3 0 0 1-2.5 2.96v2.1q0 1.1-1 .5l-3.5-2.56h-3a3 3 0 0 1-3-3Z"
      />
      <path stroke="white" strokeLinecap="round" strokeWidth="2" d="M5 7h6m3 7.25h5" />
    </>
  ),
  clueCollection: () => (
    <>
      <rect x="2" y="2" width="16" height="19.5" rx="2.5" fill={gray} />
      <path fill={paper} d="M4 2h11.5A2.5 2.5 0 0 1 18 4.5V19H4a2 2 0 0 0-2 2V4a2 2 0 0 1 2-2Z" />
      <path fill={pink} d="M5 2h5v8L7.5 8.25 5 10Z" />
      <path stroke={slate} strokeWidth="3.3" strokeLinecap="round" d="m18.5 18 3.3 3.3" />
      <circle cx="15" cy="14.5" r="6.5" fill={slate} />
      <circle cx="15" cy="14.5" r="3.8" fill="white" />
    </>
  ),
  appearance: () => (
    <>
      <path
        fill={slate}
        d="M12 1.5C5.9 1.5 1 6.2 1 12c0 5.9 4.65 10.5 10.4 10.5 2.62 0 3.68-1.98 2.7-4.1-.93-2.03.41-3.65 2.45-3.65H19c2.58 0 4-1.62 4-4.1C23 5.65 17.66 1.5 12 1.5Z"
      />
      <circle cx="6.1" cy="13.8" r="2.1" fill="white" />
      <circle cx="7.7" cy="8" r="2.1" fill={blue} />
      <circle cx="13.2" cy="6.35" r="2.1" fill={pink} />
      <circle cx="18" cy="9.7" r="2.1" fill={gold} />
    </>
  ),
}
export type TavernIconName = keyof typeof tavernGlyphs
export const tavernIconNames = Object.keys(tavernGlyphs) as TavernIconName[]

# Host Export Manifest Fixture (`DSH 0.3.0-rc.4`)

`dsh-primitives-0.3.0-rc.4.json` records the offline runtime export surface of the official
`@deepseek-ai/dsh-client-ui-primitives@0.3.0-rc.4` browser bundle (`lib/client.js`), matching
the `@seekbuddy/dsh-ui@0.3.0` mirror baseline used by `@dsh-tavern/ui`.

`tests/host.mjs` and `tests/host-integration.mjs` filter real `@seekbuddy/dsh-ui` and
`@seekbuddy/dsh-ui/icons` exports through this manifest into a frozen null-prototype object
(no permissive `Proxy` fallback and no handwritten DOM stubs). Any export absent from the
manifest resolves to `undefined`, so missing upstream symbols fail contract and render checks
immediately.

## Refreshing the Manifest

To regenerate `dsh-primitives-<version>.json` for a new DSH baseline without running lifecycle
scripts:

1. Download the official package tarball with `npm pack --ignore-scripts @deepseek-ai/dsh-client-ui-primitives@<version>` and unpack `package/lib/client.js`.
2. Locate the main `window.__ModuleLoader__.load({ id: "@deepseek-ai/dsh-client-ui-primitives", ... })` block (excluding sub-chunks with a `chunk:` field).
3. Extract sorted `exports.<Name>=` / `Object.defineProperty(exports, "<Name>", ...)` symbol names and non-relative `require("...")` peer IDs into the JSON schema (`package`, `version`, `entry`, `extraction`, `peerRequires`, `exportCount`, `exports`).

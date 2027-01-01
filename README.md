# PI WEB Pendant Theme

A [Pendant](https://pendant.run/)-inspired theme pack for [PI WEB](https://pi-web.dev/) with retro 8-bit aesthetics: sharp corners, flat surfaces, a subtle pixel grid, Source Sans 3 body font, and Press Start 2P pixel accents on section headers.

Version 0.7.x requires **PI WEB >=1.202610.9** for declarative themes and
supported styling hooks. Themes are discovered without running JavaScript,
so the configured default palette can load with the initial page. All saved
`pendant:*` theme and Auto pair IDs are preserved. Browser API v5 is used only
for command logos. Use 0.5.0 for earlier CSS-first v5 hosts or 0.4.0 for v4 hosts.
See [compatibility checks and limits](./docs/compatibility.md) for the 1.202612.6
assessment and [visual review](./review/README.md) for the browser harness.

**New in 0.7.2:** All four sci-fi themes now frost navigation, Files, plugin panels and queued messages. Popups stay opaque.
[See desktop and mobile previews](https://github.com/CompN3rd/pi-web-pendant-theme/blob/v0.7.2/review/workspace/preview.png) or [choose a scene](#themes).

## Command logos

When a Pendant theme is active, bash tool cards (`tool-execution-view` →
`section.tool-card`) get an unobtrusive brand logo in their title, matching
the first token of the command to a [Simple Icons](https://simpleicons.org/)
slug — the same idea as the Pendant VS Code extension.

- **247 commands** mapped across git, shells, every major language/runtime,
  package managers, build tools, test runners, linters, bundlers,
  containers, Kubernetes, IaC, clouds, databases, and observability tools.
- **124 brand icons** (Simple Icons, CC0) + **13 hand-crafted generic glyphs**
  (`symbol:search`, `symbol:cloud`, `symbol:hammer`, `symbol:terminal`, …)
  for commands with no brand mark.
- The `bash` tool title is visually replaced with the tool's name (`Git`,
  `uv`, `PDM`, `Python`, `PyPI`, `Rust`, `Docker`, …); generic glyphs keep
  `bash`.
- `cd <dir> && <cmd>` / `cd <dir>; <cmd>` prefixes are stripped, so
  `cd ~/repo && git push` shows the Git logo.
- **Pendant Dark** and **Pendant Light** use each brand's official hex;
  all other themes desaturate logos to `--pi-text-secondary`
  so they stay on-palette.
- Fully gated behind the Pendant theme toggle: switching to a stock theme
  strips every logo and restores the original `bash` title.

The mapping + icon path data live in [`logos/manifest.json`](./logos/manifest.json)
(`commandToSlug`, `brands`, `symbols`). Brand icons are CC0 (Simple Icons);
the generic `symbol:*` glyphs are MIT-licensed part of this plugin. Brand
logos are trademarks of their owners and are used here only to identify
tools the agent is running.

## Themes

To change the background, open **Settings → Appearance → Theme**, choose a
scene under **This browser**, then **Save for this browser**. Each scene is a
separate dark theme with a matching accent. Select any classic palette to
remove the wallpaper. Auto still switches between Pendant Dark and Light.

| Theme | Description |
|---|---|
| **Pendant Dark** | Original dark palette (blue accent, green success, red danger) |
| **Pendant Light** | Light variant |
| **Amber CRT** | Pitch black bg, warm amber glow — old monochrome terminal |
| **Green Phosphor** | Deep black bg, classic matrix green — green-screen retro |
| **Cyan/Teal** | Near-black bg, cool cyan accents — modern-retro hybrid |
| **Nearly Monochrome** | Pure grayscale — every accent is a different shade of gray |
| **Muted Everything** | Desaturated hints at ~5–10% saturation |
| **Pendant · Ice Orbit** | Cyan, ringed planet and alpine lake |
| **Pendant · Neon District** | Pink, city lights and a striped sunset |
| **Pendant · Desert Relay** | Amber, radio telescopes and red mesas |
| **Pendant · Black Eclipse** | Silver eclipse over lunar peaks, monochrome UI and softly colored syntax |

The four original 480×270 pixel landscapes ship locally in `styles/`.
Messages, notifications, code previews and the composer use a dark tint and
backdrop blur. The entire navigation pane (Machines, Projects, Workspaces and
Sessions) and every workspace panel, including Files and third-party plugins,
use one frosted layer per pane. Empty chat space keeps the artwork sharp.
Autocomplete, menus and dialogs use solid surfaces to prevent overlapping
text. Browsers that report reduced transparency or forced colors hide the
wallpaper.

All themes share structural CSS in `styles/pendant.css`, with separate palette
files in `styles/`. The refinement uses semantic font/chat/syntax properties,
readable prose, targeted pixel headings, and visible tool-status glyphs. PI WEB
owns stylesheet adoption and removal across the
document and participating shadow roots. Command logos still use a private
DOM adapter; no browser prototypes are patched.

Fonts are bundled as WOFF2/TTF (no external requests):
- **Source Sans 3** (variable) — body text
- **Source Code Pro** (variable) — code
- **Press Start 2P** — section header arcade kickers

## Installation

### Via PI WEB (recommended)

On the target machine, open **Settings → Pi packages**, enter
`npm:@compn3rd/pi-web-pendant-theme`, and choose **Install**. Then open
**Settings → PI WEB plugins** and enable **Pendant** if needed. Installing the
package and enabling its web integration are separate steps.

### Via Pi CLI

```bash
pi install -g @compn3rd/pi-web-pendant-theme
```

Then reload the PI WEB browser tab and select a Pendant theme from the theme picker
(gear icon or action palette). After a PI WEB upgrade, install a matching
plugin version and hard-reload the tab. An enabled plugin with no themes may
have been rejected during browser loading: check the browser console for an
unsupported API version error. This browser-only plugin needs no daemon restart.

### Session extension load errors

This is a browser-only plugin. Its `package.json` declares `pi.extensions: []`
separately from `piWeb.plugins` so Pi does not try to import the package root
as a session extension. If a new session reports `Failed to load extension:
Cannot find module` pointing at this package directory, update the package to
include that manifest and open a new session. No daemon restart is required.

### Manual

Clone or symlink into `~/.pi-web/plugins/pendant/`:

```bash
mkdir -p ~/.pi-web/plugins
git clone https://github.com/CompN3rd/pi-web-pendant-theme.git ~/.pi-web/plugins/pendant
```

Hard-reload the PI WEB browser tab.

## Fonts & assets

| File | License |
|---|---|
| `fonts/SourceSans3VF-*` | [SIL OFL 1.1](https://github.com/adobe-fonts/source-sans/blob/release/LICENSE.md) |
| `fonts/SourceCodeVF-*` | [SIL OFL 1.1](https://github.com/adobe-fonts/source-code-pro/blob/release/LICENSE.md) |
| `fonts/PressStart2P-Regular.ttf` | [SIL OFL 1.1](https://github.com/googlefonts/PressStart2P/blob/main/LICENSE) |
| `logos/manifest.json` brand icons | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) — from [Simple Icons](https://simpleicons.org/) |
| `logos/manifest.json` `symbol:*` glyphs | MIT (this plugin) |

## Development

```bash
git clone https://github.com/CompN3rd/pi-web-pendant-theme.git
cd pi-web-pendant-theme
# edit pi-web-plugin.js, then symlink for live testing:
ln -s "$PWD" ~/.pi-web/plugins/pendant
# hard-reload browser
```

### Tests

```bash
npm test    # parser, command-logo layout, and PI WEB browser-v5 package contracts
npm run verify:parser
npm run test:hints -- review/hints # offline Chromium screenshots; see docs/compatibility.md
npm run test:visual -- refinement --profile refinement  # requires a built current PI WEB checkout
npm run review:render              # regenerate comparisons from both capture sets
```

The source-contract tests check fixed logo sizing, SVG containment, PI WEB API
version, required browser metadata, and module-relative asset URLs. They do not
compute browser layout or load the package in PI WEB. Computed dimensions,
responsive widths, DOM injection/re-render behavior, and theme transitions still
are checked by the real-browser visual harness as well. See `review/README.md`
for prerequisites and the remaining coverage boundaries.

### Rebuilding the icon manifest

`logos/manifest.json` is generated from `simple-icons` (CC0) plus hand-crafted
`symbol:*` glyphs. To regenerate after bumping the Simple Icons set:

```bash
node scripts/build-manifest.js
```

## Publishing

See [publishing setup and release steps](./docs/publishing.md). GitHub Actions
checks stable version tags and publishes the verified tarball with npm trusted
publishing (OIDC) and provenance, without stored npm tokens.

## Community discovery

This package declares `piWeb.plugins` and the `pi-web.dev-plugin`, `pi-package`,
and `pi-web-plugin` npm keywords required by the
[PI WEB community directory](https://pi-web.dev/community-plugins). No separate
registration or submission is needed. Discovery requires publishing a new public
npm version containing this metadata; npm search indexing may take time. Source
changes alone do not update the directory. The compatibility and installation
requirements above still apply.

## License

MIT — plugin code and the `symbol:*` generic glyphs. Fonts have their own
OFL licenses (see above). Brand icons in `logos/manifest.json` are CC0 from
Simple Icons; the brand marks themselves are trademarks of their owners,
used here only to identify which tool the agent is running.

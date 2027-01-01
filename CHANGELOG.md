# Changelog

## 0.7.2 — 2027-01-01

- Extend the 8px frost to navigation, Files and all workspace plugin panels
  across the four wallpaper themes. Keep unused chat space sharp.
- Protect notifications, queued prompts, extension dialogs, question controls,
  status text and loading messages from distracting wallpaper details.
- Give autocomplete, shortcut choices and sticky controls solid backgrounds
  while preserving the dimmed view behind Settings.
- Expand browser checks to cover full navigation lists, an open file in each
  scene, Code Review and transient controls on PI WEB 1.202612.6.

## 0.7.1 — 2027-01-01

- Improve readability in all four wallpaper themes with 8px backdrop blur and
  a dark tint behind messages, code previews and the composer.
- Shade navigation and file rows while keeping artwork brighter and sharp in
  empty areas. Classic palettes and syntax colors are unchanged.

## 0.7.0 — 2027-01-01

- Add four selectable pixel-art themes: Ice Orbit, Neon District, Desert Relay
  and Black Eclipse. All artwork is original and bundled locally.
- Show the landscape through translucent panels while keeping menus and dialogs
  solid. Hide the image in forced colors and reduced transparency modes.
- Keep Black Eclipse monochrome outside code, with softly colored syntax tokens.
- Preserve the seven classic palettes and Auto. Verify desktop and mobile layouts
  on PI WEB 1.202612.6.

## 0.6.2 — 2026-12-14

- Improve composer hint contrast in every palette and use accent-filled keys
  for PI WEB 1.202612.4 shortcut badges and the panel prefix. No minimum host
  version change.

## 0.6.1 — 2026-11-08

- Match the loading screen to each palette on PI WEB 1.202611.1 and newer,
  including Auto light/dark switching. Development deployments keep PI WEB's
  purple loading mark. The minimum supported PI WEB version is unchanged.
- Place the selected navigation-row accent on the leading edge in RTL layouts.
- Verify all palettes, theme switching, responsive layouts, fonts, focus,
  terminal input, and command-logo cleanup against PI WEB 1.202611.1 in Chromium.
  Extend the isolated browser harness to check startup colours and RTL accents.

## 0.6.0 — 2026-11-01

- Require PI WEB >=1.202610.9. Move all seven themes and the Auto pair to
  declarative package metadata for early palette loading without deprecated
  runtime registrations; preserve existing selection IDs.
- Use supported conversation-body, navigation-current, and composer context
  hooks instead of private selectors. Keep the command-logo adapter separate.
- Add static catalog regression tests and tag-based GitHub Actions publication
  with isolated npm OIDC authentication, provenance, and verified tarballs.
- Verify the release against PI WEB 1.202610.9 in Chromium: all palettes,
  Auto switching, stock restoration, responsive layouts, and logo lifecycle.
  Update the visual harness for lazy theme catalog discovery.

## 0.5.0 — 2026-10-22

### Breaking compatibility change

This release requires PI WEB browser API v5 **with CSS stylesheet contributions
and `stylesheet-integration` v1**, verified against upstream `4c31ebc8`
(1.202610.6). API v5 alone is not sufficient. Older v4 hosts should stay on
version 0.4.0.

### Migration and refinement

- Require browser API v5 with stylesheet-integration v1 (early v5 hosts lack
  CSS-first themes). Keep 0.4.0 for older hosts.
- Move seven palettes and shared structural styling into host-managed CSS files.
- Remove global attachShadow/adoptedStyleSheets patches; isolate logo DOM
  discovery and clean up observers and timers on theme changes/disposal.
- Add reproducible isolated real-browser captures and logo lifecycle checks.
- Refine desktop proportions, semantic typography, conversation/activity surfaces
  and syntax colours; retain square controls and targeted pixel section labels.
- Restore visible tool-status glyphs, remove blanket font/image overrides and
  improve muted text contrast across the experimental palettes.
- Add 126 bounded palette contrast checks and a 19-view comparison gallery.
- Require explicit visual-review destinations and expected profiles; report
  transport failures without hiding runtime or non-resource console errors.

### Upgrading

Update the package on a compatible host and hard-reload the PI WEB browser tab.
No web-process or session-daemon restart is required.

## 0.4.0

### Breaking compatibility change

- Target PI WEB browser plugin API v4. Verified against PI WEB 1.202609.1.
- Older hosts using browser API v2 should stay on version 0.3.0.

### Fixes

- Explicitly declare `pi.extensions: []` so Pi does not try to load this
  browser-only package as a session extension.

### Release checks

- Update browser plugin contract tests for API v4 and the empty Pi extension manifest.
- Run tests and inline-parser synchronization checks automatically before npm publishing.
- Verify all seven themes at desktop and mobile widths, font and logo asset
  delivery, command-logo updates, and cleanup when returning to a stock theme
  against the running PI WEB 1.202609.1 package.

### Upgrading

Update the package and hard-reload the PI WEB browser tab. No pi-web process or
session-daemon restart is required. Open a new session if an existing session
reported the package-root extension load error.

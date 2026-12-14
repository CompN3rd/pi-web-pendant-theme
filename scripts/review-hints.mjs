// Offline visual regression fixture. Only reads Git objects, never the running PI WEB.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const repo = fileURLToPath(new URL('../', import.meta.url));
const host = resolve(process.env.PI_WEB_SOURCE ?? join(repo, '../pi-web'));
const revision = '57a48a4b2373682e8ab6f5a01332abaefe7752fb'; // 1.202612.4
const output = resolve(process.argv[2] ?? join(repo, 'review/hints'));
const read = path => readFile(join(repo, path), 'utf8');
function upstream(path) {
  const source = execFileSync('git', ['-C', host, 'show', `${revision}:src/client/src/${path}.ts`], { encoding: 'utf8' });
  const css = source.match(/css`([^`]+)`/)?.[1];
  assert(css && !css.includes('${'), `Expected static Lit CSS: ${path}`);
  return css;
}
const css = {
  badge: upstream('components/ui/ShortcutHint'),
  panel: upstream('components/ui/ShortcutHints'),
  editor: upstream('theme/base/promptEditorIntegrationStyles'),
};
const { themes } = JSON.parse(await read('package.json')).piWeb.plugins.find(p => p.id === 'pendant');
let shared = await read('styles/pendant.css');
for (const [, path] of shared.matchAll(/url\("\.\.\/(fonts\/[^"/]+)"\)/g)) {
  const data = await readFile(join(repo, path), 'base64');
  shared = shared.replace(`../${path}`, `data:font/${path.split('.').pop()};base64,${data}`);
}
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 840, height: 456 }, offline: true });
  console.log(`Chromium ${browser.version()} · PI WEB ${revision.slice(0, 8)}`);
  for (const { id, name } of themes) {
    const palette = await read(`styles/${id}.css`);
    await page.setContent(`<style>${palette}\n${shared}</style><style>
      body { margin: 0; background: var(--pi-bg); color: var(--pi-text); }
      pi-web-app { display: block; min-height: 100vh; }
    </style><pi-web-app></pi-web-app>`);
    const result = await page.evaluate(async ({ css, shared, name }) => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(shared);
      function mount(host, style, html, themed = false) {
        const root = host.attachShadow({ mode: 'open' });
        root.innerHTML = `<style>${style}</style>${html}`;
        if (themed) root.adoptedStyleSheets = [sheet];
        return root;
      }
      const items = [['M','Machines'], ['P','Projects'], ['W','Workspaces'], ['S','Sessions']];
      const app = mount(document.querySelector('pi-web-app'), `
        :host { box-sizing: border-box; padding: 40px 84px; }
        header { display:flex; align-items:center; justify-content:space-between; margin-bottom:40px; font-size:26px; font-weight:600; }
        small { font: 10px 'Pendant Press Start 2P'; color:var(--pi-accent); }
        nav { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; }
        button { position:relative; background:var(--pi-surface); border:1px solid var(--pi-border); color:var(--pi-text); font:600 16px var(--pi-font); padding:24px 16px; }
        prompt-editor { position:absolute; inset: auto 84px 20px; border:1px solid var(--pi-border); }
      `, `<header>${name}<small>SHORTCUTS</small></header>
        <nav>${items.map(([, title]) => `<button>${title}<shortcut-hint></shortcut-hint></button>`).join('')}</nav>
        <shortcut-hints></shortcut-hints><prompt-editor></prompt-editor>`, true);
      // PI WEB adopts theme sheets in the parent and editor, not in shortcut roots.
      const badges = [...app.querySelectorAll('shortcut-hint')].map((host, i) =>
        mount(host, css.badge, `<kbd aria-hidden="true" dir="ltr">${items[i][0]}</kbd>`).querySelector('kbd'));
      const panel = mount(app.querySelector('shortcut-hints'), css.panel, `<div role="status"><section>
        <kbd dir="ltr">W</kbd><ul>${items.map(([key,title]) => `<li><kbd dir="ltr">${key}</kbd><span>Focus ${title}</span></li>`).join('')}</ul>
      </section></div>`);
      // Supply CodeMirror's box model without loading the editor runtime.
      const editor = mount(app.querySelector('prompt-editor'), `.cm-content { box-sizing: border-box; }\n${css.editor}`, `<div class="markdown-editor"><div class="cm-editor"><div class="cm-scroller">
        <div class="cm-content" data-empty data-placeholder="Write a message…"><br></div>
      </div></div></div>`, true);
      app.querySelector('nav').getBoundingClientRect(); // Trigger font requests before waiting.
      await document.fonts.ready;
      const fonts = [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family);
      const token = key => {
        const hex = getComputedStyle(document.documentElement).getPropertyValue(`--pi-${key}`).trim();
        return `rgb(${hex.slice(1).match(/../g).map(pair => parseInt(pair,16)).join(', ')})`;
      };
      const pair = el => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor];
      const hint = getComputedStyle(editor.querySelector('.cm-content'), '::before');
      const section = panel.querySelector('section');
      const bounds = section.getBoundingClientRect();
      return {
        fonts,
        active: [...badges, panel.querySelector('section > kbd')].map(pair),
        expected: [token('bg'), token('accent')],
        choices: [...panel.querySelectorAll('li kbd')].map(pair),
        inactive: [token('text'), token('bg')],
        hint: [hint.content, hint.color, getComputedStyle(editor.querySelector('.cm-editor')).backgroundColor],
        expectedHint: ['"Write a message…"', token('muted'), token('bg')],
        gaps: [bounds.top - app.querySelector('nav').getBoundingClientRect().bottom,
          app.querySelector('prompt-editor').getBoundingClientRect().top - bounds.bottom,
          section.clientHeight - section.scrollHeight, innerWidth - document.documentElement.scrollWidth],
      };
    }, { css, shared, name });
    for (const font of ['Source Sans 3', 'Source Code Pro', 'Press Start 2P'])
      assert(result.fonts.some(f => f.includes(font)), `${id}: ${font} not loaded`);
    for (const key of result.active) assert.deepEqual(key, result.expected, `${id}: active key`);
    for (const key of result.choices) assert.deepEqual(key, result.inactive, `${id}: choice`);
    assert.deepEqual(result.hint, result.expectedHint, `${id}: composer hint`);
    assert(result.gaps.every(gap => gap >= 0), `${id}: clipped or overlapping fixture: ${result.gaps}`);
    const path = join(output, `${id}.png`);
    await page.screenshot({ path });
    console.log(`PASS ${path}`);
  }
} finally {
  await browser.close();
}

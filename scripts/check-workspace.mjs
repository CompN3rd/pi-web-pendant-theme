// Chromium checks for wallpaper surfaces in the isolated PI WEB fixture.
import assert from 'node:assert/strict';

export async function checkWorkspaceFrost(page) {
  await checkPaneFrost(page.locator('workspace-panel:visible'));
}

async function checkPaneFrost(locator) {
  const layer = await locator.evaluate(panel => {
    const style = getComputedStyle(panel, '::before');
    return {
      content: style.content, display: style.display, visibility: style.visibility,
      opacity: Number(style.opacity), filter: style.backdropFilter,
      width: parseFloat(style.width), height: parseFloat(style.height),
      left: parseFloat(style.left), top: parseFloat(style.top),
      panelWidth: panel.clientWidth, panelHeight: panel.clientHeight,
    };
  });
  assert(!['none', 'normal'].includes(layer.content) && layer.display !== 'none'
    && layer.visibility === 'visible' && layer.opacity > 0, 'Pane backdrop must be painted');
  assert(parseFloat(/^blur\(([\d.]+)px\)$/.exec(layer.filter)?.[1]) > 0, `Expected positive blur, got ${layer.filter}`);
  // client dimensions round to integer pixels; computed CSS can be fractional.
  assert(layer.left === 0 && layer.top === 0 && layer.width > 0 && layer.height > 0
    && Math.abs(layer.width - layer.panelWidth) < 1 && Math.abs(layer.height - layer.panelHeight) < 1,
    `Backdrop should cover its panel: ${JSON.stringify(layer)}`);
}

// Read the alpha channel regardless of how Chromium serializes color-mix().
function backgroundAlpha(node) {
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.fillStyle = getComputedStyle(node).backgroundColor;
  ctx.fillRect(0, 0, 1, 1);
  return ctx.getImageData(0, 0, 1, 1).data[3];
}

export async function checkOverlays(page, shot) {
  await page.locator('prompt-editor .cm-content').first().click();
  await page.keyboard.type('/');
  const popup = page.locator('[data-ui-context="completions"]');
  await popup.waitFor({timeout:8000});
  await shot('slash-menu');
  assert.equal(await popup.evaluate(backgroundAlpha), 255, 'Slash menu must be solid');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Backspace');

  await page.evaluate(() => document.querySelector('pi-web-app').openSettings('general'));
  try {
    const modal = page.locator('settings-dialog modal-surface');
    await modal.locator('.surface').waitFor();
    assert.equal(await modal.locator('dialog').evaluate(backgroundAlpha), 0, 'Fullscreen wrapper must be transparent');
    const dimmer = await modal.locator('.backdrop').evaluate(backgroundAlpha);
    assert(dimmer > 0 && dimmer < 255, 'Settings should dim, not hide, the workspace');
    assert.equal(await modal.locator('.surface').evaluate(backgroundAlpha), 255, 'Settings content must be solid');
    await shot('orbit-settings');
  } finally {
    await page.evaluate(() => document.querySelector('pi-web-app').closeSettings());
  }
}

export async function checkFullNavigation(page, layout, shot) {
  const mobile = layout === 'mobile';
  if (mobile) await page.locator('.mobile-tabs .navigation-tab').click();
  const nav = page.locator('app-navigation-panel:visible');
  const restore = await nav.evaluateHandle(panel => {
    const {sessions, machines} = panel;
    const names = [
      'Refine the settings panel', 'Compare build artifacts', 'Review the navigation changes',
      'Fix keyboard shortcuts', 'Audit file preview styles', 'Update the release notes',
      'Trace slow startup', 'Test mobile notifications', 'Check the Markdown renderer',
      'Add a dark palette', 'Triage flaky tests', 'Simplify workspace routing',
      'Document the plugin API', 'Verify offline mode', 'Polish the command picker',
      'Investigate scroll position', 'Capture tablet layouts', 'Check focus indicators',
      'Review dependency updates', 'Prepare a staging build', 'Measure bundle size',
    ];
    panel.sessions = [...sessions, ...names.map((name,i) => ({
      ...sessions[0], id:`preview-${i}`, path:`preview-${i}.jsonl`, name, messageCount:3+(i*7)%41,
    }))];
    // Render the actual multi-machine controls without configuring a remote.
    panel.machines = [...machines, {id:'preview', name:'Preview node', kind:'remote', status:'offline'}];
    return () => { panel.sessions = sessions; panel.machines = machines; };
  });
  try {
    const list = nav.locator('session-list .list-body');
    await list.locator('[data-session-id="preview-0"]').waitFor({state:'attached'});
    if (mobile) await nav.locator('machine-list').waitFor();
    await shot(`navigation-full-${layout}`);
    await checkPaneFrost(nav);
    assert(await list.evaluate(n => n.clientHeight > 0 && n.scrollHeight > n.clientHeight), 'Session rows must overflow the list');
    const bulk = nav.locator('session-list .bulk-select-entry').first();
    await bulk.click();
    try {
      await list.evaluate(n => { n.scrollTop = 90; });
      assert.equal(await list.locator('.selection-toolbar').evaluate(backgroundAlpha), 255);
    } finally {
      await list.evaluate(n => { n.scrollTop = 0; });
      await bulk.click();
    }
  } finally {
    await restore.evaluate(fn => fn());
    await restore.dispose();
    if (mobile) await page.locator('.mobile-tabs button[title="Chat"]').click();
  }
}

// Use component inputs only: no prompts are sent and no dialog is answered.
export async function checkTransientSurfaces(page, layout, shot, scrollChat) {
  const chat = page.locator('chat-view');
  const frost = async locator => {
    await locator.waitFor({timeout:5000});
    assert.match(await locator.evaluate(n => getComputedStyle(n).backdropFilter), /^blur\([1-9]/);
  };
  await frost(page.locator('status-bar'));
  const group = chat.locator('details.event-group').last();
  const summary = group.locator(':scope > summary');
  await summary.click();
  try {
    await page.mouse.move(0,0);
    await group.evaluate(n => { n.closest('.chat').scrollTop += n.getBoundingClientRect().top - n.closest('.chat').getBoundingClientRect().top + 24; });
    assert.equal(await summary.evaluate(backgroundAlpha), 255);
  } finally {
    await group.evaluate(n => { n.open = false; });
  }
  // Project only into the transcript, keeping the real inbox and session idle.
  // Reapply on every host render until the capture completes.
  const preview = await page.evaluateHandle(() => {
    const app = document.querySelector('pi-web-app');
    const render = app.renderChatView;
    const queuedMessages = [
      {kind:'steer', text:'Double-check the preview build.'},
      {kind:'followUp', text:'Please review the mobile screenshots next.'},
    ];
    const pendingDialogs = ['one','two'].map(dialogId => ({
      dialogId,kind:'input',title:'Choose a release label',askedAt:new Date().toISOString(),runScoped:false,
    }));
    return async mode => {
      if (mode === 'restore') delete app.renderChatView;
      else app.renderChatView = (state,session) => render.call(app, {
        ...state, ...(mode === 'queue'
          ? {status:{...state.status, isStreaming:true, pendingMessageCount:2, queuedMessages}}
          : {pendingDialogs}),
      }, session);
      app.requestUpdate();
      await app.updateComplete;
    };
  });
  try {
    await preview.evaluate(fn => fn('queue'));
    const queue = chat.locator('.queued-messages').first();
    await frost(queue);
    await scrollChat(true);
    await shot(`queue-${layout}`);
    assert(await queue.isVisible(), 'Queue disappeared during capture');
    await preview.evaluate(fn => fn('dialogs'));
    await frost(chat.locator('extension-dialog-card.open-dialog-card'));
    await frost(chat.locator('.queued-dialogs'));
    await scrollChat(true);
    assert.equal(await chat.locator('.open-dialog-card .ui-transcript-card-header').evaluate(backgroundAlpha),255);
    await shot(`extension-${layout}`);
    assert(await chat.locator('.queued-dialogs').isVisible());
  } finally {
    await preview.evaluate(fn => fn('restore'));
    await preview.dispose();
  }
  const conversation = page.locator('conversation-layout');
  const reset = await conversation.evaluateHandle(n => {
    const {questionActions} = n;
    n.questionActions = {key:'preview',content:'Submit the answers so far?'};
    return () => { n.questionActions = questionActions; };
  });
  try {
    await frost(conversation.locator('.question-mode'));
    await frost(conversation.locator('.question-actions'));
  } finally {
    await reset.evaluate(fn => fn());
    await reset.dispose();
  }
  await scrollChat(true);
  if (layout === 'desktop') {
    await page.keyboard.press('Escape');
    await page.keyboard.press('w');
    const choices = page.locator('shortcut-hints section');
    await choices.waitFor({timeout:4000});
    assert.equal(await choices.evaluate(backgroundAlpha),255);
    await shot('shortcut-choices');
    await page.keyboard.press('Escape');
  }
}

export async function checkNotifications(page, layout, shot) {
  // Supply the preview through the host's provider so every render sees the
  // same item. Never mutate the daemon inbox or patch a shared prototype.
  const restore = await page.evaluateHandle(() => {
    const app = document.querySelector('pi-web-app');
    const original = Object.getOwnPropertyDescriptor(app, 'sessionNotificationGroup');
    const group = {id:'preview', clear:()=>{}, items:[{
      id:'sample', source:'session', severity:'info', scopeLabel:'Pendant preview',
      message:'Auto-trigger enabled', receivedAt:new Date().toISOString(), dismiss:()=>{},
    }]};
    app.sessionNotificationGroup = () => group;
    return async () => {
      if (original) Object.defineProperty(app, 'sessionNotificationGroup', original);
      else delete app.sessionNotificationGroup;
      app.requestUpdate();
      await app.updateComplete;
    };
  });
  try {
    const tray = page.locator('notification-area .notification-tray');
    const render = () => page.evaluate(async () => {
      const app = document.querySelector('pi-web-app');
      app.requestUpdate();
      await app.updateComplete;
      await app.shadowRoot.querySelector('notification-area').updateComplete;
    });
    await render();
    await tray.getByText('Auto-trigger enabled', {exact:true}).waitFor();
    await render();
    assert(await tray.getByText('Auto-trigger enabled', {exact:true}).isVisible());
    assert.match(await tray.evaluate(n => getComputedStyle(n).backdropFilter), /^blur\(/);
    await shot(`notifications-${layout}`);
    const toggle = tray.locator('.notification-toggle');
    await toggle.click({timeout:4000});
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    await shot(`notifications-${layout}-collapsed`);
    await toggle.click();
  } finally {
    await restore.evaluate(fn => fn());
    await restore.dispose();
  }
}

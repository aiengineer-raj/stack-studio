/*
 * Runs inside the Stack Studio page in the desktop program only.
 * Connects the page to the desktop File menu through window.stackDesktop
 * (exposed by preload.js) and window.StackStudioHost (defined in the page).
 */
(function () {
  'use strict';
  var bridge = window.stackDesktop;
  var host = window.StackStudioHost;
  if (!bridge || !host) {
    document.title = 'Stack Studio (desktop connection missing)';
    return;
  }

  // No sign-in in the desktop program: open the workspace straight away.
  // No name is passed, so the report's "Prepared by" comes only from the
  // Project tab, never from the Windows login name.
  if (typeof window.onFirebaseAuthChange === 'function') {
    window.onFirebaseAuthChange({ name: '', email: '', desktop: true });
  }

  // The page's Sign out button has no meaning here, and its decorative
  // File/Edit/View row would duplicate the real Windows menu bar
  // (that row only jumps between tabs, which the tab rail already does).
  var style = document.createElement('style');
  style.textContent = '#f-signout{display:none!important}' +
    '#wbmenu{display:none!important}' +
    '.app.classic{grid-template-rows:0 36px minmax(0,1fr) 22px !important}' +
    '@media print{.app.classic{grid-template-rows:auto !important}}';
  document.head.appendChild(style);

  // Tell the main process when the design changes, so it can mark the
  // title with * and ask before closing without saving.
  var lastSig = null;
  setInterval(function () {
    var sig;
    try { sig = host.signature(); } catch (e) { return; }
    if (sig !== lastSig) {
      lastSig = sig;
      bridge.designChanged(sig, host.designName());
    }
  }, 700);

  bridge.onCommand(function (cmd, arg) {
    try {
      if (cmd === 'get-file') {
        bridge.reply(arg, { ok: true, text: host.fileText(), name: host.designName(), sig: host.signature() });
      } else if (cmd === 'open-text') {
        var name = host.openText(arg.text, arg.label);
        lastSig = null;
        bridge.reply(arg.id, { ok: true, name: name, sig: host.signature() });
      } else if (cmd === 'new') {
        host.newDesign();
        lastSig = null;
        bridge.reply(arg, { ok: true, name: host.designName(), sig: host.signature() });
      } else if (cmd === 'run') {
        if (window.__ssRun) window.__ssRun();
      } else if (cmd === 'print') {
        if (window.__ssPrint) window.__ssPrint(); else window.print();
      } else if (cmd === 'word') {
        var b = document.getElementById('f-word');
        if (b) b.click();
      } else if (cmd === 'busy-note') {
        var note = document.getElementById('ss-busy-note');
        if (!note) {
          note = document.createElement('div');
          note.id = 'ss-busy-note';
          note.setAttribute('role', 'status');
          note.style.cssText = 'position:fixed;left:50%;bottom:34px;transform:translateX(-50%);z-index:99999;' +
            'background:#1d3557;color:#fff;padding:9px 16px;border-radius:6px;font:13px Archivo,sans-serif;' +
            'box-shadow:0 4px 14px rgba(0,0,0,.25);max-width:90vw';
          document.body.appendChild(note);
        }
        note.textContent = arg || '';
        note.style.display = arg ? 'block' : 'none';
      } else if (cmd === 'shell-for-cad') {
        bridge.reply(arg, host.shellForCad());
      } else if (cmd === 'engine-version') {
        bridge.reply(arg, { ok: true, version: (window.Engine && window.Engine.ENGINE_VERSION) || '' });
      }
    } catch (err) {
      var id = (arg && arg.id) || arg;
      bridge.reply(id, { ok: false, error: String((err && err.message) || err) });
    }
  });

  bridge.ready();
})();

/*
 * Desktop program only: the start screen and the New design window.
 * Runs inside the Stack Studio page after desktop-host.js.
 *
 *   Start screen   New design (by type), Open design..., Recent designs
 *   New design     name, job number, client, site, prepared/checked by,
 *                  type, start from defaults or from a copy of a saved design,
 *                  Save in: a folder the user chooses (Browse...)
 *
 * The design is created through the page's own code (StackStudioHost and the
 * Project tab's Support type control), so a new design is exactly what the
 * web version gives for the same choices. Folders and files are handled by
 * the main process (main.js); the page only asks.
 */
(function () {
  'use strict';
  var bridge = window.stackDesktop;
  var host = window.StackStudioHost;
  if (!bridge || !host) return;

  var TYPES = [
    { v: 'self', t: 'Self-supported', d: 'Free-standing steel stack on its own foundation' },
    { v: 'structural', t: 'Structure supported', d: 'Stack tied to a lattice tower (square or three-leg)' },
    { v: 'guyed', t: 'Guyed', d: 'Stack held by wire ropes to ground anchors' }
  ];

  function icon(type) {
    var s = '<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    s += '<path d="M8 58h48"/>';
    if (type === 'self') s += '<path d="M28 58V10h8v48"/><path d="M24 58l4-6M40 58l-4-6"/>';
    if (type === 'structural') s += '<path d="M38 58V8h6v50"/><path d="M12 58l6-46h6l6 46"/><path d="M14 44h14M16 30h10M18 18h6"/><path d="M14 44l12-14M16 30l8-12"/><path d="M27 18h11M28 32h10"/>';
    if (type === 'guyed') s += '<path d="M29 58V8h6v50"/><path d="M29 16L10 58M35 16l19 42M29 32L18 58M35 32l11 26"/>';
    return s + '</svg>';
  }

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var css = document.createElement('style');
  css.textContent = [
    '#ss-start{position:fixed;inset:0;z-index:9000;background:var(--ink-2,#f7f9fc);color:var(--fg,#142233);font-family:var(--display,Archivo,sans-serif);display:none;overflow:auto}',
    '#ss-start.show{display:block}',
    '#ss-start .ss-wrap{max-width:1080px;margin:0 auto;padding:40px 32px 32px}',
    '#ss-start .ss-head{display:flex;align-items:center;gap:16px;margin-bottom:28px}',
    '#ss-start .ss-head img{width:48px;height:48px;border-radius:6px;background:#fff}',
    '#ss-start h1{font-size:26px;font-weight:700;margin:0;letter-spacing:-.01em}',
    '#ss-start .ss-sub{color:var(--fg-2,#56677a);font-size:13px;margin-top:2px}',
    '#ss-start .ss-grid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:28px}',
    '#ss-start h2{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:var(--fg-2,#56677a);margin:0 0 10px}',
    '#ss-start .ss-types{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:22px}',
    '#ss-start .ss-type{background:var(--ink,#fff);border:1px solid var(--line,#d8e2ee);border-radius:8px;padding:16px 14px;text-align:left;cursor:pointer;color:inherit;font:inherit}',
    '#ss-start .ss-type:hover,#ss-start .ss-type:focus-visible{border-color:var(--blue-line,#2f7fbe);outline:none;box-shadow:0 0 0 3px rgba(47,127,190,.15)}',
    '#ss-start .ss-type svg{color:var(--blue,#1769aa);display:block;margin-bottom:10px}',
    '#ss-start .ss-type b{display:block;font-size:14px;margin-bottom:4px}',
    '#ss-start .ss-type span{font-size:12px;color:var(--fg-2,#56677a);line-height:1.35}',
    '#ss-start .ss-btn,#ss-modal .ss-btn{display:inline-flex;align-items:center;gap:8px;background:var(--ink,#fff);border:1px solid var(--line,#d8e2ee);border-radius:6px;padding:9px 16px;font:inherit;font-size:13px;color:inherit;cursor:pointer}',
    '#ss-start .ss-btn:hover,#ss-modal .ss-btn:hover{border-color:var(--blue-line,#2f7fbe)}',
    '#ss-start .ss-btn.primary,#ss-modal .ss-btn.primary{background:var(--blue,#1769aa);border-color:var(--blue,#1769aa);color:#fff}',
    '#ss-start .ss-recent{background:var(--ink,#fff);border:1px solid var(--line,#d8e2ee);border-radius:8px;overflow:hidden}',
    '#ss-start .ss-row{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line-soft,#eaf0f6);padding:11px 14px;cursor:pointer;font:inherit;color:inherit}',
    '#ss-start .ss-row:last-child{border-bottom:0}',
    '#ss-start .ss-row:hover,#ss-start .ss-row:focus-visible{background:var(--panel,#f2f6fb);outline:none}',
    '#ss-start .ss-row b{display:block;font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#ss-start .ss-row small{display:block;font-family:var(--mono,monospace);font-size:11px;color:var(--fg-3,#7e8ea1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}',
    '#ss-start .ss-row.missing{opacity:.55;cursor:default}',
    '#ss-start .ss-empty{padding:18px 14px;color:var(--fg-2,#56677a);font-size:13px}',
    '#ss-start .ss-foot{margin-top:28px;color:var(--fg-3,#7e8ea1);font-size:11.5px}',
    '#ss-modal{position:fixed;inset:0;z-index:9100;background:rgba(10,20,32,.45);display:none;align-items:center;justify-content:center}',
    '#ss-modal.show{display:flex}',
    '#ss-modal .ss-dlg{width:min(640px,94vw);max-height:92vh;overflow:auto;background:var(--ink,#fff);color:var(--fg,#142233);border-radius:10px;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:var(--display,Archivo,sans-serif)}',
    '#ss-modal .ss-dh{padding:18px 22px 6px;font-size:18px;font-weight:700}',
    '#ss-modal .ss-db{padding:8px 22px 4px}',
    '#ss-modal .ss-df{padding:14px 22px 18px;display:flex;justify-content:flex-end;gap:10px}',
    '#ss-modal label{display:block;font-size:12px;color:var(--fg-2,#56677a);margin:10px 0 4px}',
    '#ss-modal input[type=text]{width:100%;box-sizing:border-box;border:1px solid var(--line,#d8e2ee);border-radius:5px;padding:8px 10px;font:inherit;font-size:13px;background:var(--ink,#fff);color:inherit}',
    '#ss-modal input[type=text]:focus{outline:none;border-color:var(--blue-line,#2f7fbe);box-shadow:0 0 0 3px rgba(47,127,190,.15)}',
    '#ss-modal .ss-two{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}',
    '#ss-modal .ss-seg{display:flex;gap:8px;flex-wrap:wrap}',
    '#ss-modal .ss-seg label{display:flex;align-items:center;gap:6px;margin:0;border:1px solid var(--line,#d8e2ee);border-radius:5px;padding:7px 10px;font-size:13px;color:inherit;cursor:pointer}',
    '#ss-modal .ss-seg label{white-space:nowrap}',
    '#ss-modal input[type=radio]{-webkit-appearance:radio;appearance:auto;width:14px;height:14px;min-width:0;min-height:0;margin:0;padding:0;transform:none;flex:none;accent-color:var(--blue,#1769aa);box-shadow:none;border:0}',
    '#ss-modal .ss-seg label:has(input:checked){border-color:var(--blue-line,#2f7fbe);background:var(--panel,#f2f6fb)}',
    '#ss-modal .ss-path{display:flex;gap:8px}',
    '#ss-modal .ss-path input{flex:1}',
    '#ss-modal .ss-note{font-family:var(--mono,monospace);font-size:11px;color:var(--fg-3,#7e8ea1);margin-top:6px;word-break:break-all}',
    '#ss-modal .ss-err{color:var(--check,#c53a3a);font-size:12.5px;min-height:18px;margin-top:8px}',
    '#ss-busy{position:fixed;inset:0;z-index:9200;background:rgba(10,20,32,.35);display:none;align-items:center;justify-content:center}',
    '#ss-busy.show{display:flex}',
    '#ss-busy div{background:var(--ink,#fff);color:var(--fg,#142233);border-radius:8px;padding:16px 22px;font-family:var(--display,Archivo,sans-serif);font-size:14px;box-shadow:0 10px 40px rgba(0,0,0,.25)}'
  ].join('\n');
  document.head.appendChild(css);

  var mark = document.querySelector('img.veda-mark');
  var start = document.createElement('div');
  start.id = 'ss-start';
  start.setAttribute('role', 'dialog');
  start.setAttribute('aria-label', 'Stack Studio start');
  start.innerHTML =
    '<div class="ss-wrap">' +
      '<div class="ss-head">' + (mark ? '<img alt="" src="' + mark.src + '">' : '') +
        '<div><h1>Stack Studio</h1><div class="ss-sub" id="ss-ver">IS 6533 steel chimney design</div></div></div>' +
      '<div class="ss-grid">' +
        '<div>' +
          '<h2>New design</h2>' +
          '<div class="ss-types">' + TYPES.map(function (t) {
            return '<button class="ss-type" data-type="' + t.v + '">' + icon(t.v) + '<b>' + t.t + '</b><span>' + t.d + '</span></button>';
          }).join('') + '</div>' +
          '<h2>Open</h2>' +
          '<button class="ss-btn" id="ss-open">Open design...</button>' +
        '</div>' +
        '<div><h2>Recent designs</h2><div class="ss-recent" id="ss-recent"><div class="ss-empty">Loading...</div></div></div>' +
      '</div>' +
      '<div class="ss-foot">Veda Engineering Pvt. Ltd. For internal use. Works without internet. Designs are saved where you choose.</div>' +
    '</div>';
  document.body.appendChild(start);

  var modal = document.createElement('div');
  modal.id = 'ss-modal';
  document.body.appendChild(modal);
  var busy = document.createElement('div');
  busy.id = 'ss-busy';
  busy.innerHTML = '<div id="ss-busy-t">Working...</div>';
  document.body.appendChild(busy);

  function setBusy(text) {
    if (text) { document.getElementById('ss-busy-t').textContent = text; busy.classList.add('show'); }
    else busy.classList.remove('show');
  }
  // Let the browser paint the "busy" notice before a long synchronous calculation.
  function afterPaint(fn) { requestAnimationFrame(function () { setTimeout(fn, 30); }); }

  function fmtDate(ms) {
    if (!ms) return '';
    var d = new Date(ms);
    return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
      d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  }

  function renderRecent(list) {
    var box = document.getElementById('ss-recent');
    if (!list || !list.length) { box.innerHTML = '<div class="ss-empty">No designs yet. Start a new design, or open one you saved before.</div>'; return; }
    box.innerHTML = list.map(function (r, i) {
      var meta = r.exists ? (fmtDate(r.mtime) + (r.engineVersion ? '  ·  engine ' + r.engineVersion : '')) : 'File not found (moved or deleted)';
      return '<button class="ss-row' + (r.exists ? '' : ' missing') + '" data-i="' + i + '" title="' + esc(r.path) + '">' +
        '<b>' + esc(r.name || r.path.split(/[\\/]/).pop()) + '</b><small>' + esc(r.path) + '</small><small>' + esc(meta) + '</small></button>';
    }).join('');
    Array.prototype.forEach.call(box.querySelectorAll('.ss-row'), function (b) {
      var r = list[+b.getAttribute('data-i')];
      b.addEventListener('click', function () {
        if (!r.exists) return;
        setBusy('Opening ' + (r.name || 'design') + '...');
        afterPaint(function () {
          bridge.call('open-path', r.path).then(function (res) { setBusy(null); if (res && res.ok) hideStart(); });
        });
      });
    });
  }

  function showStart() {
    closeModal();
    start.classList.add('show');
    bridge.call('start-info').then(function (info) {
      if (info && info.version) document.getElementById('ss-ver').textContent = 'IS 6533 steel chimney design  ·  version ' + info.version;
      renderRecent(info && info.recent);
    });
  }
  function hideStart() { closeModal(); start.classList.remove('show'); }

  function closeModal() { modal.classList.remove('show'); modal.innerHTML = ''; }

  // Choosing the support type through the Project tab's own control, exactly as a user would,
  // so the tower or guys are fitted to the stack by the same code as on the web.
  function applySupportType(type) {
    if (type === 'self') return true;
    var tab = Array.prototype.find.call(document.querySelectorAll('.wbtab'), function (b) { return /^Project$/i.test((b.title || b.textContent).trim()); });
    if (tab) tab.click();
    var sel = Array.prototype.find.call(document.querySelectorAll('select'), function (s) {
      return Array.prototype.some.call(s.options, function (o) { return o.value === 'structural'; });
    });
    if (!sel) return false;
    sel.value = type;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  function openNew(type) {
    bridge.call('start-info').then(function (info) {
      info = info || {};
      var t = type || 'self';
      modal.innerHTML =
        '<div class="ss-dlg" role="dialog" aria-modal="true" aria-labelledby="ss-dh">' +
          '<div class="ss-dh" id="ss-dh">New design</div>' +
          '<div class="ss-db">' +
            '<label for="ss-name">Design name</label><input type="text" id="ss-name" placeholder="for example Kandla 30 m x 700 chimney">' +
            '<div class="ss-two">' +
              '<div><label for="ss-job">Order / job number</label><input type="text" id="ss-job"></div>' +
              '<div><label for="ss-client">Client</label><input type="text" id="ss-client"></div>' +
              '<div><label for="ss-site">Site</label><input type="text" id="ss-site"></div>' +
              '<div><label for="ss-doc">Document number</label><input type="text" id="ss-doc"></div>' +
              '<div><label for="ss-prep">Prepared by</label><input type="text" id="ss-prep" value="' + esc(info.preparedBy) + '"></div>' +
              '<div><label for="ss-chk">Checked by</label><input type="text" id="ss-chk" value="' + esc(info.checkedBy) + '"></div>' +
            '</div>' +
            '<label>Type</label><div class="ss-seg" id="ss-typeseg">' + TYPES.map(function (x) {
              return '<label><input type="radio" name="ss-type" value="' + x.v + '"' + (x.v === t ? ' checked' : '') + '>' + x.t + '</label>';
            }).join('') + '</div>' +
            '<label>Start from</label><div class="ss-seg">' +
              '<label><input type="radio" name="ss-from" value="default" checked>Standard starting values</label>' +
              '<label><input type="radio" name="ss-from" value="copy">A copy of a saved design</label></div>' +
            '<div id="ss-copyrow" style="display:none"><div class="ss-path" style="margin-top:8px"><input type="text" id="ss-copy" readonly placeholder="Choose the design to copy"><button class="ss-btn" id="ss-copyb">Browse...</button></div></div>' +
            '<label for="ss-folder">Save in folder</label><div class="ss-path"><input type="text" id="ss-folder" value="' + esc(info.lastDir) + '"><button class="ss-btn" id="ss-folderb">Browse...</button></div>' +
            '<div class="ss-note" id="ss-file"></div>' +
            '<div class="ss-err" id="ss-err" role="alert"></div>' +
          '</div>' +
          '<div class="ss-df"><button class="ss-btn" id="ss-cancel">Cancel</button><button class="ss-btn primary" id="ss-create">Create</button></div>' +
        '</div>';
      modal.classList.add('show');
      var $ = function (id) { return document.getElementById(id); };
      var copy = null;   // { path, text }
      var sep = (info.lastDir || '').indexOf('/') === 0 ? '/' : '\\';
      function stem() { return ($('ss-name').value.trim() || 'Untitled design').replace(/[<>:"/\\|?*\x00-\x1f]+/g, '-').trim(); }
      function preview() {
        var f = $('ss-folder').value.trim();
        $('ss-file').textContent = f ? 'Will be saved as  ' + f.replace(/[\\/]+$/, '') + sep + stem() + '.stack' : '';
      }
      function fromCopy() { var c = modal.querySelector('input[name=ss-from]:checked'); return c && c.value === 'copy'; }
      function syncFrom() {
        $('ss-copyrow').style.display = fromCopy() ? '' : 'none';
        $('ss-typeseg').style.opacity = fromCopy() ? '.45' : '';
        Array.prototype.forEach.call(modal.querySelectorAll('input[name=ss-type]'), function (r) { r.disabled = fromCopy(); });
      }
      $('ss-name').addEventListener('input', preview);
      $('ss-folder').addEventListener('input', preview);
      Array.prototype.forEach.call(modal.querySelectorAll('input[name=ss-from]'), function (r) { r.addEventListener('change', syncFrom); });
      $('ss-folderb').addEventListener('click', function () {
        bridge.call('browse-folder', $('ss-folder').value.trim()).then(function (p) { if (p) { $('ss-folder').value = p; preview(); } });
      });
      $('ss-copyb').addEventListener('click', function () {
        bridge.call('browse-design').then(function (c) {
          if (!c) return;
          copy = c; $('ss-copy').value = c.path;
          if (!$('ss-name').value.trim() && c.name) { $('ss-name').value = c.name + ' (copy)'; preview(); }
        });
      });
      $('ss-cancel').addEventListener('click', closeModal);
      modal.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
      $('ss-create').addEventListener('click', function () {
        var err = $('ss-err');
        var name = $('ss-name').value.trim();
        var folder = $('ss-folder').value.trim();
        if (!name) { err.textContent = 'Give the design a name.'; $('ss-name').focus(); return; }
        if (!folder) { err.textContent = 'Choose the folder to save the design in.'; return; }
        if (fromCopy() && !copy) { err.textContent = 'Choose the saved design to copy, or start from standard values.'; return; }
        err.textContent = '';
        var typeEl = modal.querySelector('input[name=ss-type]:checked');
        var type = typeEl ? typeEl.value : 'self';
        var project = {
          name: name, orderNo: $('ss-job').value.trim(), client: $('ss-client').value.trim(), site: $('ss-site').value.trim(),
          docNo: $('ss-doc').value.trim(), preparedBy: $('ss-prep').value.trim(), checkedBy: $('ss-chk').value.trim()
        };
        bridge.call('target', { folder: folder, name: stem() }).then(function (tg) {
          if (!tg || tg.cancel) return;
          if (tg.error) { err.textContent = tg.error; return; }
          setBusy(type === 'self' || fromCopy() ? 'Creating the design...' : 'Creating the design and fitting the ' + (type === 'guyed' ? 'guys' : 'tower') + '...');
          afterPaint(function () {
            try {
              if (fromCopy()) host.newFromText(copy.text, { name: name, project: project, label: copy.path.split(/[\\/]/).pop() });
              else { host.newDesign({ name: name, project: project }); applySupportType(type); }
            } catch (e) { setBusy(null); err.textContent = 'Could not create the design: ' + (e && e.message || e); return; }
            bridge.call('save-new', { path: tg.path, preparedBy: project.preparedBy, checkedBy: project.checkedBy }).then(function (res) {
              setBusy(null);
              if (res && res.ok) {
                hideStart();
                // A new tower or guyed design: run its first analysis straight away (later edits wait for Run analysis).
                if (document.body.classList.contains('ss-stale') && window.__ssRun) window.__ssRun();
              }
              else err.textContent = (res && res.error) || 'Could not save the design.';
            });
          });
        });
      });
      syncFrom(); preview();
      setTimeout(function () { $('ss-name').focus(); }, 30);
    });
  }

  Array.prototype.forEach.call(start.querySelectorAll('.ss-type'), function (b) {
    b.addEventListener('click', function () { openNew(b.getAttribute('data-type')); });
  });
  document.getElementById('ss-open').addEventListener('click', function () {
    bridge.call('open-dialog').then(function (res) { if (res && res.ok) hideStart(); });
  });

  bridge.onCommand(function (cmd, arg) {
    if (cmd === 'show-start') { showStart(); if (arg && arg.newDesign) openNew('self'); }
    else if (cmd === 'hide-start') hideStart();
    else if (cmd === 'busy') setBusy(arg || null);
  });

  window.__stackStart = { show: showStart, hide: hideStart, openNew: openNew, isShown: function () { return start.classList.contains('show'); } };
})();

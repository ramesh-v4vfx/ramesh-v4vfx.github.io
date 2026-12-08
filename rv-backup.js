/* =====================================================================
   rv-backup.js — RameshVerse global Export / Import of all tool data
   ---------------------------------------------------------------------
   All RameshVerse tools save into the same browser storage
   (localStorage on rameshverse.com), so ONE button can back up and
   restore every tool at once. No account, no server — the backup is
   a .json file the visitor keeps.

   Where to put it
   - Site root:  /rv-backup.js

   HOMEPAGE usage (place the div where the buttons should appear)
     <div id="rv-backup-slot"></div>
     <script src="/rv-backup.js" defer></script>

   That's it — the buttons appear automatically inside #rv-backup-slot.
   You can put the same two lines on any tool page too if you want.
   ===================================================================== */

(function () {
  'use strict';

  const FORMAT  = 'rameshverse-backup';
  const VERSION = 1;

  // Keys that should never go into a backup (temporary / internal stuff).
  // Add more here if needed.
  const EXCLUDE_EXACT  = [];
  const EXCLUDE_PREFIX = ['rvsync:'];

  // ---------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------
  function shouldSkip(key) {
    if (EXCLUDE_EXACT.indexOf(key) !== -1) return true;
    return EXCLUDE_PREFIX.some((p) => key.indexOf(p) === 0);
  }

  function today() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function readAll() {
    const data = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k === null || shouldSkip(k)) continue;
        data[k] = localStorage.getItem(k);
      }
    } catch (e) { /* storage blocked (private mode etc.) */ }
    return data;
  }

  function sizeText(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  // ---------------------------------------------------------------
  // Export
  // ---------------------------------------------------------------
  function exportData() {
    const data = readAll();
    const count = Object.keys(data).length;
    if (!count) {
      toast('Nothing to export yet — use a tool first.');
      return;
    }

    const backup = {
      format: FORMAT,
      version: VERSION,
      site: location.hostname,
      exportedAt: new Date().toISOString(),
      count: count,
      data: data
    };

    const json = JSON.stringify(backup, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'rameshverse-backup-' + today() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);

    toast('Exported ' + count + ' items (' + sizeText(blob.size) + ').');
  }

  // ---------------------------------------------------------------
  // Import
  // ---------------------------------------------------------------
  function pickFile() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = () => {
      const file = input.files && input.files[0];
      if (file) readFile(file);
    };
    input.click();
  }

  function readFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      let backup;
      try { backup = JSON.parse(reader.result); }
      catch (e) { toast('That file is not a RameshVerse backup.'); return; }

      if (!backup || backup.format !== FORMAT || typeof backup.data !== 'object' || backup.data === null) {
        toast('That file is not a RameshVerse backup.');
        return;
      }
      confirmImport(backup);
    };
    reader.onerror = () => toast('Could not read that file.');
    reader.readAsText(file);
  }

  function confirmImport(backup) {
    const keys = Object.keys(backup.data).filter((k) => !shouldSkip(k));
    const when = backup.exportedAt ? new Date(backup.exportedAt).toLocaleString() : 'unknown date';

    modal(
      '// RESTORE BACKUP',
      'Backup from <b>' + when + '</b> · ' + keys.length + ' items.<br><br>' +
      '<b>Replace</b> — overwrite tools found in the backup with the backup\'s data. ' +
      'Tools not in the backup are left alone.<br><br>' +
      'Data on this device for those tools will be replaced. Export first if you want to keep it.',
      [
        { label: 'Replace', value: 'replace' },
        { label: 'Cancel',  value: 'cancel' }
      ]
    ).then((choice) => {
      if (choice !== 'replace') return;
      let ok = 0, failed = 0;
      keys.forEach((k) => {
        const v = backup.data[k];
        if (typeof v !== 'string') return;
        try { localStorage.setItem(k, v); ok++; }
        catch (e) { failed++; }
      });
      if (failed) toast('Restored ' + ok + ' items, ' + failed + ' failed (storage full?).');
      else toast('Restored ' + ok + ' items. Reloading…');
      setTimeout(() => location.reload(), 1200);
    });
  }

  // ---------------------------------------------------------------
  // UI — HUD style, injected once
  // ---------------------------------------------------------------
  function injectCSS() {
    if (document.getElementById('rvbackup-css')) return;
    const css = `
      .rvbk{display:flex;flex-wrap:wrap;gap:10px;align-items:center;
        font:12px/1.4 'Space Mono',monospace}
      .rvbk-btn{font:inherit;text-transform:uppercase;letter-spacing:.08em;cursor:pointer;
        color:#fff;background:transparent;border:1px solid #ff2b2b;padding:8px 12px}
      .rvbk-btn:hover{background:rgba(255,43,43,.15)}
      .rvbk-note{color:#888;font-size:11px;width:100%}
      .rvbk-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:10001;
        font:12px/1.4 'Space Mono',monospace;color:#e8e8e8;background:rgba(10,10,12,.95);
        border:1px solid #ff2b2b;padding:10px 14px;max-width:90vw;text-align:center}
      .rvbk-modal{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.7);
        display:flex;align-items:center;justify-content:center;padding:16px}
      .rvbk-box{max-width:440px;background:#0b0b0d;border:1px solid #ff2b2b;padding:20px;
        font:13px/1.5 'Space Mono',monospace;color:#e8e8e8}
      .rvbk-box h3{margin:0 0 10px;font-size:13px;color:#ff2b2b;letter-spacing:.1em}
      .rvbk-box .row{display:flex;gap:10px;margin-top:16px;flex-wrap:wrap}
    `;
    const s = document.createElement('style');
    s.id = 'rvbackup-css';
    s.textContent = css;
    document.head.appendChild(s);
  }

  let toastTimer = null;
  function toast(msg) {
    injectCSS();
    let t = document.querySelector('.rvbk-toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'rvbk-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), 3500);
  }

  function modal(title, html, buttons) {
    injectCSS();
    return new Promise((resolve) => {
      const m = document.createElement('div');
      m.className = 'rvbk-modal';
      const box = document.createElement('div');
      box.className = 'rvbk-box';
      box.innerHTML = '<h3>' + title + '</h3><div>' + html + '</div>';
      const row = document.createElement('div');
      row.className = 'row';
      buttons.forEach((b) => {
        const btn = document.createElement('button');
        btn.className = 'rvbk-btn';
        btn.textContent = b.label;
        btn.onclick = () => { m.remove(); resolve(b.value); };
        row.appendChild(btn);
      });
      box.appendChild(row);
      m.appendChild(box);
      m.addEventListener('click', (e) => { if (e.target === m) { m.remove(); resolve('cancel'); } });
      document.body.appendChild(m);
    });
  }

  function mount(target) {
    const slot = typeof target === 'string' ? document.querySelector(target) : target;
    if (!slot) return;
    injectCSS();
    slot.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.className = 'rvbk';

    const exp = document.createElement('button');
    exp.className = 'rvbk-btn';
    exp.textContent = 'Export my data';
    exp.onclick = exportData;

    const imp = document.createElement('button');
    imp.className = 'rvbk-btn';
    imp.textContent = 'Import data';
    imp.onclick = pickFile;

    const note = document.createElement('div');
    note.className = 'rvbk-note';
    note.textContent = 'Saves all your tool data to one file. Open it on another device to move everything over.';

    wrap.appendChild(exp);
    wrap.appendChild(imp);
    wrap.appendChild(note);
    slot.appendChild(wrap);
  }

  // Auto-mount if the page has the slot
  function auto() {
    const slot = document.getElementById('rv-backup-slot');
    if (slot) mount(slot);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();

  // Public API (optional)
  window.RVBackup = { mount: mount, exportData: exportData, importData: pickFile };
})();

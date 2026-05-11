/* UI helpers: render fingerprint object thành các card key-value */
(function (global) {
  const SECTIONS = [
    { key: 'navigator',       title: 'Navigator',                  badge: 'navigator.*' },
    { key: 'uaClientHints',   title: 'User-Agent Client Hints',    badge: 'navigator.userAgentData' },
    { key: 'screen',          title: 'Screen / Window',            badge: 'screen / window' },
    { key: 'timeLocale',      title: 'Time & Locale',              badge: 'Intl' },
    { key: 'network',         title: 'Network',                    badge: 'navigator.connection' },
    { key: 'battery',         title: 'Battery',                    badge: 'getBattery()' },
    { key: 'storage',         title: 'Storage Quota',              badge: 'navigator.storage' },
    { key: 'storageFlags',    title: 'Storage / SW flags',         badge: 'feature detect' },
    { key: 'permissions',     title: 'Permissions',                badge: 'navigator.permissions' },
    { key: 'plugins',         title: 'Plugins',                    badge: 'navigator.plugins' },
    { key: 'canvas',          title: 'Canvas Fingerprint',         badge: '2D canvas' },
    { key: 'webgl',           title: 'WebGL',                      badge: 'WebGLRenderingContext' },
    { key: 'webgpu',          title: 'WebGPU',                     badge: 'navigator.gpu' },
    { key: 'audio',           title: 'AudioContext Fingerprint',   badge: 'OfflineAudioContext' },
    { key: 'mediaDevices',    title: 'Media Devices',              badge: 'enumerateDevices()' },
    { key: 'voices',          title: 'Speech Synthesis Voices',    badge: 'speechSynthesis' },
    { key: 'webrtcIPs',       title: 'WebRTC IPs',                 badge: 'RTCPeerConnection' },
    { key: 'publicIP',        title: 'Public IP',                  badge: 'ipify.org' },
    { key: 'geolocation',     title: 'Geolocation',                badge: 'navigator.geolocation' },
    { key: 'fonts',           title: 'Fonts (heuristic)',          badge: 'span width trick' },
    { key: 'codecs',          title: 'Codecs',                     badge: 'canPlayType' },
  ];

  function fmtValue(v) {
    if (v === null || v === undefined || v === '') return { text: '—', empty: true };
    if (Array.isArray(v)) {
      if (v.length === 0) return { text: '[]', empty: true };
      const isObj = typeof v[0] === 'object' && v[0] !== null;
      return { text: isObj ? JSON.stringify(v, null, 2) : v.join(', '), list: isObj };
    }
    if (typeof v === 'object') return { text: JSON.stringify(v, null, 2), list: true };
    if (typeof v === 'boolean') return { text: v ? 'true' : 'false' };
    return { text: String(v) };
  }

  function renderKV(obj) {
    if (obj === null || obj === undefined) {
      return '<div class="kv"><div class="k">—</div><div class="v empty">không có dữ liệu</div></div>';
    }
    if (typeof obj !== 'object') {
      const f = fmtValue(obj);
      return `<div class="kv"><div class="k">value</div><div class="v ${f.empty ? 'empty' : ''} ${f.list ? 'list' : ''}">${escapeHtml(f.text)}</div></div>`;
    }
    const rows = [];
    for (const k of Object.keys(obj)) {
      const f = fmtValue(obj[k]);
      rows.push(
        `<div class="k">${escapeHtml(k)}</div>` +
        `<div class="v ${f.empty ? 'empty' : ''} ${f.list ? 'list' : ''}">${escapeHtml(f.text)}</div>`
      );
    }
    return `<div class="kv">${rows.join('')}</div>`;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function renderGrid(target, data) {
    target.innerHTML = '';
    for (const sec of SECTIONS) {
      const card = document.createElement('section');
      card.className = 'card';
      card.innerHTML = `<h2>${sec.title}<span class="badge">${sec.badge}</span></h2>${renderKV(data[sec.key])}`;
      target.appendChild(card);
    }
  }

  function renderJson(target, data) {
    target.textContent = JSON.stringify(data, null, 2);
  }

  function setStatus(ok, text) {
    const dot = document.getElementById('status-dot');
    const txt = document.getElementById('status-text');
    dot.classList.remove('ok', 'err');
    if (ok === true) dot.classList.add('ok');
    if (ok === false) dot.classList.add('err');
    txt.textContent = text;
  }

  function setMeta(data) {
    const m = document.getElementById('meta-info');
    if (!data) { m.textContent = ''; return; }
    m.textContent = `hash=${(data._fingerprintHash || '').slice(0, 16)}…  •  ${data._collectedInMs} ms  •  ${data.collectedAt}`;
  }

  function toast(msg) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 1800);
  }

  global.BrowserUI = { renderGrid, renderJson, setStatus, setMeta, toast };
})(window);

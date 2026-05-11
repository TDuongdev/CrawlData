/* Entry point */
(async function () {
  const grid = document.getElementById('result-grid');
  const rawJson = document.getElementById('raw-json');
  let lastData = null;

  async function run() {
    BrowserUI.setStatus(null, 'Đang thu thập…');
    BrowserUI.setMeta(null);
    try {
      const data = await BrowserCollector.collectAll({ askGeo: false });
      lastData = data;
      BrowserUI.renderGrid(grid, data);
      BrowserUI.renderJson(rawJson, data);
      BrowserUI.setStatus(true, 'Hoàn tất');
      BrowserUI.setMeta(data);
    } catch (e) {
      console.error(e);
      BrowserUI.setStatus(false, 'Lỗi: ' + e.message);
    }
  }

  document.getElementById('btn-refresh').addEventListener('click', run);

  document.getElementById('btn-copy').addEventListener('click', async () => {
    if (!lastData) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(lastData, null, 2));
      BrowserUI.toast('Đã copy JSON vào clipboard');
    } catch (e) {
      BrowserUI.toast('Không copy được: ' + e.message);
    }
  });

  document.getElementById('btn-download').addEventListener('click', () => {
    if (!lastData) return;
    const blob = new Blob([JSON.stringify(lastData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    a.href = url;
    a.download = `fingerprint-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    BrowserUI.toast('Đã tải file JSON');
  });

  if (window.speechSynthesis && typeof speechSynthesis.onvoiceschanged !== 'undefined') {
    speechSynthesis.onvoiceschanged = () => { /* trigger voices loaded; user có thể bấm refresh */ };
  }

  run();
})();

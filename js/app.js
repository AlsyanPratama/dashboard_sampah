/* Alur utama: ambil data berkala lalu render. */
const state = { data: {}, filter: "Semua", online: true, firstSeen: {} };

function render() {
  const list = Object.entries(state.data).map(([id, b]) => hitungInfo(id, b, state));
  const rooms = renderFilter(list, state.filter);
  if (!rooms.includes(state.filter)) { state.filter = "Semua"; renderFilter(list, "Semua"); }
  renderRingkasan(list);
  renderPeringatan(list);
  renderGrid(list, state.filter);
}

async function poll() {
  try {
    const d = await fetchBins();
    Object.keys(d).forEach(k => { if (!state.firstSeen[k]) state.firstSeen[k] = Date.now(); });
    state.data = d;
    state.online = true;
    const adaOff = Object.values(d).some(b => b.updated_at && (Date.now() - b.updated_at) / 1000 > CONFIG.staleSec);
    setKoneksi(adaOff ? "stale" : "on", adaOff ? "Ada perangkat tidak merespons" : "Terhubung");
  } catch (e) {
    state.online = false;
    setKoneksi("off", Object.keys(state.data).length ? "Koneksi terputus (data terakhir)" : "Tidak dapat terhubung");
  }
  render();
}

$("chips").addEventListener("click", e => {
  const r = e.target.dataset.r;
  if (r) { state.filter = r; render(); }
});

$("foot").innerHTML = DEMO
  ? "Mode demo: data simulasi. Isi <code>databaseURL</code> di <code>js/config.js</code> untuk memakai data asli."
  : "Sumber data: <code>" + esc(CONFIG.databaseURL) + "/" + esc(CONFIG.path) + "</code>";

poll();
setInterval(poll, CONFIG.intervalMs);

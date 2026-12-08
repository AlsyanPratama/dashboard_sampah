/* Semua urusan tampilan: hitung status tiap tempat sampah dan render ke halaman. */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = ms => new Date(ms).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

/* Hitung status satu tempat sampah */
function hitungInfo(id, b, state) {
  const j = JENIS[b.jenis] || { label: b.jenis || "Lainnya", color: "#888", full: 90, warn: 70 };
  const p = Math.max(0, Math.min(100, Number(b.persentase) || 0));
  const ts = b.updated_at || state.firstSeen[id] || Date.now();
  const age = (Date.now() - ts) / 1000;
  const off = !state.online || age > CONFIG.staleSec;
  const full = !off && (b.penuh === true || p >= j.full);
  const warn = !off && !full && p >= j.warn;
  return { id, b, j, p, ts, off, full, warn };
}

function renderRingkasan(list) {
  $("nAll").textContent = list.length;
  $("nFull").textContent = list.filter(x => x.full).length;
  $("nWarn").textContent = list.filter(x => x.warn).length;
  $("nOff").textContent = list.filter(x => x.off).length;
}

function renderPeringatan(list) {
  const nm = x => `<b>${esc(x.b.ruangan)} · ${esc(x.b.nama || x.id)}</b>`;
  const al = [];
  list.filter(x => x.full).forEach(x => al.push(`<div class="alert">${nm(x)} (${x.j.label}) penuh ${Math.round(x.p)}%. Segera diganti atau dikosongkan.</div>`));
  list.filter(x => x.off).forEach(x => al.push(`<div class="alert o">${nm(x)} tidak merespons. Data terakhir ${Math.round(x.p)}% pukul ${fmt(x.ts)}.</div>`));
  list.filter(x => x.warn).forEach(x => al.push(`<div class="alert w">${nm(x)} hampir penuh (${Math.round(x.p)}%).</div>`));
  $("alerts").innerHTML = al.join("");
}

function renderFilter(list, filter) {
  const rooms = ["Semua", ...new Set(list.map(x => x.b.ruangan || "Tanpa ruangan"))];
  $("chips").innerHTML = rooms.map(r => `<button aria-pressed="${r === filter}" data-r="${esc(r)}">${esc(r)}</button>`).join("");
  return rooms;
}

function kartu(x) {
  const col = x.off ? "var(--off)" : x.full ? "var(--bad)" : x.warn ? "var(--warn)" : "var(--ok)";
  const st = x.off ? "Tidak merespons" : x.full ? "Penuh" : x.warn ? "Hampir penuh" : "Aman";
  const lid = x.b.tutup ? (String(x.b.tutup).toLowerCase().startsWith("terbuka") ? "Tutup terbuka" : "Tutup tertutup") : "";
  return `<article class="card ${x.full ? "isbad" : ""}" style="--jc:${x.j.color};--lvl:${col}">
    <h3>${esc(x.b.nama || x.id)}</h3>
    <div class="meta">${esc(x.b.ruangan || "-")} · ${esc(x.j.label)}</div>
    <div class="row"><div class="p">${Math.round(x.p)}<small>%</small></div><span class="tag">${st}</span></div>
    <div class="bar" role="img" aria-label="Terisi ${Math.round(x.p)} persen"><i style="width:${x.p}%"></i><u style="left:${x.j.full}%" title="Batas penuh"></u></div>
    <div class="det"><span>${lid}</span><span>Update ${fmt(x.ts)}</span></div>
  </article>`;
}

function renderGrid(list, filter) {
  const urut = x => x.full ? 0 : x.off ? 1 : x.warn ? 2 : 3;
  const shown = list
    .filter(x => filter === "Semua" || (x.b.ruangan || "Tanpa ruangan") === filter)
    .sort((a, b) => urut(a) - urut(b) || b.p - a.p);
  $("grid").innerHTML = shown.length ? shown.map(kartu).join("") : `<div class="empty">Belum ada data tempat sampah.</div>`;
}

function setKoneksi(kelas, teks) {
  $("conn").className = "conn " + kelas;
  $("connTxt").textContent = teks;
}

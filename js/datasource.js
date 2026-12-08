/* Sumber data: Firebase Realtime Database (REST) atau mode demo bila databaseURL kosong. */
const DEMO = !CONFIG.databaseURL;

const demoBins = {};
[["OK 1","Infeksius","infeksius"],["OK 1","Benda tajam","benda_tajam"],["OK 1","Non-infeksius","non_infeksius"],
 ["OK 2","Infeksius","infeksius"],["OK 2","Benda tajam","benda_tajam"],["OK 2","Patologis","patologis"],
 ["Ruang Pemulihan","Infeksius","infeksius"],["Ruang Pemulihan","Non-infeksius","non_infeksius"]]
.forEach(([ruangan, nama, jenis], i) => {
  demoBins["demo" + i] = { ruangan, nama, jenis, persentase: [30,68,20,55,40,15,82,25][i], tutup: "tertutup" };
});

/* Mengembalikan objek { id: dataTempatSampah }. Melempar error bila gagal. */
async function fetchBins() {
  if (DEMO) {
    Object.values(demoBins).forEach(b => {
      b.persentase = Math.min(100, b.persentase + Math.random() * 2.5);
      if (b.persentase >= 100) b.persentase = 10;
      b.updated_at = Date.now();
    });
    demoBins.demo7.updated_at = Date.now() - 120000; // contoh perangkat yang tidak merespons
    return JSON.parse(JSON.stringify(demoBins));
  }
  const url = CONFIG.databaseURL.replace(/\/$/, "") + "/" + CONFIG.path + ".json";
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error("HTTP " + r.status);
  const d = await r.json();
  if (!d) throw new Error("Data kosong");
  return d;
}

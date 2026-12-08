/* ====== PENGATURAN — ubah file ini saja ====== */
const CONFIG = {
  databaseURL: "",        // contoh: "https://nama-project-default-rtdb.asia-southeast1.firebasedatabase.app"
  path: "tempat_sampah",  // node induk; tiap tempat sampah = satu anak node
  intervalMs: 3000,       // seberapa sering dashboard ambil data
  staleSec: 30            // lewat X detik tanpa update = tidak merespons
};

/* Batas penuh/hampir penuh (%) per jenis limbah.
   Benda tajam lebih rendah karena safety box tidak boleh diisi sampai penuh.
   Sesuaikan dengan SOP rumah sakit. Kunci = nilai field "jenis" di Firebase. */
const JENIS = {
  infeksius:     { label: "Infeksius",     color: "#E3B50F", full: 90, warn: 70 },
  benda_tajam:   { label: "Benda tajam",   color: "#D9622B", full: 75, warn: 60 },
  non_infeksius: { label: "Non-infeksius", color: "#4B5563", full: 90, warn: 70 },
  patologis:     { label: "Patologis",     color: "#8E4FB0", full: 90, warn: 70 }
};

/* Struktur Firebase yang dibaca:
   tempat_sampah/
     bin_ok1_infeksius: { nama:"Infeksius", ruangan:"OK 1", jenis:"infeksius",
                          persentase:45, tutup:"tertutup", updated_at:1765200000000 } */

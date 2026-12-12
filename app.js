"use strict";
/*
 * Kremes & Co. - aplikasi pemesanan restoran ayam
 * UAS Pemrograman Web 1 (Paket D) - Kirana Cahya Arum
 *
 * Satu file JavaScript dipakai semua halaman (index, menu, pesanan, admin).
 * Halaman dibedakan lewat atribut data-page pada <body>.
 *
 * Daftar isi:
 *   1. Data menu (object & array), konstanta, dan fungsi gambar
 *   2. Helper: rupiah, baca/simpan LocalStorage, esc (anti-XSS), toast (jQuery)
 *   3. Menu: tampil kartu, filter, dan pencarian
 *   4. Keranjang dan perhitungan total (diskon, promo, pajak, ongkir)
 *   5. Validasi form dan checkout
 *   6. Riwayat transaksi dan dashboard admin
 *   7. Inisialisasi dan EventListener per halaman
 *   8. Nomor antrian harian, ekspor CSV, tema gelap/terang
 *   9. Modal detail menu
 *  10. Login admin (simulasi) dan halaman Pesanan Saya
 *  11. Pembayaran: salin rekening, unggah bukti transfer, simulasi QRIS, struk
 *  12. Kelola menu (admin): Create, Read, Update, Delete
 */
// ===== Data (object & array) =====
// Daftar menu awal. Admin bisa menambah, mengubah, dan menghapus menu (disimpan di LocalStorage).
const KATEGORI = ["Ayam", "Paket", "Minuman", "Tambahan"];
const MENU_AWAL = [
  {
    id: 1,
    nama: "Ayam Goreng Kremes",
    kategori: "Ayam",
    harga: 18000,
    desk: "Ayam goreng dengan kremesan renyah.",
    isi: "Ayam goreng, kremesan, sambal terasi",
    rasa: "Tidak pedas",
    fav: true,
  },
  {
    id: 2,
    nama: "Ayam Geprek",
    kategori: "Ayam",
    harga: 20000,
    desk: "Ayam crispy digeprek sambal bawang pedas.",
    isi: "Ayam crispy, sambal bawang geprek",
    rasa: "Pedas",
    fav: true,
  },
  {
    id: 3,
    nama: "Ayam Bakar Madu",
    kategori: "Ayam",
    harga: 22000,
    desk: "Ayam bakar dengan olesan madu manis gurih.",
    isi: "Ayam bakar, olesan madu, lalapan",
    rasa: "Tidak pedas",
  },
  {
    id: 4,
    nama: "Ayam Sambal Matah",
    kategori: "Ayam",
    harga: 21000,
    desk: "Ayam crispy dengan sambal matah segar.",
    isi: "Ayam crispy, sambal matah segar",
    rasa: "Sedang",
  },
  {
    id: 5,
    nama: "Paket Hemat",
    kategori: "Paket",
    harga: 25000,
    desk: "1 ayam goreng, nasi, dan es teh.",
    isi: "1 ayam goreng, 1 nasi, 1 es teh",
    rasa: "Tergantung pilihan",
    fav: true,
  },
  {
    id: 6,
    nama: "Paket Duo",
    kategori: "Paket",
    harga: 48000,
    desk: "2 ayam geprek, 2 nasi, 2 es teh.",
    isi: "2 ayam geprek, 2 nasi, 2 es teh",
    rasa: "Tergantung pilihan",
  },
  {
    id: 7,
    nama: "Paket Keluarga",
    kategori: "Paket",
    harga: 85000,
    desk: "4 ayam, 4 nasi, lalapan, 4 es teh.",
    isi: "4 ayam goreng, 4 nasi, lalapan, 4 es teh",
    rasa: "Tergantung pilihan",
    fav: true,
  },
  {
    id: 8,
    nama: "Es Teh",
    kategori: "Minuman",
    harga: 5000,
    desk: "Teh manis dingin.",
    isi: "Teh manis dingin, es batu",
    rasa: "Tidak pedas",
  },
  {
    id: 9,
    nama: "Es Jeruk",
    kategori: "Minuman",
    harga: 8000,
    desk: "Jeruk peras segar.",
    isi: "Jeruk peras, es batu",
    rasa: "Tidak pedas",
  },
  {
    id: 13,
    nama: "Es Lemon Tea",
    kategori: "Minuman",
    harga: 10000,
    desk: "Teh dingin dengan irisan lemon dan mint.",
    isi: "Teh dingin, irisan lemon, daun mint, es batu",
    rasa: "Tidak pedas",
  },
  {
    id: 10,
    nama: "Nasi Putih",
    kategori: "Tambahan",
    harga: 5000,
    desk: "Nasi hangat.",
    isi: "Nasi putih hangat",
    rasa: "Tidak pedas",
  },
  {
    id: 11,
    nama: "Tahu Tempe",
    kategori: "Tambahan",
    harga: 6000,
    desk: "Tahu dan tempe goreng.",
    isi: "Tahu dan tempe goreng",
    rasa: "Tidak pedas",
  },
  {
    id: 12,
    nama: "Sambal Ekstra",
    kategori: "Tambahan",
    harga: 3000,
    desk: "Sambal terasi pedas.",
    isi: "Sambal terasi ekstra",
    rasa: "Pedas",
  },
];
const FOTO = MENU_AWAL.map((m) => m.id); // menu awal sudah punya foto di folder img/

// Membaca daftar menu dari LocalStorage; bila belum pernah diubah admin, pakai menu awal
function muatMenu() {
  const simpanan = localStorage.getItem("menu");
  if (simpanan !== null) {
    try {
      const data = JSON.parse(simpanan);
      if (Array.isArray(data))
        return data.filter(
          (m) =>
            m &&
            Number.isInteger(m.id) &&
            typeof m.nama === "string" &&
            typeof m.desk === "string" &&
            typeof m.harga === "number" &&
            KATEGORI.includes(m.kategori),
        );
    } catch (e) {
      /* data rusak: pakai menu awal */
    }
  }
  return MENU_AWAL.map((m) => ({ ...m })); // salinan, supaya data awal tidak ikut berubah
}
let MENU = muatMenu();
function cariMenu(id) {
  return MENU.find((m) => m.id === id);
}
const PAJAK = 0.1,
  DISKON_MIN = 100000,
  DISKON = 0.1,
  JARAK_MAX = 15;
function hitungOngkir(km) {
  return km <= 2 ? 5000 : 5000 + Math.ceil(km - 2) * 2500;
}
const PROMO = { AYAM10: 0.1, HEMAT5: 0.05 };
let promoAktif = "";
// Foto menu: hasil unggahan admin (data URL) atau file di folder img/. Tanpa foto, dipakai gambar pengganti.
function gambar(m) {
  if (typeof m.foto === "string" && m.foto.startsWith("data:image/")) return m.foto;
  return FOTO.includes(m.id) ? "img/menu-" + m.id + ".jpg" : "img/menu-0.svg";
}
const BANK = { nama: "BCA", no: "1234567890", an: "Kremes & Co." }; // GANTI dengan rekening asli
function aksiBayar(t) {
  if (t.bayar === "Transfer")
    return `<label class="unggah">Upload bukti transfer<input type="file" accept="image/*" class="bukti-in" data-id="${esc(t.id)}"></label>`;
  return `<span class="hitung" data-id="${esc(t.id)}">Menunggu pembayaran... (simulasi)</span>`; // QRIS
}
function infoBayar(t) {
  if (t.bayar === "Tunai")
    return `<p>Siapkan uang <b>${rupiah(t.uang)}</b>. Kembalian <b>${rupiah(t.kembali)}</b>.</p><small>Bayar di kasir saat pesanan diambil.</small>`;
  if (t.bayar === "QRIS")
    return `<p>Scan QRIS dan bayar <b>${rupiah(t.total)}</b>.</p><img class="qris" src="img/qris.png" alt="Kode QRIS" width="200" onerror="this.hidden=true"><small>QRIS simulasi untuk demo</small>`;
  const nominal = t.total + (t.kodeUnik || 0);
  return `<p class="nominal">${rupiah(nominal)}</p><small>Sudah termasuk kode unik ${t.kodeUnik || 0}. Nominal harus sama persis.</small>
  <p>${BANK.nama} <b>${BANK.no}</b><br>a.n. ${BANK.an}</p><button type="button" class="btn kecil ghost salin">Salin no. rekening</button>`;
}
function updateBayar() {
  const tunai = document.getElementById("bayar").value === "Tunai";
  document.getElementById("tunaiWrap").hidden = !tunai;
  const selisih = (parseInt(document.getElementById("uang").value) || 0) - hitung().total;
  document.getElementById("kembali").textContent =
    selisih >= 0 ? "Kembalian: " + rupiah(selisih) : "Kurang: " + rupiah(-selisih);
}
// ===== Helper =====
function rupiah(n) {
  return "Rp" + n.toLocaleString("id-ID");
}
function baca(k) {
  try {
    return JSON.parse(localStorage.getItem(k)) || [];
  } catch (e) {
    return [];
  }
}
// Mengamankan teks dari pengguna sebelum dimasukkan ke innerHTML (mencegah XSS)
function esc(teks) {
  return String(teks).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
}
// Menyimpan ke LocalStorage; bila penyimpanan penuh, tampilkan pesan (tidak crash)
function simpan(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch (e) {
    toast("Penyimpanan browser penuh. Hapus sebagian riwayat transaksi.");
    return false;
  }
}
function toast(pesan) {
  $("#toast").stop(true, true).text(pesan).fadeIn(200).delay(1400).fadeOut(400);
} // jQuery

// ===== Menu =====
function kartu(m) {
  return `<article class="card k-${m.kategori}"><img class="detail" data-id="${m.id}" src="${esc(gambar(m))}" alt="${esc(m.nama)}" width="400" height="260" loading="lazy" onerror="this.onerror=null;this.src='img/menu-0.svg'">
  <span class="tag">${esc(m.kategori)}</span><h3>${esc(m.nama)}</h3><p>${esc(m.desk)}</p>
  <div class="row"><strong>${rupiah(m.harga)}</strong><span><button class="btn kecil ghost detail" data-id="${m.id}">Detail</button> <button class="btn kecil add" data-id="${m.id}">Tambah</button></span></div></article>`;
}
function tampilMenu(kat, kata) {
  const el = document.getElementById("daftarMenu");
  let html = "";
  for (const m of MENU) {
    // looping
    const cocok =
      (kat === "Semua" || m.kategori === kat) && m.nama.toLowerCase().includes(kata.toLowerCase());
    if (cocok) html += kartu(m); // selection
  }
  el.innerHTML = html || '<p class="kosong">Menu tidak ditemukan.</p>';
}

// ===== Keranjang =====
const PEDAS = ["Tidak pedas", "Level 1", "Level 2", "Level 3"];
function bisaPedas(m) {
  return m.kategori === "Ayam" || m.kategori === "Paket";
}
// Isi keranjang hanya menu yang masih ada (menu yang dihapus admin otomatis dibuang)
function isiKeranjang() {
  const cart = baca("cart"),
    valid = cart.filter((i) => cariMenu(i.id));
  if (valid.length !== cart.length) simpan("cart", valid);
  return valid;
}
function tambah(id, lv) {
  const m = cariMenu(id);
  if (!m) return;
  if (lv === undefined) lv = bisaPedas(m) ? 1 : 0;
  const cart = baca("cart");
  const ada = cart.find((i) => i.id === id && (i.lv || 0) === lv);
  if (ada) ada.qty++;
  else cart.push({ id: id, lv: lv, qty: 1 });
  simpan("cart", cart);
  tampilKeranjang();
  toast(
    m.nama + (bisaPedas(m) ? " (" + PEDAS[lv] + ")" : "") + " masuk keranjang (" + jumlahItem() + " item)",
  );
}
function ubahLevel(id, lama, baru) {
  const cart = baca("cart");
  const a = cart.find((i) => i.id === id && (i.lv || 0) === lama);
  const b = cart.find((i) => i.id === id && (i.lv || 0) === baru);
  if (a) {
    if (b && b !== a) {
      b.qty += a.qty;
      cart.splice(cart.indexOf(a), 1);
    } else a.lv = baru;
  }
  simpan("cart", cart);
  tampilKeranjang();
}
function ubahQty(id, lv, d) {
  let cart = baca("cart");
  for (const i of cart) if (i.id === id && (i.lv || 0) === lv) i.qty += d;
  cart = cart.filter((i) => i.qty > 0);
  simpan("cart", cart);
  tampilKeranjang();
}
function hitung() {
  let sub = 0;
  for (const i of isiKeranjang()) sub += cariMenu(i.id).harga * i.qty;
  const diskon = sub >= DISKON_MIN ? Math.round(sub * DISKON) : 0;
  const promo = PROMO[promoAktif] ? Math.round(sub * PROMO[promoAktif]) : 0;
  const pajak = Math.round((sub - diskon - promo) * PAJAK);
  const tipe = document.getElementById("tipe");
  const j = document.getElementById("jarak"),
    km = j ? parseFloat(j.value) || 0 : 0;
  const ongkir = sub > 0 && tipe && tipe.value === "Antar" ? hitungOngkir(km) : 0;
  return { sub, diskon, promo, pajak, ongkir, total: sub - diskon - promo + pajak + ongkir };
}
function jumlahItem() {
  return isiKeranjang().reduce((a, i) => a + i.qty, 0);
}
function updateBadge() {
  const b = document.getElementById("badge");
  if (b) {
    b.textContent = jumlahItem();
    $(b).stop(true, true).fadeOut(80).fadeIn(160);
  }
}
function tampilKeranjang() {
  updateBadge();
  if (!document.getElementById("keranjang")) return; // halaman tanpa keranjang
  const cart = isiKeranjang();
  let html = "";
  for (const i of cart) {
    const m = cariMenu(i.id),
      lv = i.lv || 0;
    const pil = bisaPedas(m)
      ? `<select class="lv" data-id="${i.id}" data-lv="${lv}" aria-label="Level pedas ${esc(m.nama)}">${PEDAS.map((p, n) => `<option value="${n}" ${n === lv ? "selected" : ""}>${p}</option>`).join("")}</select>`
      : "";
    html += `<div class="item"><div>${esc(m.nama)}<small>${rupiah(m.harga)} x ${i.qty} = ${rupiah(m.harga * i.qty)}</small>${pil}</div>
    <div class="qty"><button data-id="${i.id}" data-lv="${lv}" data-d="-1" aria-label="Kurangi ${esc(m.nama)}">-</button><span>${i.qty}</span><button data-id="${i.id}" data-lv="${lv}" data-d="1" aria-label="Tambah ${esc(m.nama)}">+</button></div></div>`;
  }
  document.getElementById("keranjang").innerHTML =
    html || '<p class="kosong">Keranjang masih kosong. Pilih menu di sebelah kiri.</p>';
  const t = hitung();
  document.getElementById("tSub").textContent = rupiah(t.sub);
  document.getElementById("tDis").textContent = "-" + rupiah(t.diskon);
  document.getElementById("tPjk").textContent = rupiah(t.pajak);
  document.getElementById("tPromo").textContent = "-" + rupiah(t.promo);
  document.getElementById("tOng").textContent = rupiah(t.ongkir);
  document.getElementById("tTot").textContent = rupiah(t.total);
  if (document.getElementById("bayar")) updateBayar();
}

// ===== Validasi & checkout =====
function validasi() {
  let ok = true;
  const aturan = [
    ["nama", "eNama", (v) => v.trim().length >= 3, "Nama minimal 3 huruf."],
    ["hp", "eHp", (v) => /^08\d{8,11}$/.test(v), "No. HP harus diawali 08 dan 10-13 digit."],
    ["tipe", "eTipe", (v) => v !== "", "Pilih tipe pesanan."],
  ];
  for (const [id, eid, cek, pesan] of aturan) {
    const el = document.getElementById(id);
    const salah = !cek(el.value);
    el.classList.toggle("salah", salah);
    document.getElementById(eid).textContent = salah ? pesan : "";
    if (salah) ok = false;
  }
  const antar = document.getElementById("tipe").value === "Antar";
  const jr = document.getElementById("jarak"),
    km = parseFloat(jr.value);
  const salahJ = antar && !(km >= 0.5 && km <= JARAK_MAX);
  jr.classList.toggle("salah", salahJ);
  document.getElementById("eJarak").textContent = salahJ
    ? "Jarak harus 0,5 sampai " + JARAK_MAX + " km."
    : "";
  if (salahJ) ok = false;
  const tunai = document.getElementById("bayar").value === "Tunai";
  const kurang = tunai && (parseInt(document.getElementById("uang").value) || 0) < hitung().total;
  document.getElementById("uang").classList.toggle("salah", kurang);
  document.getElementById("eUang").textContent = kurang ? "Uang tunai kurang dari total bayar." : "";
  if (kurang) ok = false;
  return ok;
}
function checkout(e) {
  e.preventDefault();
  if (isiKeranjang().length === 0) {
    toast("Keranjang masih kosong.");
    return;
  }
  if (!validasi()) return;
  const t = hitung();
  const trx = {
    id: "TRX" + Date.now().toString().slice(-8),
    waktu: new Date().toLocaleString("id-ID"),
    nama: document.getElementById("nama").value.trim(),
    hp: document.getElementById("hp").value,
    tipe: document.getElementById("tipe").value,
    jarak:
      document.getElementById("tipe").value === "Antar"
        ? parseFloat(document.getElementById("jarak").value)
        : 0,
    bayar: document.getElementById("bayar").value,
    catatan: document.getElementById("catatan").value.trim(),
    items: isiKeranjang().map((i) => {
      const m = cariMenu(i.id);
      return { nama: m.nama, qty: i.qty, harga: m.harga, level: bisaPedas(m) ? PEDAS[i.lv || 0] : "" };
    }),
    sub: t.sub,
    diskon: t.diskon,
    promo: t.promo,
    ongkir: t.ongkir,
    pajak: t.pajak,
    total: t.total,
    antrian: nextAntrian(),
    status: "Diproses",
    kodeUnik:
      document.getElementById("bayar").value === "Transfer" ? 100 + Math.floor(Math.random() * 900) : 0,
    statusBayar:
      document.getElementById("bayar").value === "Tunai" ? "Bayar di kasir" : "Menunggu pembayaran",
    uang: parseInt(document.getElementById("uang").value) || 0,
    kembali:
      document.getElementById("bayar").value === "Tunai"
        ? (parseInt(document.getElementById("uang").value) || 0) - t.total
        : 0,
  };
  const semua = baca("trx");
  semua.unshift(trx);
  simpan("trx", semua);
  simpan("cart", []);
  promoAktif = "";
  document.getElementById("kode").value = "";
  e.target.reset();
  document.getElementById("jarakWrap").hidden = true;
  tampilKeranjang();
  document.getElementById("struk").innerHTML = buatStruk(trx);
  document.getElementById("struk").scrollIntoView({ block: "start" });
  jalankanQRIS();
  toast("Pesanan berhasil dibuat");
}

// ===== Riwayat =====
function tampilRiwayat() {
  const semua = baca("trx"),
    fs = document.getElementById("fStatus").value;
  const data = semua.filter((t) => fs === "Semua" || t.status === fs);
  let html = "",
    omzet = 0,
    nLunas = 0;
  const laris = {};
  for (const t of semua) {
    if ((t.statusBayar || "Lunas") === "Lunas") {
      omzet += t.total;
      nLunas++;
    }
    for (const i of t.items) laris[i.nama] = (laris[i.nama] || 0) + i.qty;
  }
  for (const t of data) {
    const daftar = t.items
      .map((i) => `${esc(i.nama)}${i.level ? " (" + esc(i.level) + ")" : ""} x${i.qty}`)
      .join(", ");
    html += `<article class="trx"><header><strong>${esc(t.antrian || "")} | ${esc(t.id)}</strong><span class="badge st-${t.status}">${t.status}</span></header>
    <p>${esc(t.waktu)}<br>${esc(t.nama)} (${esc(t.hp)}), ${esc(t.tipe)}${t.jarak ? " (" + t.jarak + " km)" : ""}, ${esc(t.bayar)}<br>${daftar}${t.catatan ? "<br>Catatan: " + esc(t.catatan) : ""}</p>
    <p>Total <strong>${rupiah(t.total)}</strong> (${t.bayar}) <span class="badge ${(t.statusBayar || "Lunas") === "Lunas" ? "st-Selesai" : "st-Diproses"}">${t.statusBayar || "Lunas"}</span>${(t.statusBayar || "Lunas") === "Lunas" || t.bayar === "QRIS" ? "" : ` <button class="btn kecil lunas" data-id="${esc(t.id)}">Tandai lunas</button>`}</p>
    ${t.bukti ? `<p>Bukti transfer (nominal ${rupiah(t.total + (t.kodeUnik || 0))}):<br><img class="bukti" src="${t.bukti}" alt="Bukti transfer ${esc(t.id)}"></p>` : t.kodeUnik ? `<p>Nominal transfer: <b>${rupiah(t.total + t.kodeUnik)}</b></p>` : ""}<select class="status" data-id="${esc(t.id)}" aria-label="Ubah status">${["Diproses", "Siap", "Selesai"].map((s) => `<option ${s === t.status ? "selected" : ""}>${s}</option>`).join("")}</select>
    <button class="btn kecil hapus" data-id="${esc(t.id)}">Hapus</button></article>`;
  }
  document.getElementById("daftarTrx").innerHTML =
    html || '<p class="kosong">Tidak ada transaksi. <a href="menu.html">Buat pesanan</a>.</p>';
  document.getElementById("rJumlah").textContent = semua.length;
  document.getElementById("rOmzet").textContent = rupiah(omzet);
  document.getElementById("rRata").textContent = rupiah(nLunas ? Math.round(omzet / nLunas) : 0);
  const top = Object.entries(laris)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5),
    mx = top.length ? top[0][1] : 1;
  document.getElementById("chart").innerHTML =
    top
      .map(
        ([n, q]) =>
          `<div class="bar"><span>${esc(n)}</span><i style="width:${(q / mx) * 100}%"></i><b>${q}</b></div>`,
      )
      .join("") || '<p class="kosong">Belum ada data penjualan.</p>';
}

// ===== Inisialisasi & EventListener =====
document.addEventListener("DOMContentLoaded", function () {
  const halaman = document.body.dataset.page;
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.dataset.p === halaman) a.classList.add("on");
  });

  if (halaman === "index") {
    document.getElementById("favorit").innerHTML =
      MENU.filter((m) => m.fav)
        .map(kartu)
        .join("") || '<p class="kosong">Belum ada menu favorit.</p>';
    document.getElementById("jumlahMenu").textContent = MENU.length;
    document.getElementById("favorit").addEventListener("click", (e) => {
      if (e.target.classList.contains("add")) {
        tambah(+e.target.dataset.id);
      }
    });
  }
  if (halaman === "menu") {
    let kat = "Semua",
      kata = "";
    tampilMenu(kat, kata);
    tampilKeranjang();
    $("#filter button").on("click", function () {
      // jQuery: filter kategori
      $("#filter button").removeClass("aktif");
      $(this).addClass("aktif");
      kat = $(this).data("k");
      $("#daftarMenu").hide();
      tampilMenu(kat, kata);
      $("#daftarMenu").fadeIn(250);
    });
    document.getElementById("cari").addEventListener("input", (e) => {
      kata = e.target.value;
      tampilMenu(kat, kata);
    });
    document.getElementById("daftarMenu").addEventListener("click", (e) => {
      if (e.target.classList.contains("add")) tambah(+e.target.dataset.id);
    });
    document.getElementById("keranjang").addEventListener("click", (e) => {
      if (e.target.dataset.d) ubahQty(+e.target.dataset.id, +e.target.dataset.lv, +e.target.dataset.d);
    });
    document.getElementById("formPesan").addEventListener("submit", checkout);
  }
  if (halaman === "riwayat") {
    tampilRiwayat();
    document.getElementById("daftarTrx").addEventListener("change", (e) => {
      if (!e.target.classList.contains("status")) return;
      const data = baca("trx");
      let ditolak = false;
      for (const t of data)
        if (t.id === e.target.dataset.id) {
          if (e.target.value === "Selesai" && (t.statusBayar || "Lunas") !== "Lunas") ditolak = true;
          else t.status = e.target.value;
        }
      simpan("trx", data);
      tampilRiwayat();
      toast(ditolak ? "Tandai lunas dulu sebelum Selesai" : "Status diperbarui");
    });
    document.getElementById("daftarTrx").addEventListener("click", (e) => {
      if (!e.target.classList.contains("hapus")) return;
      simpan(
        "trx",
        baca("trx").filter((t) => t.id !== e.target.dataset.id),
      );
      tampilRiwayat();
    });
    document.getElementById("hapusSemua").addEventListener("click", () => {
      if (confirm("Hapus semua riwayat transaksi dan reset nomor antrian ke A001?")) {
        simpan("trx", []);
        localStorage.removeItem("antri");
        localStorage.removeItem("antriTgl");
        tampilRiwayat();
      }
    });
  }
});

// ===== Fitur lanjutan: antrian, promo, tema, ekspor CSV =====
function nextAntrian() {
  // nomor antrian direset otomatis setiap hari (mulai lagi dari A001)
  const d = new Date(),
    hari =
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0");
  const n = (localStorage.getItem("antriTgl") === hari ? +localStorage.getItem("antri") || 0 : 0) + 1;
  localStorage.setItem("antri", n);
  localStorage.setItem("antriTgl", hari);
  return "A" + String(n).padStart(3, "0");
}
function eksporCSV() {
  const baris = [["ID", "Antrian", "Waktu", "Nama", "Tipe", "Bayar", "Total", "Status"]];
  for (const t of baca("trx"))
    baris.push([t.id, t.antrian || "", t.waktu, t.nama, t.tipe, t.bayar, t.total, t.status]);
  const csv = baris.map((b) => b.map((v) => `"${v}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "transaksi.csv";
  a.click();
}
document.addEventListener("DOMContentLoaded", function () {
  document.documentElement.dataset.tema = localStorage.getItem("tema") || "terang";
  updateBadge();
  document.getElementById("tema").addEventListener("click", function () {
    const baru = document.documentElement.dataset.tema === "gelap" ? "terang" : "gelap";
    document.documentElement.dataset.tema = baru;
    localStorage.setItem("tema", baru);
  });
  const h = document.body.dataset.page;
  if (h === "menu") {
    document.getElementById("pakaiPromo").addEventListener("click", function () {
      const k = document.getElementById("kode").value.trim().toUpperCase();
      promoAktif = PROMO[k] ? k : "";
      toast(promoAktif ? "Promo " + k + " dipakai" : "Kode promo tidak valid");
      tampilKeranjang();
    });
    document.getElementById("tipe").addEventListener("change", function () {
      document.getElementById("jarakWrap").hidden = this.value !== "Antar";
      tampilKeranjang();
    });
    document.getElementById("jarak").addEventListener("input", tampilKeranjang);
    document.getElementById("bayar").addEventListener("change", updateBayar);
    document.getElementById("uang").addEventListener("input", updateBayar);
    document.getElementById("keranjang").addEventListener("change", (e) => {
      if (e.target.classList.contains("lv"))
        ubahLevel(+e.target.dataset.id, +e.target.dataset.lv, +e.target.value);
    });
    document.getElementById("struk").addEventListener("click", (e) => {
      if (e.target.id === "cetak") window.print();
    });
    // Datang dari tombol Keranjang di halaman lain (menu.html#pesanan-kamu): langsung ke panel pesanan
    if (location.hash === "#pesanan-kamu")
      document.getElementById("pesanan-kamu").scrollIntoView({ block: "start" });
  }
  if (h === "riwayat") {
    document.getElementById("fStatus").addEventListener("change", tampilRiwayat);
    document.getElementById("csv").addEventListener("click", eksporCSV);
  }
});

// ===== Modal detail menu =====
function bukaDetail(id) {
  const m = cariMenu(id);
  if (!m) return;
  document.getElementById("mImg").src = gambar(m);
  document.getElementById("mImg").alt = m.nama;
  document.getElementById("mKat").textContent = m.kategori;
  document.getElementById("mJudul").textContent = m.nama;
  document.getElementById("mDesk").textContent = m.desk;
  document.getElementById("mList").innerHTML =
    (m.isi ? `<li>Isi: ${esc(m.isi)}</li>` : "") + (m.rasa ? `<li>Rasa asli: ${esc(m.rasa)}</li>` : "");
  document.getElementById("mHarga").textContent = rupiah(m.harga);
  document.getElementById("mTambah").dataset.id = id;
  document.getElementById("mLevelWrap").hidden = !bisaPedas(m);
  document.getElementById("mLevel").value = 1;
  $("#modal").addClass("buka");
  document.getElementById("tutup").focus();
}
function tutupDetail() {
  $("#modal").removeClass("buka");
}
document.addEventListener("DOMContentLoaded", function () {
  if (!document.getElementById("modal")) return;
  document.addEventListener("click", function (e) {
    const d = e.target.closest(".detail");
    if (d) bukaDetail(+d.dataset.id);
    if (e.target.id === "tutup" || e.target.id === "modal") tutupDetail();
    if (e.target.id === "mTambah") {
      tambah(
        +e.target.dataset.id,
        document.getElementById("mLevelWrap").hidden ? undefined : +document.getElementById("mLevel").value,
      );
      tutupDetail();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") tutupDetail();
  });
});

// ===== Admin (login simulasi) dan halaman Pesanan Saya =====
const ADMIN = { user: "admin", pass: "kremes2026" }; // simulasi, bukan keamanan sungguhan
// Mengosongkan form login (password tidak dibiarkan tersimpan di kolom) dan menyembunyikan password lagi
function resetFormLogin() {
  document.getElementById("pAdmin").value = "";
  document.getElementById("pAdmin").type = "password";
  document.getElementById("lihatPw").checked = false;
  document.getElementById("eLogin").textContent = "";
}
function tampilStatusAdmin() {
  const masuk = sessionStorage.getItem("admin") === "1";
  document.getElementById("login").hidden = masuk;
  document.getElementById("panelAdmin").hidden = !masuk;
}
function cariPesanan(no) {
  const hasil = baca("trx").filter(
      (t) => t.id.toUpperCase() === no || (t.antrian || "").toUpperCase() === no,
    ),
    langkah = ["Diproses", "Siap", "Selesai"];
  let html = "";
  for (const t of hasil) {
    const idx = langkah.indexOf(t.status);
    const daftar = t.items
      .map((i) => `${esc(i.nama)}${i.level ? " (" + esc(i.level) + ")" : ""} x${i.qty}`)
      .join(", ");
    html += `<article class="trx"><header><strong>Antrian ${esc(t.antrian || "-")}</strong><span>${esc(t.waktu)}</span></header>
    <ol class="langkah">${langkah.map((l, n) => `<li class="${n <= idx ? "on" : ""}">${l}</li>`).join("")}</ol>
    <p>${daftar}</p><p>Total <strong>${rupiah(t.total)}</strong> (${esc(t.bayar)}, ${esc(t.statusBayar || "Lunas")})</p>${t.statusBayar === "Menunggu pembayaran" ? `<div class="caraBayar">${infoBayar(t)}<br>${aksiBayar(t)}</div>` : ""}</article>`;
  }
  document.getElementById("hasilPesanan").innerHTML =
    html || '<p class="kosong">Pesanan tidak ditemukan. Cek kembali nomor di struk kamu.</p>';
  jalankanQRIS();
}
document.addEventListener("DOMContentLoaded", function () {
  const h = document.body.dataset.page;
  if (h === "riwayat") {
    // halaman admin
    tampilStatusAdmin();
    initKelolaMenu();
    document.getElementById("formLogin").addEventListener("submit", function (e) {
      e.preventDefault();
      const u = document.getElementById("uAdmin").value.trim(),
        p = document.getElementById("pAdmin").value;
      if (u === ADMIN.user && p === ADMIN.pass) {
        sessionStorage.setItem("admin", "1");
        resetFormLogin();
        tampilStatusAdmin();
      } else document.getElementById("eLogin").textContent = "Username atau password salah.";
    });
    // Kotak "Tampilkan password": ganti jenis kolom antara password dan teks biasa
    document.getElementById("lihatPw").addEventListener("change", function () {
      document.getElementById("pAdmin").type = this.checked ? "text" : "password";
    });
    document.getElementById("keluar").addEventListener("click", function () {
      sessionStorage.removeItem("admin");
      resetFormLogin();
      tampilStatusAdmin();
    });
    document.getElementById("daftarTrx").addEventListener("click", function (e) {
      if (!e.target.classList.contains("lunas")) return;
      const data = baca("trx");
      for (const t of data) if (t.id === e.target.dataset.id) t.statusBayar = "Lunas";
      simpan("trx", data);
      tampilRiwayat();
      toast("Pembayaran dikonfirmasi");
    });
  }
  if (h === "pesanan") {
    function cari(no) {
      no = no.trim().toUpperCase();
      const salah = !/^(A\d{3,}|TRX\d{8})$/.test(no);
      document.getElementById("eCari").textContent = salah
        ? "Format nomor salah. Contoh: A001 atau TRX12345678."
        : "";
      if (!salah) cariPesanan(no);
    }
    document.getElementById("formCari").addEventListener("submit", function (e) {
      e.preventDefault();
      cari(document.getElementById("cariNo").value);
    });
    const awal = new URLSearchParams(location.search).get("no"); // dari tautan struk
    if (awal) {
      document.getElementById("cariNo").value = awal;
      cari(awal);
    }
  }
});

// ===== Konfirmasi pembayaran oleh pembeli (QRIS/Transfer) dan salin rekening =====
document.addEventListener("click", function (e) {
  if (e.target.classList.contains("salin")) {
    if (navigator.clipboard)
      navigator.clipboard.writeText(BANK.no).then(
        () => toast("Nomor rekening disalin"),
        () => toast("No. rekening: " + BANK.no),
      );
    else toast("No. rekening: " + BANK.no);
    return;
  }
});

// ===== Upload bukti transfer (gambar dikecilkan lalu disimpan di LocalStorage) =====
document.addEventListener("change", function (e) {
  if (!e.target.classList.contains("bukti-in") || !e.target.files[0]) return;
  const input = e.target,
    id = input.dataset.id,
    fr = new FileReader();
  fr.onload = function () {
    const img = new Image();
    img.onload = function () {
      const k = Math.min(1, 600 / img.width),
        c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const data = baca("trx");
      for (const t of data)
        if (t.id === id) {
          t.bukti = c.toDataURL("image/jpeg", 0.7);
          t.statusBayar = "Menunggu konfirmasi";
        }
      simpan("trx", data);
      toast("Bukti transfer terkirim, menunggu konfirmasi admin");
      const s = document.getElementById("sBayar");
      if (s) s.textContent = "Menunggu konfirmasi";
      input.parentElement.hidden = true;
      if (document.body.dataset.page === "pesanan")
        cariPesanan(document.getElementById("cariNo").value.trim().toUpperCase());
    };
    img.src = fr.result;
  };
  fr.readAsDataURL(input.files[0]);
});

// ===== Simulasi notifikasi pembayaran QRIS (otomatis lunas setelah 10 detik) =====
const qrisAktif = new Set();
function jalankanQRIS() {
  document.querySelectorAll(".hitung").forEach(function (el) {
    const id = el.dataset.id;
    if (qrisAktif.has(id)) return;
    qrisAktif.add(id);
    let sisa = 10;
    const timer = setInterval(function () {
      sisa--;
      const label = document.querySelectorAll('.hitung[data-id="' + id + '"]');
      label.forEach((x) => (x.textContent = "Menunggu pembayaran... " + sisa + " dtk (simulasi)"));
      if (sisa > 0) return;
      clearInterval(timer);
      qrisAktif.delete(id);
      const data = baca("trx");
      for (const t of data) if (t.id === id) t.statusBayar = "Lunas";
      simpan("trx", data);
      toast("Pembayaran QRIS diterima");
      label.forEach((x) => (x.textContent = "Pembayaran QRIS diterima"));
      const st = document.getElementById("sBayar");
      if (st) {
        st.textContent = "Lunas";
        st.className = "badge st-Selesai";
      }
      if (document.body.dataset.page === "pesanan")
        cariPesanan(document.getElementById("cariNo").value.trim().toUpperCase());
    }, 1000);
  });
}

// ===== Struk pesanan (kartu terstruktur) =====
function buatStruk(t) {
  const lunas = t.statusBayar === "Lunas";
  const baris = t.items
    .map(
      (i) =>
        `<li><span>${esc(i.nama)}${i.level ? " (" + esc(i.level) + ")" : ""} x${i.qty}</span><span>${rupiah(i.harga * i.qty)}</span></li>`,
    )
    .join("");
  const rinci = [
    ["Subtotal", t.sub],
    ["Diskon", -t.diskon],
    ["Promo", -t.promo],
    ["Pajak 10%", t.pajak],
    ["Ongkir", t.ongkir],
  ]
    .filter((r) => r[1] !== 0)
    .map((r) => `<li><span>${r[0]}</span><span>${r[1] < 0 ? "-" : ""}${rupiah(Math.abs(r[1]))}</span></li>`)
    .join("");
  const menit = 10 + t.items.reduce((a, i) => a + i.qty, 0) * 2;
  return `<div class="nota"><div class="nota-atas"><small>Nomor antrian</small><big>${esc(t.antrian)}</big>
    <span class="badge ${lunas ? "st-Selesai" : "st-Diproses"}" id="sBayar">${esc(t.statusBayar)}</span></div>
    <p class="meta">${esc(t.id)} | ${esc(t.nama)} | ${esc(t.tipe)}${t.jarak ? " (" + t.jarak + " km)" : ""}<br>${esc(t.waktu)}</p>
    <ul class="rincian">${baris}</ul><ul class="rincian kecil">${rinci}</ul>
    <p class="grand"><span>Total</span><span>${rupiah(t.total)}</span></p>
    <div class="caraBayar"><h4>Cara bayar: ${esc(t.bayar)}</h4>${infoBayar(t)}${t.bayar !== "Tunai" ? aksiBayar(t) : ""}</div>
    <p class="meta">Estimasi siap: ${menit} menit</p>
    <div class="aksi"><button class="btn kecil ghost" id="cetak" type="button">Cetak struk</button><a class="btn kecil" href="pesanan.html?no=${encodeURIComponent(t.antrian)}">Pantau pesanan</a></div></div>`;
}

// ===== Kelola menu (admin): Create, Read, Update, Delete =====
let fotoBaru = ""; // foto hasil unggahan di form (sudah dikecilkan), disimpan sebagai data URL
function simpanMenu() {
  if (simpan("menu", MENU)) return true;
  MENU = muatMenu(); // gagal menyimpan: kembalikan ke data terakhir yang tersimpan
  return false;
}
function idMenuBaru() {
  return MENU.reduce((mx, m) => Math.max(mx, m.id), 0) + 1;
}
function kecilkanFoto(file, lebarMaks, sukses) {
  const fr = new FileReader();
  fr.onload = function () {
    const img = new Image();
    img.onload = function () {
      const k = Math.min(1, lebarMaks / img.width),
        c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      sukses(c.toDataURL("image/jpeg", 0.75));
    };
    img.onerror = () => toast("File gambar tidak bisa dibaca.");
    img.src = fr.result;
  };
  fr.readAsDataURL(file);
}
// READ: tampilkan semua menu beserta tombol Edit dan Hapus
function tampilDaftarMenu() {
  let html = "";
  for (const m of MENU) {
    html += `<article class="mrow"><img src="${esc(gambar(m))}" alt="" width="72" height="48" loading="lazy" onerror="this.onerror=null;this.src='img/menu-0.svg'">
    <div><strong>${esc(m.nama)}</strong>${m.fav ? ' <span class="badge st-Siap">Favorit</span>' : ""}<small>${esc(m.kategori)} | ${rupiah(m.harga)}</small></div>
    <span class="mrow-aksi"><button class="btn kecil ghost edit-menu" data-id="${m.id}" type="button">Edit</button><button class="btn kecil hapus-menu" data-id="${m.id}" type="button">Hapus</button></span></article>`;
  }
  document.getElementById("daftarMenuAdmin").innerHTML =
    html || '<p class="kosong">Belum ada menu. Tambahkan lewat formulir di atas.</p>';
  document.getElementById("jumlahMenuAdmin").textContent = MENU.length;
}
function resetFormMenu() {
  document.getElementById("formMenu").reset();
  document.getElementById("fmId").value = "";
  document.getElementById("judulFormMenu").textContent = "Tambah menu baru";
  document.getElementById("fmSimpan").textContent = "Simpan menu";
  document.getElementById("fmBatal").hidden = true;
  document.getElementById("fmPrev").hidden = true;
  fotoBaru = "";
  for (const el of document.querySelectorAll("#formMenu .salah")) el.classList.remove("salah");
  for (const el of document.querySelectorAll("#formMenu .err")) el.textContent = "";
}
// Validasi form menu; mengembalikan data bersih bila benar, atau null bila ada yang salah
function validasiMenu() {
  const idEdit = +document.getElementById("fmId").value || 0;
  const nama = document.getElementById("fmNama").value.trim(),
    kat = document.getElementById("fmKat").value;
  const harga = Number(document.getElementById("fmHarga").value);
  const desk = document.getElementById("fmDesk").value.trim(),
    isi = document.getElementById("fmIsi").value.trim();
  const kembar = MENU.some((m) => m.id !== idEdit && m.nama.toLowerCase() === nama.toLowerCase());
  const aturan = [
    [
      "fmNama",
      "efmNama",
      nama.length >= 3 && nama.length <= 40 && !kembar,
      kembar ? "Nama menu sudah dipakai." : "Nama menu 3 sampai 40 karakter.",
    ],
    ["fmKat", "efmKat", KATEGORI.includes(kat), "Pilih kategori."],
    [
      "fmHarga",
      "efmHarga",
      Number.isInteger(harga) && harga >= 1000 && harga <= 1000000,
      "Harga bilangan bulat 1.000 sampai 1.000.000.",
    ],
    ["fmDesk", "efmDesk", desk.length >= 5 && desk.length <= 100, "Deskripsi 5 sampai 100 karakter."],
    ["fmIsi", "efmIsi", isi.length <= 100, "Isi maksimal 100 karakter."],
  ];
  let ok = true;
  for (const [id, eid, benar, pesan] of aturan) {
    document.getElementById(id).classList.toggle("salah", !benar);
    document.getElementById(eid).textContent = benar ? "" : pesan;
    if (!benar) ok = false;
  }
  return ok ? { nama, kategori: kat, harga, desk, isi } : null;
}
// CREATE dan UPDATE: menu baru bila fmId kosong, ubah menu yang ada bila fmId terisi
function simpanFormMenu(e) {
  e.preventDefault();
  const d = validasiMenu();
  if (!d) return;
  const idEdit = +document.getElementById("fmId").value || 0;
  const fav = document.getElementById("fmFav").checked;
  if (idEdit) {
    const m = cariMenu(idEdit);
    Object.assign(m, {
      nama: d.nama,
      kategori: d.kategori,
      harga: d.harga,
      desk: d.desk,
      isi: d.isi,
      fav: fav,
    });
    if (fotoBaru) m.foto = fotoBaru;
  } else {
    const m = {
      id: idMenuBaru(),
      nama: d.nama,
      kategori: d.kategori,
      harga: d.harga,
      desk: d.desk,
      isi: d.isi,
      fav: fav,
    };
    if (fotoBaru) m.foto = fotoBaru;
    MENU.push(m);
  }
  if (!simpanMenu()) return;
  toast(idEdit ? "Menu diperbarui" : "Menu ditambahkan");
  resetFormMenu();
  tampilDaftarMenu();
}
function isiFormMenu(m) {
  resetFormMenu();
  document.getElementById("fmId").value = m.id;
  document.getElementById("fmNama").value = m.nama;
  document.getElementById("fmKat").value = m.kategori;
  document.getElementById("fmHarga").value = m.harga;
  document.getElementById("fmDesk").value = m.desk;
  document.getElementById("fmIsi").value = m.isi || "";
  document.getElementById("fmFav").checked = !!m.fav;
  const prev = document.getElementById("fmPrev");
  prev.src = gambar(m);
  prev.hidden = false;
  document.getElementById("judulFormMenu").textContent = "Edit menu";
  document.getElementById("fmSimpan").textContent = "Simpan perubahan";
  document.getElementById("fmBatal").hidden = false;
  document.getElementById("formMenu").scrollIntoView({ block: "start" });
  document.getElementById("fmNama").focus();
}
function pilihTab(kelolaMenu) {
  document.getElementById("bagTrx").hidden = kelolaMenu;
  document.getElementById("bagMenu").hidden = !kelolaMenu;
  document.getElementById("tabTrx").classList.toggle("aktif", !kelolaMenu);
  document.getElementById("tabMenu").classList.toggle("aktif", kelolaMenu);
  document.getElementById("tabTrx").setAttribute("aria-selected", String(!kelolaMenu));
  document.getElementById("tabMenu").setAttribute("aria-selected", String(kelolaMenu));
}
function initKelolaMenu() {
  tampilDaftarMenu();
  document.getElementById("tabTrx").addEventListener("click", () => pilihTab(false));
  document.getElementById("tabMenu").addEventListener("click", () => pilihTab(true));
  document.getElementById("formMenu").addEventListener("submit", simpanFormMenu);
  document.getElementById("fmBatal").addEventListener("click", resetFormMenu);
  document.getElementById("fmFoto").addEventListener("change", function () {
    const f = this.files[0],
      err = document.getElementById("efmFoto");
    fotoBaru = "";
    err.textContent = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      err.textContent = "File harus berupa gambar.";
      this.value = "";
      return;
    }
    kecilkanFoto(f, 640, function (data) {
      fotoBaru = data;
      const prev = document.getElementById("fmPrev");
      prev.src = data;
      prev.hidden = false;
    });
  });
  document.getElementById("daftarMenuAdmin").addEventListener("click", function (e) {
    const id = +e.target.dataset.id,
      m = cariMenu(id);
    if (!m) return;
    if (e.target.classList.contains("edit-menu")) isiFormMenu(m);
    if (e.target.classList.contains("hapus-menu")) {
      // DELETE
      if (!confirm('Hapus menu "' + m.nama + '"? Riwayat transaksi lama tidak terpengaruh.')) return;
      MENU = MENU.filter((x) => x.id !== id);
      if (simpanMenu()) {
        toast("Menu dihapus");
        resetFormMenu();
        tampilDaftarMenu();
      }
    }
  });
  document.getElementById("resetMenu").addEventListener("click", function () {
    if (!confirm("Kembalikan semua menu ke daftar awal? Menu tambahan dan perubahan akan hilang.")) return;
    localStorage.removeItem("menu");
    MENU = muatMenu();
    toast("Menu dikembalikan ke daftar awal");
    resetFormMenu();
    tampilDaftarMenu();
  });
}

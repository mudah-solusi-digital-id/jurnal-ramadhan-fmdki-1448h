/* ==========================================================================
   akses.js : pintu kode akses, tanda lisensi cetak, dan aturan cetak

   Dipasang di <head> SEMUA halaman, sesudah kode-akses.js:
     <script src="kode-akses.js"></script>
     <script src="akses.js"></script>

   1. Kode akses
      Pembeli memasukkan kode dari email atau WA (FMDKI-XXXX-XXXX).
      Kode dicocokkan dengan sidik jari di kode-akses.js (kode aslinya tidak ada di situs).
      Kode berlaku 12 jam, lalu diminta lagi. Isi jurnal TIDAK ikut terhapus.
      Kode yang dicabut (sidik jarinya dihapus) langsung tidak bisa dipakai.

   2. Tanda lisensi
      Setiap halaman cetak/PDF diberi nama pemilik (dari Profil) dan kodenya:
      baris kecil di atas, tulisan samar miring di tengah, dan baris kecil di bawah.

   3. Aturan cetak
      Halaman hanya bisa dicetak kalau halaman itu memanggil
      AksesJurnal.aturCetak(true). Selain itu hasil cetaknya hanya berisi pesan.
   ========================================================================== */

(function () {
  const GARAM = "FMDKI-1448|";
  const KUNCI = "jurnal-akses";
  const LAMA_BERLAKU = 12 * 60 * 60 * 1000; // 12 jam
  const skrip = document.currentScript;
  const akar = skrip ? skrip.src.replace(/akses\.js(\?.*)?$/, "") : "";
  const daftar = new Set(typeof KODE_AKSES !== "undefined" ? KODE_AKSES : []);

  function bacaSesi() {
    try { return JSON.parse(localStorage.getItem(KUNCI)) || null; } catch (err) { return null; }
  }
  const sesi = bacaSesi();
  const dicabut = !!(sesi && sesi.h && !daftar.has(sesi.h));
  const sah = !!(sesi && daftar.has(sesi.h) && typeof sesi.sampai === "number" && Date.now() < sesi.sampai);

  /* ============ GAYA: pintu, tanda lisensi, pesan cetak ============ */
  const gaya = document.createElement("style");
  gaya.textContent = [
    "html.terkunci, html.terkunci body { overflow: hidden !important; background: #fffdfa !important; }",
    "html.terkunci body > *:not(.gerbang-akses) { display: none !important; }",
    ".gerbang-akses { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center;",
    "  padding: 24px; overflow-y: auto; background: linear-gradient(160deg, #e2efe2, #ffffff 45%, #f9e4eb); font-family: 'Plus Jakarta Sans', Arial, sans-serif; }",
    ".gerbang-kartu { width: min(420px, 100%); padding: 28px 24px; border-radius: 24px; background: rgba(255,255,255,0.94);",
    "  box-shadow: 0 18px 50px rgba(63,102,80,0.18); text-align: center; color: #2f4a3c; }",
    ".gerbang-logo { display: flex; justify-content: center; gap: 14px; margin-bottom: 14px; }",
    ".gerbang-logo img { height: 40px; }",
    ".gerbang-kartu h1 { margin: 0 0 6px; font-family: 'Playfair Display', Georgia, serif; font-size: 1.55rem; color: #3f6650; }",
    ".gerbang-kartu p { margin: 0 0 16px; font-size: 0.92rem; line-height: 1.5; color: #4a554f; }",
    ".gerbang-kartu input { width: 100%; box-sizing: border-box; min-height: 52px; padding: 0 14px; border: 2px solid #b7d3bc; border-radius: 14px;",
    "  font: 700 1.15rem Consolas, 'Courier New', monospace; letter-spacing: 0.06em; text-align: center; text-transform: uppercase; color: #2f4a3c; }",
    ".gerbang-kartu input:focus { outline: 3px solid #efd3a0; outline-offset: 2px; }",
    ".gerbang-kartu button { width: 100%; min-height: 50px; margin-top: 12px; border: 0; border-radius: 999px; background: #3f6650; color: #fff;",
    "  font: 700 1rem 'Plus Jakarta Sans', Arial, sans-serif; cursor: pointer; }",
    ".gerbang-kartu button:disabled { opacity: 0.6; cursor: wait; }",
    ".gerbang-pesan { min-height: 1.5em; margin: 10px 0 0 !important; font-weight: 600; color: #a03a52 !important; }",
    ".gerbang-catatan { margin: 14px 0 0 !important; font-size: 0.8rem !important; color: #6b6b6b !important; }",
    ".lisensi-cetak, .pesan-cetak { display: none; }",
    "@media print {",
    "  .gerbang-akses { display: none !important; }",
    "  .lisensi-cetak { display: block !important; }",
    // Di dalam area cetak: posisi di luar area membuat baris pindah halaman dan menambah halaman kosong
    "  .lisensi-atas, .lisensi-bawah { position: fixed; z-index: 50; font: 6.5pt Arial, sans-serif; color: #8c8c8c; }",
    // Blok sempit tiga baris di pojok kiri atas, supaya tidak menimpa logo di tengah kepala halaman
    "  .lisensi-atas { top: 1mm; left: 3mm; width: 28mm; text-align: left; line-height: 1.3; white-space: pre-line; overflow-wrap: anywhere; }",
    "  .lisensi-bawah { bottom: 0; left: 0; right: 0; text-align: center; }",
    "  .lisensi-tengah { position: fixed; top: 50%; left: 50%; z-index: 50; transform: translate(-50%, -50%) rotate(-30deg);",
    "    font: 700 17pt Arial, sans-serif; color: rgba(63, 102, 80, 0.07); white-space: nowrap; pointer-events: none; }",
    "  html:not(.cetak-boleh) body > *:not(.pesan-cetak):not(.lisensi-cetak) { display: none !important; }",
    "  html:not(.cetak-boleh) .pesan-cetak { display: block !important; margin: 40mm 10mm 0; padding: 8mm; border: 0.4mm solid #b7d3bc;",
    "    border-radius: 4mm; font: 11pt Arial, sans-serif; color: #2f4a3c; text-align: center; }",
    "}"
  ].join("\n");
  document.head.appendChild(gaya);

  /* ============ ANTARMUKA UNTUK HALAMAN LAIN ============ */
  let pesanCetak = "Halaman ini tidak untuk dicetak. Yang bisa dicetak: lembar jurnal harian, tracker, proyek kebaikan, profil, dan rekap yang sudah kamu isi.";
  window.AksesJurnal = {
    kode: sah ? sesi.kode : "",
    // boleh = halaman ini boleh dicetak; pesan = alasan bila belum boleh
    aturCetak: function (boleh, pesan) {
      document.documentElement.classList.toggle("cetak-boleh", !!boleh);
      if (pesan) pesanCetak = pesan;
      const p = document.querySelector(".pesan-cetak");
      if (p) p.textContent = pesanCetak;
    },
    bolehCetak: function () { return document.documentElement.classList.contains("cetak-boleh"); },
    pesanCetak: function () { return pesanCetak; },
    // Jumlah huruf tanpa spasi, dipakai untuk syarat minimal cetak
    hitungHuruf: function (teks) { return typeof teks === "string" ? teks.replace(/\s/g, "").length : 0; },
    MINIMAL_CETAK: 50
  };

  /* ============ TANDA LISENSI DI HALAMAN CETAK ============ */
  function namaPemilik() {
    try {
      const p = JSON.parse(localStorage.getItem("jurnal-profil")) || {};
      const n = (typeof p.nama === "string" && p.nama.trim()) || (typeof p.panggilan === "string" && p.panggilan.trim());
      return n || "Pemilik kode";
    } catch (err) { return "Pemilik kode"; }
  }
  function pasangLisensi() {
    const wadah = document.createElement("div");
    wadah.className = "lisensi-cetak";
    wadah.setAttribute("aria-hidden", "true");
    ["lisensi-atas", "lisensi-tengah", "lisensi-bawah"].forEach(function (k) {
      const d = document.createElement("div");
      d.className = k;
      wadah.appendChild(d);
    });
    const pesan = document.createElement("div");
    pesan.className = "pesan-cetak";
    pesan.textContent = pesanCetak;
    document.body.appendChild(wadah);
    document.body.appendChild(pesan);
    function isi() {
      const nama = namaPemilik(), kode = sah ? sesi.kode : "";
      wadah.children[0].textContent = "Lisensi pribadi\n" + nama + "\n" + kode;
      wadah.children[1].textContent = kode + " · " + nama;
      wadah.children[2].textContent = "Jurnal Ramadhan 1448 H FMDKI · lisensi pribadi " + nama + " (" + kode + ") · tidak untuk diperbanyak";
    }
    isi();
    window.addEventListener("beforeprint", isi);
  }

  function saatSiap(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  if (sah) {
    saatSiap(pasangLisensi);
    return;
  }

  /* ============ PINTU KODE AKSES ============ */
  document.documentElement.classList.add("terkunci");

  // Menerima "fmdki u4sk zdfn", "U4SKZDFN", atau "FMDKI-U4SK-ZDFN"
  function rapikan(teks) {
    let k = teks.toUpperCase().replace(/[^0-9A-Z]/g, "");
    if (k.indexOf("FMDKI") === 0) k = k.slice(5);
    return k.length === 8 ? "FMDKI-" + k.slice(0, 4) + "-" + k.slice(4) : "";
  }

  function sidik(kode) {
    const data = new TextEncoder().encode(GARAM + kode);
    return crypto.subtle.digest("SHA-256", data).then(function (hasil) {
      return Array.from(new Uint8Array(hasil)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("").slice(0, 16);
    });
  }

  function bangunPintu() {
    const g = document.createElement("div");
    g.className = "gerbang-akses";
    g.innerHTML =
      '<form class="gerbang-kartu" novalidate>' +
      '<div class="gerbang-logo"><img alt="Logo FMDKI"><img alt="Logo KARIMAH"></div>' +
      "<h1>Jurnal Ramadhan 1448 H</h1>" +
      "<p>Masukkan kode akses yang kamu terima lewat email atau WhatsApp setelah membeli jurnal ini.</p>" +
      '<label for="kodeAkses" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">Kode akses</label>' +
      '<input id="kodeAkses" name="kode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="FMDKI-XXXX-XXXX" maxlength="20">' +
      '<button type="submit">Masuk</button>' +
      '<p class="gerbang-pesan" role="alert"></p>' +
      '<p class="gerbang-catatan">Kode diminta lagi setiap 12 jam. Isi jurnalmu tetap tersimpan di HP ini. Satu kode untuk satu pembeli, jangan dibagikan ya.</p>' +
      "</form>";
    const gambar = g.querySelectorAll("img");
    gambar[0].src = akar + "assets/logo-fmdki.png";
    gambar[1].src = akar + "assets/logo-karimah.png";
    document.body.appendChild(g);

    const form = g.querySelector("form"), masukan = g.querySelector("input"), tombol = g.querySelector("button"), pesan = g.querySelector(".gerbang-pesan");
    if (dicabut) pesan.textContent = "Kode yang tersimpan sudah tidak berlaku. Masukkan kode akses yang baru.";
    else if (sesi) pesan.textContent = "Sudah lebih dari 12 jam. Masukkan kode aksesmu lagi.";
    masukan.focus();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const kode = rapikan(masukan.value);
      if (!kode) { pesan.textContent = "Format kode: FMDKI diikuti 8 huruf atau angka, contoh FMDKI-AB2C-D3EF."; return; }
      if (!window.crypto || !crypto.subtle) { pesan.textContent = "Browser ini belum mendukung pemeriksaan kode. Coba buka dengan Chrome terbaru."; return; }
      tombol.disabled = true;
      pesan.textContent = "";
      sidik(kode).then(function (h) {
        // Jeda sejenak supaya kode tidak bisa ditebak beruntun dengan cepat
        setTimeout(function () {
          if (daftar.has(h)) {
            try { localStorage.setItem(KUNCI, JSON.stringify({ kode: kode, h: h, sampai: Date.now() + LAMA_BERLAKU })); } catch (err) { /* diblokir */ }
            location.reload();
          } else {
            tombol.disabled = false;
            pesan.textContent = "Kode tidak dikenal atau sudah tidak berlaku. Periksa lagi kode di email atau WhatsApp-mu.";
          }
        }, 700);
      });
    });
  }

  saatSiap(bangunPintu);
})();

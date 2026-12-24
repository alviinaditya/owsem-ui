import type { Category, ComponentName, Family } from "../catalog";

// Source language: its shape defines the `Dictionary` type every other language must match.
// "{name}" placeholders are filled in by `format()`.
export const id = {
  site: {
    description: "Komponen React keluarga Base dan Owsem di atas Base UI.",
  },
  nav: {
    gettingStarted: "Mulai",
    sidebar: "Navigasi dokumentasi",
    skip: "Lewati ke konten",
    prerelease: "pra-rilis",
    tools: "Alat halaman",
    language: "Bahasa",
    languageNamed: "Bahasa: {name}",
  },
  search: {
    trigger: "Cari…",
    dialog: "Cari dokumentasi",
    input: "Cari komponen, halaman, dan bagian",
    placeholder: "Cari komponen, halaman, bagian…",
    empty: "Tidak ada yang cocok dengan “{query}”.",
    close: "Tutup pencarian",
    move: "Pindah",
    open: "Buka",
    dismiss: "Tutup",
    section: "{component} · {section}",
    groups: {
      pages: "Halaman",
      components: "Komponen",
      sections: "Dokumentasi komponen",
    },
  },
  catalog: {
    comingSoon: "Segera hadir",
    soon: "Segera",
    progress: "{available} dari {total} komponen tersedia.",
    filter: "Keluarga",
    view: "Tampilan",
    grid: "Grid",
    list: "Daftar",
    all: "Semua",
    phase: "Fase {phase}",
    families: {
      base: "Base",
      owsem: "Owsem",
    } satisfies Record<Family, string>,
    familyGroups: {
      base: "Komponen Base",
      owsem: "Komponen Owsem",
    } satisfies Record<Family, string>,
    familyNotes: {
      base: "Komponen Base UI dengan tampilan OwsemUI. Perilaku dan aksesibilitasnya tetap dari Base UI.",
      owsem: "Komponen milik OwsemUI sendiri, di luar Base UI.",
    } satisfies Record<Family, string>,
    categories: {
      action: "Aksi",
      form: "Form",
      overlay: "Overlay",
      navigation: "Navigasi",
      disclosure: "Pengungkap",
      display: "Tampilan",
    } satisfies Record<Category, string>,
  },
  comingSoon: {
    body: "Komponen ini belum dibuat. Begitu tersedia, halaman ini berisi contoh langsung, dokumentasi, dan cara memasangnya.",
    baseUi: "Perilaku dan API-nya mengikuti {link} dari Base UI.",
    owsemOnly: "Komponen baru di keluarga Owsem, tanpa padanan di Base UI.",
  },
  common: {
    picker: {
      picker: "Pemilih warna",
      area: "Saturasi dan kecerahan",
      saturation: "Saturasi",
      brightness: "Kecerahan",
      hue: "Rona",
      alpha: "Opasitas",
      eyeDropper: "Ambil warna dari layar",
      format: "Format",
      hex: "Hex",
      red: "Merah",
      green: "Hijau",
      blue: "Biru",
      lightness: "Luminositas",
      swatches: "Contoh warna",
    },
    toc: "Di halaman ini",
    inspectPart: "Tandai di pratinjau",
    copy: "Salin",
    copied: "Disalin",
    previous: "Sebelumnya",
    next: "Berikutnya",
    component: "Komponen",
    packageManager: "Package manager",
    installPackage: "Package npm",
    installPackageNote: "Impor dari owsem-ui; pembaruan datang bersama versi baru.",
    installSource: "Kode sumber, lewat CLI shadcn",
    installSourceNote:
      "Menyalin kode ke project Anda, sehingga bebas Anda ubah. Daftarkan @owsem sekali, lalu tambahkan komponennya.",
    installCli: "CLI owsem",
    installCliNote:
      "Menyalin kode ke project Anda sesuai pengaturan token. Jalankan init sekali, lalu tambahkan komponennya.",
    cliSoon:
      "CLI owsem belum dirilis. Sampai saat itu, npm dan shadcn memasang mode theme dengan {token}.",
  },
  cp: {
    preview: "Pratinjau",
    tools: "Alat pratinjau",
    install: "Instal",
    installTitle: "Instal {name}",
    importLine: "Impor",
    guide: "Panduan instalasi",
    installMode: "Cara instal",
    installCommand: "Perintah",
    installManual: "Manual",
    manualFlavor: "Styling",
    manualFlavorCss: "CSS",
    manualFlavorTailwind: "Tailwind v4",
    manualFlavorCssNote: "React dengan CSS biasa: file-nya sama dengan registry.",
    manualFlavorTailwindNote:
      "React dengan class utility langsung di kode, file-nya sama dengan item -tailwind di registry. Perlu Tailwind CSS v4.1 atau lebih baru di project.",
    manualTailwindSoon:
      "Versi Tailwind v4 komponen ini segera hadir. Langkah di bawah memakai CSS biasa.",
    manualLoading: "Memuat file…",
    manualError: "File tidak bisa dimuat. Pindah tab untuk mencoba lagi.",
    manualDependencies: "Pasang dependensinya",
    manualTokens: "Tambahkan token tema",
    manualTokensNote:
      "Tambahkan token tema ini ke CSS global Anda. Lewati yang sudah Anda punya dari komponen lain.",
    manualGlobalCss: "CSS global",
    manualFiles: "Salin file komponen",
    manualFilesNote: "Tempel setiap file di path-nya, di folder sumber project Anda.",
    manualImports: "Sesuaikan path impor",
    manualImportsNote: "Ubah @/components/owsem dan @/lib/owsem sesuai alias di project Anda.",
    manualTokenSetup:
      "Instal manual menulis token tema dengan {token}. Setup token lain perlu CLI owsem.",
    expand: "Perluas",
    collapse: "Ciutkan",
    inspect: "Inspeksi",
    docs: "Dokumentasi",
    theme: "Tema",
    menu: "Menu",
    examples: "Contoh",
    showSidebar: "Tampilkan sidebar",
    hideSidebar: "Sembunyikan sidebar",
    docsTitle: "Dokumentasi {name}",
    closeDocs: "Tutup dokumentasi",
    sections: "Bagian",
    showInPreview: "Tampilkan di pratinjau",
    inPreview: "Di pratinjau",
    anatomy: "Anatomi {name}",
    partLabel: "Bagian {name}",
    specHeight: "tinggi",
    specPadding: "padding",
    specRadius: "radius",
    specGap: "jarak",
    dragSheet: "Seret atau ketuk untuk mengubah tinggi",
    baseUi:
      "Dibangun di atas {link}: semua prop, atribut data, dan perilakunya juga berlaku di sini. Bagian ini hanya mencantumkan yang ditambahkan atau diubah OwsemUI.",
  },
  tokens: {
    title: "Pengaturan token",
    mode: "Mode token",
    theme: "Mode theme",
    isolated: "Mode isolated",
    themeNote: "Nilai di root halaman, dipakai bersama oleh semua komponen.",
    isolatedNote: "Nilai di root setiap komponen; tidak ada yang dibagi.",
    prefix: "Prefix",
    prefixError:
      "“{prefix}” tidak bisa dipakai sebagai prefix. Awali dengan huruf, lalu pakai huruf kecil, angka, dan tanda hubung tunggal, maksimal 16 karakter.",
    cli: "CLI owsem, yang belum dirilis, memasang pengaturan ini.",
    reset: "Kembali ke mode theme, --ow",
    names: "Nama token",
  },
  components: {
    button:
      "Tombol aksi bertepi tegas, dengan riak saat ditekan, ikon, dan state loading yang tidak mengubah lebar.",
    separator: "Garis tipis pemisah antarbagian, horizontal atau vertikal.",
    field: "Label, deskripsi, dan pesan error yang terhubung ke kontrolnya.",
    fieldset: "Grup field dengan legend dan jarak yang konsisten.",
    form: "Validasi native dan dari server, dengan fokus ke field pertama yang error.",
    input: "Input teks yang sejajar dengan Button, dengan ikon di depan atau belakang.",
    checkbox:
      "Kotak centang yang centangnya tergambar sendiri, dan berganti menjadi minus saat indeterminate.",
    "radio-group": "Satu pilihan dari beberapa opsi, dengan indikator ber-spring.",
    switch: "Saklar on/off dengan thumb yang bergerak dengan spring.",
    select: "Pilihan dari daftar dalam popup, dengan trigger setinggi kontrol lain.",
    dialog: "Jendela modal yang masuk dan keluar dengan transisi CSS.",
    popover: "Panel melayang dengan panah, diposisikan oleh Base UI.",
    tooltip: "Label singkat saat hover atau fokus, dengan delay bersama per grup.",
    menu: "Daftar aksi dalam popup, dengan submenu dan shortcut.",
    tabs: "Panel yang berpindah lewat tab, dengan indikator yang mengikuti pilihan.",
    "scroll-area": "Area gulir dengan scrollbar tipis yang muncul saat hover.",
    toggle: "Tombol dua state yang tetap timbul saat aktif.",
    "toggle-group":
      "Sekumpulan toggle yang bekerja bersama, seperti segmented control dengan thumb yang bergeser.",
    toolbar: "Grup tombol dan toggle dengan navigasi keyboard.",
    "checkbox-group": "Sekumpulan checkbox dengan opsi pilih semua.",
    "number-field": "Input angka dengan tombol tambah dan kurang, serta scrub dengan drag.",
    slider: "Pemilih nilai pada rentang, dengan label nilai berangka tabular.",
    combobox: "Input dengan daftar opsi yang tersaring saat mengetik.",
    autocomplete: "Input teks dengan saran langsung di bawahnya.",
    "alert-dialog": "Dialog konfirmasi yang memfokuskan aksi yang aman.",
    toast: "Notifikasi singkat yang bertumpuk dan bisa di-swipe.",
    accordion: "Bagian yang bisa dibuka dan ditutup, dengan tinggi beranimasi.",
    collapsible: "Satu panel yang bisa dibuka dan ditutup.",
    "otp-field": "Slot kode sekali pakai yang menerima paste kode utuh.",
    numpad: "Keypad untuk nominal tunai, jumlah barang, dan PIN.",
    "file-upload":
      "Memilih, memeriksa, dan mempratinjau berkas, lalu mengunggahnya dengan progres.",
    drawer: "Panel yang masuk dari sisi layar dan bisa di-swipe untuk menutup.",
    "preview-card": "Pratinjau isi link saat di-hover.",
    "context-menu": "Menu yang muncul dari klik kanan.",
    menubar: "Baris menu seperti di bar aplikasi desktop.",
    "navigation-menu": "Navigasi situs dengan panel lebar.",
    avatar: "Gambar profil dengan fallback inisial.",
    progress: "Kemajuan tugas, dengan nilai pasti atau tak tentu.",
    meter: "Nilai dalam rentang, dengan warna status.",
    "lumen-rail-nav": "Navigasi sidebar dengan cahaya yang berjalan di sepanjang rail.",
    sidebar:
      "Navigasi situs berkelompok, dengan pil di samping halaman yang dibuka; laci modal di seluler.",
    "tree-rail-nav":
      "Navigasi sidebar tiga tingkat, dengan jejak di sepanjang rail menuju halaman yang dibuka.",
    "command-menu":
      "Palet perintah yang dibuka dengan ⌘K: panel kaca yang menyaring hasil saat Anda mengetik.",
    "number-ticker": "Angka yang digitnya bergulir saat nilainya berubah.",
    "spotlight-card": "Kartu dengan border dan cahaya yang mengikuti kursor.",
    "color-picker":
      "Pemilih warna dengan area, slider rona dan opasitas, kolom isian, dan contoh warna, langsung atau di popover.",
    kbd: "Tombol keyboard, digambar sebagai tuts kecil yang timbul.",
    "table-of-contents":
      "Daftar “Di halaman ini” yang menandai bagian yang sedang dibaca, dengan penanda yang meluncur di sepanjang rail-nya.",
    "code-block":
      "Kode di satu permukaan: satu ikon, judul atau tab, dan tombol Salin bertooltip di header.",
    "copy-button":
      "Tombol yang menyalin teks: ikon salinnya berubah jadi centang yang tergambar, lalu kembali.",
    "icon-morph":
      "Satu ikon berganti ke ikon lain di tempatnya: yang lama mengecil dan memudar saat yang baru tumbuh masuk.",
    table:
      "Kartu bersih untuk data tabel: baris judul yang tenang, garis tipis antarbaris, dan baris yang bertumpuk saat sempit.",
    badge: "Label pil kecil untuk status atau kategori, dalam sebuah nada.",
    "status-dot":
      "Titik bulat kecil untuk status, dengan gelombang untuk keadaan yang sedang berlangsung.",
    skeleton: "Placeholder seukuran konten yang sedang dimuat, tint yang berdenyut pelan.",
    spinner:
      "Cincin berputar untuk pekerjaan yang lamanya tak diketahui, sama dengan Button yang memuat.",
    chart:
      "Grafik garis, area, dan batang dalam SVG untuk tren penjualan, dengan tooltip, legenda, dan keadaan memuat.",
    "pie-chart":
      "Grafik pie dan donat dalam SVG untuk bagian dari keseluruhan, dengan total di tengah dan legenda. Untuk nilai dari waktu ke waktu, lihat Chart.",
    card: "Panel pembungkus untuk konten yang saling terkait, dengan header, isi, dan footer.",
    "empty-state": "Blok di tengah untuk tempat yang belum berisi, tanpa hasil, atau gagal dimuat.",
    alert: "Pesan di dalam halaman dengan tint nadanya, ikon, judul, dan aksi.",
    breadcrumb: "Letak halaman ini di situs, sebagai jejak tautan.",
    pagination: "Halaman-halaman dari daftar panjang, dengan Sebelumnya dan Berikutnya.",
    calendar: "Grid bulan untuk satu tanggal atau rentang, hanya dengan Date dan Intl.",
    "date-picker": "Kolom yang membuka kalender dalam popover.",
    "date-range-picker": "Kolom yang membuka kalender rentang dengan pintasan.",
    "progress-steps": "Langkah-langkah pekerjaan panjang, masing-masing dengan statusnya.",
    "tag-input":
      "Kolom berisi tag teks bebas: Enter, koma, atau tempelan menjadikannya chip yang bisa dihapus dengan keyboard.",
    textarea: "Kolom teks beberapa baris yang tampil seperti Input dan memanjang mengikuti isinya.",
    "password-input":
      "Kolom kata sandi dengan tombol tampilkan/sembunyikan dan meter kekuatan sandi.",
    "search-input":
      "Kolom pencarian dengan ikon cari, tombol hapus, Escape untuk mengosongkan, dan petunjuk pintasan.",
    "mention-input":
      "Kotak komentar: @ membuka daftar di posisi kursor, dan setiap pilihan menjadi sebutan berbentuk chip.",
    "relative-time":
      'Waktu yang terbaca "2 jam yang lalu" atau "dalam 3 hari" dan memperbarui dirinya.',
    "activity-feed":
      "Daftar kejadian per hari, untuk halaman aktivitas, notifikasi, dan kotak masuk.",
  } satisfies Record<ComponentName, string>,
};

export type Dictionary = typeof id;

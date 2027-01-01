import type { BroadcastPage } from "./broadcast";
import type { KikiMood } from "./kiki-mood";

export const templateCategories = [
  { id: "kembali", label: "Ajakan kembali" },
  { id: "pengingat", label: "Pengingat" },
  { id: "ucapan", label: "Ucapan selamat" },
  { id: "kabar", label: "Kabar" },
] as const;
export type TemplateCategory = (typeof templateCategories)[number]["id"];

/** Fitur di bagian bawah email. Ikonnya public/icons/email/<kunci>.png. */
export const highlights = {
  catat: ["Catat dalam satu ketukan", "Centang pengeluaran rutin, sisanya dihitung otomatis."],
  jatah: ["Jatah aman per hari", "Tahu berapa yang boleh dipakai hari ini tanpa mengganggu besok."],
  suara: ["Lewat suara atau foto struk", "Ucapkan atau potret, lalu periksa dan simpan."],
  tabungan: ["Tabungan dengan target", "Setoran harian dihitung sampai tanggal targetmu."],
  bersama: ["Nabung bareng", "Ajak teman atau pasangan ke satu target yang sama."],
  riwayat: ["Laporan yang mudah dibaca", "Lihat ke mana uangmu pergi di setiap periode."],
  kiki: ["Kiki yang makin ekspresif", "Ia senang saat kamu rajin, dan kangen saat kamu lama pergi."],
  rutin: ["Pengeluaran rutin", "Atur sekali, targetnya muncul sendiri di hari yang tepat."],
} as const satisfies Record<string, readonly [title: string, note: string]>;
export type Highlight = keyof typeof highlights;

/** Warna latar hero email: [terang, dasar, gelap, tepi bawah]. Ilustrasinya public/icons/email/hero-<id template>.png. */
export const emailScenes = {
  hijau: ["#26705A", "#1B5444", "#133E32", "#0E362B"],
  hujan: ["#3E6A78", "#2A4F5C", "#1D3944", "#142B34"],
  senja: ["#A8603A", "#85462B", "#63311E", "#4A2315"],
  malam: ["#34457F", "#22305E", "#172144", "#0F1733"],
  ramadan: ["#1F6B73", "#144E58", "#0D3740", "#08272E"],
  merah: ["#B33A35", "#8E2826", "#6B1B1B", "#501212"],
} as const;
export type EmailScene = keyof typeof emailScenes;

/** Bagian tengah email yang menunjukkan cara kerja Jatahin. Angkanya contoh, bukan data pengguna. */
export const emailGuides = {
  jatah: { type: "contoh", title: "Contoh jatah harian", amount: "Rp50.000", unit: "per hari", filled: 4, facts: [["Uang yang ada", "Rp1.500.000"], ["Untuk", "30 hari"]] },
  tabungan: { type: "contoh", title: "Contoh target tabungan", amount: "Rp20.000", unit: "per hari", filled: 6, facts: [["Target", "Rp1.200.000"], ["Tercapai dalam", "60 hari"]] },
  kembali: { type: "langkah", title: "Kembali dalam tiga langkah", steps: [["Buka Jatahin", "Masuk dengan akun Google yang sama."], ["Catat satu pengeluaran", "Yang hari ini saja, tidak perlu mengejar."], ["Lihat jatah amanmu", "Langsung dihitung ulang untukmu."]] },
  mulai: { type: "langkah", title: "Jadi dalam tiga langkah", steps: [["Isi uang yang kamu punya", "Gaji, uang saku, atau yang disisihkan."], ["Pilih sampai kapan", "Misalnya sampai gajian berikutnya."], ["Ikuti jatah harianmu", "Centang setiap kali membayar."]] },
  bersama: { type: "langkah", title: "Cara nabung bareng", steps: [["Buat satu target", "Tulis nama, nominal, dan tanggalnya."], ["Kirim tautan undangan", "Satu tautan untuk satu orang."], ["Setor bagian masing-masing", "Sisa target dibagi rata per hari."]] },
} as const;
export type EmailGuide = keyof typeof emailGuides;

export interface MessageTemplate {
  id: string; category: TemplateCategory; label: string; mood: KikiMood; page: BroadcastPage;
  push: { title: string; body: string };
  email: { subject: string; heading: string; body: string; button: string; highlights: readonly Highlight[]; scene: EmailScene; guide?: EmailGuide; tip: string };
}

/**
 * Satu pustaka untuk email dan push. {nama} diganti nama depan penerima (khusus email), {tahun} diganti saat template
 * dipilih, dan bagian dalam [kurung siku] wajib diisi admin sebelum bisa dikirim.
 */
export const messageTemplates: readonly MessageTemplate[] = [
  {
    id: "kangen", category: "kembali", label: "Kiki kangen", mood: "sad", page: "/hari-ini",
    push: { title: "Kiki kangen kamu", body: "Sudah lama tidak mampir. Satu catatan kecil saja, Kiki langsung ceria lagi." },
    email: {
      subject: "Kiki kangen kamu, {nama}", heading: "Kiki kangen kamu, {nama}.", button: "Temui Kiki lagi", highlights: ["catat", "jatah", "suara"],
      scene: "hujan", guide: "kembali", tip: "Kalau lupa nominal pastinya, tulis perkiraannya dulu. Kamu bisa mengubahnya nanti.",
      body: "Sudah beberapa waktu kamu tidak mampir ke Jatahin. Rantang Kiki masih kosong, dan ia terus menengok ke pintu.\n\nTidak perlu melengkapi hari-hari yang terlewat. Cukup catat satu pengeluaran hari ini, lalu lanjutkan pelan-pelan.",
    },
  },
  {
    id: "mulai-lagi", category: "kembali", label: "Mulai lagi hari ini", mood: "waiting", page: "/beranda",
    push: { title: "Mulai lagi dari hari ini", body: "Tidak perlu mengejar yang terlewat. Buka Jatahin dan lanjutkan dari sini." },
    email: {
      subject: "Tidak apa-apa terlewat. Mulai lagi dari hari ini", heading: "Mulai lagi dari hari ini.", button: "Lanjutkan jatahku", highlights: ["jatah", "rutin", "catat"],
      scene: "hijau", guide: "kembali", tip: "Periode lama tidak perlu dihapus. Ia tetap ada di Riwayat kalau kamu mau melihatnya lagi.",
      body: "Hai {nama}, berhenti mencatat sebentar itu wajar. Yang penting bukan catatan yang sempurna, tetapi tahu berapa yang aman dipakai hari ini.\n\nBuat periode baru dengan uang yang kamu punya sekarang. Jatahin menghitung sisanya.",
    },
  },
  {
    id: "jatah-pertama", category: "kembali", label: "Buat jatah pertama", mood: "ready", page: "/beranda",
    push: { title: "Jatah pertamamu menunggu", body: "Isi uang yang kamu punya dan tanggal akhirnya. Jatah harianmu langsung jadi." },
    email: {
      subject: "{nama}, jatah pertamamu tinggal selangkah lagi", heading: "Tinggal selangkah lagi, {nama}.", button: "Buat jatah pertamaku", highlights: ["jatah", "rutin", "tabungan"],
      scene: "hijau", guide: "jatah", tip: "Belum tahu pengeluaran rutinmu? Mulai dari tiga saja: makan, transportasi, dan internet.",
      body: "Akunmu sudah siap. Sekarang isi uang yang kamu punya dan sampai kapan uang itu harus cukup.\n\nJatahin membaginya menjadi jatah harian, jadi setiap pagi kamu tahu berapa yang aman dipakai.",
    },
  },
  {
    id: "banyak-baru", category: "kembali", label: "Banyak yang baru", mood: "happy", page: "/changelog",
    push: { title: "Banyak yang baru di Jatahin", body: "Tampilan baru, tabungan bersama, dan Kiki yang makin ekspresif. Yuk, lihat." },
    email: {
      subject: "Banyak yang baru sejak kamu terakhir mampir", heading: "Rumah Kiki sudah direnovasi.", button: "Lihat yang baru", highlights: ["bersama", "kiki", "suara"],
      scene: "senja", tip: "Warna, huruf, dan sudut tombol bisa kamu atur sendiri di Pengaturan, bagian Tampilan.",
      body: "Hai {nama}, sejak terakhir kamu mampir, Jatahin punya tampilan baru dan beberapa fitur yang membuat mencatat lebih ringan.\n\nCatatan lamamu masih tersimpan. Kamu bisa langsung melanjutkan.",
    },
  },
  {
    id: "catat", category: "pengingat", label: "Catat hari ini", mood: "eating", page: "/hari-ini",
    push: { title: "Sudah catat hari ini?", body: "Satu centang, satu suap untuk Kiki. Selesai kurang dari semenit." },
    email: {
      subject: "Sudah catat pengeluaran hari ini?", heading: "Satu centang, satu suap.", button: "Catat sekarang", highlights: ["catat", "suara", "jatah"],
      scene: "senja", tip: "Catat tepat setelah membayar. Tiga detik sekarang lebih ringan daripada mengingat-ingat nanti malam.",
      body: "Hai {nama}, mumpung masih ingat, catat pengeluaranmu hari ini. Kopi, ongkos, atau makan siang, semuanya berarti.\n\nSetiap centang membuat hitungan jatahmu besok lebih tepat, dan Kiki lebih kenyang.",
    },
  },
  {
    id: "akhir-pekan", category: "pengingat", label: "Jelang akhir pekan", mood: "ready", page: "/hari-ini",
    push: { title: "Siap untuk akhir pekan?", body: "Cek jatah amanmu dulu, biar jalan-jalannya tetap tenang." },
    email: {
      subject: "Akhir pekan sudah dekat. Jatahmu aman?", heading: "Akhir pekan tenang, jatah aman.", button: "Cek jatahku", highlights: ["jatah", "catat", "riwayat"],
      scene: "hijau", guide: "jatah", tip: "Tentukan satu nominal jajan sebelum keluar rumah. Lebih mudah dijaga daripada ditebak.",
      body: "Hai {nama}, akhir pekan biasanya lebih banyak jajan dan jalan. Lihat dulu jatah amanmu sebelum berangkat.\n\nKalau sudah tahu batasnya, kamu bisa menikmatinya tanpa menebak-nebak.",
    },
  },
  {
    id: "awal-bulan", category: "pengingat", label: "Awal bulan", mood: "happy", page: "/beranda",
    push: { title: "Bulan baru, jatah baru", body: "Beri setiap rupiah tempatnya sejak awal bulan. Kiki siap menemani." },
    email: {
      subject: "Bulan baru, jatah baru", heading: "Bulan baru, jatah baru.", button: "Atur jatah bulan ini", highlights: ["rutin", "jatah", "tabungan"],
      scene: "hijau", guide: "mulai", tip: "Masukkan tagihan yang pasti lebih dulu. Sisanya baru dibagi untuk jajan harian.",
      body: "Hai {nama}, awal bulan adalah waktu terbaik untuk memberi setiap rupiah tempatnya.\n\nTinjau pengeluaran rutinmu, sisihkan untuk tabungan, lalu biarkan Jatahin membagi sisanya per hari.",
    },
  },
  {
    id: "gajian", category: "pengingat", label: "Habis gajian", mood: "proud", page: "/beranda",
    push: { title: "Habis gajian? Bagi dulu", body: "Sebelum terpakai ke mana-mana, buat jatahnya sampai gajian berikutnya." },
    email: {
      subject: "Habis gajian? Bagi dulu sebelum terpakai", heading: "Gajian datang, bagi dulu.", button: "Buat periode baru", highlights: ["jatah", "tabungan", "rutin"],
      scene: "senja", guide: "mulai", tip: "Sisihkan tabungan di hari gajian, bukan dari sisa di akhir bulan.",
      body: "Hai {nama}, uang yang baru masuk paling mudah menghilang di beberapa hari pertama.\n\nLuangkan dua menit untuk membuat periode baru sampai gajian berikutnya. Setelah itu, kamu tinggal mengikuti jatah harianmu.",
    },
  },
  {
    id: "menabung", category: "pengingat", label: "Waktunya menabung", mood: "love", page: "/tabungan",
    push: { title: "Sisihkan sedikit hari ini", body: "Setoran kecil yang rutin lebih cepat sampai daripada menunggu sisa." },
    email: {
      subject: "Sedikit hari ini, dekat ke tujuanmu", heading: "Sedikit demi sedikit, sampai.", button: "Buka tabunganku", highlights: ["tabungan", "bersama", "jatah"],
      scene: "hijau", guide: "tabungan", tip: "Target dengan nama yang jelas lebih mudah dijaga. “Tiket ke Jogja” lebih seru daripada “Tabungan”.",
      body: "Hai {nama}, punya sesuatu yang ingin dibeli atau dituju? Tulis targetnya, lalu Jatahin menghitung setoran hariannya.\n\nMau lebih seru? Ajak teman atau pasangan menabung ke target yang sama.",
    },
  },
  {
    id: "akhir-bulan", category: "pengingat", label: "Akhir bulan", mood: "waiting", page: "/hari-ini",
    push: { title: "Akhir bulan, cek sisa jatah", body: "Beberapa hari lagi. Lihat berapa yang masih aman dipakai." },
    email: {
      subject: "Beberapa hari lagi. Cek sisa jatahmu", heading: "Akhir bulan, tetap tenang.", button: "Lihat sisa jatah", highlights: ["jatah", "riwayat", "catat"],
      scene: "hujan", tip: "Cek langganan yang jarang dipakai. Satu saja dihentikan, bulan depan terasa lebih lega.",
      body: "Hai {nama}, akhir bulan sering terasa panjang. Lihat sisa jatahmu sekarang supaya hari-hari terakhir tidak penuh tebakan.\n\nLengkapi catatan yang belum masuk, lalu lihat laporanmu di Riwayat.",
    },
  },
  {
    id: "tahun-baru", category: "ucapan", label: "Tahun baru", mood: "party", page: "/tabungan",
    push: { title: "Selamat Tahun Baru {tahun}! 🎉", body: "Terima kasih sudah mengatur uang bareng Kiki. Mulai tahun ini dengan satu target baru, yuk." },
    email: {
      subject: "Selamat Tahun Baru {tahun}, {nama}! 🎉", heading: "Selamat Tahun Baru {tahun}!", button: "Buat target tahun ini", highlights: ["tabungan", "bersama", "jatah"],
      scene: "malam", guide: "tabungan", tip: "Cukup satu target dulu. Setelah tercapai, baru tambah yang berikutnya.",
      body: "Hai {nama}, terima kasih sudah mengatur uang bareng Jatahin dan Kiki. Semoga tahun ini jatahmu selalu cukup dan tabunganmu makin dekat ke tujuan.\n\nMulai dengan satu target kecil. Kiki siap menemanimu sampai tercapai.",
    },
  },
  {
    id: "ramadan", category: "ucapan", label: "Ramadan", mood: "love", page: "/beranda",
    push: { title: "Selamat menjalankan Ramadan 🌙", body: "Semoga ibadahmu lancar dan jatah sahur sampai berbuka tetap aman." },
    email: {
      subject: "Selamat menjalankan ibadah Ramadan 🌙", heading: "Selamat menjalankan Ramadan.", button: "Atur jatah Ramadan", highlights: ["rutin", "jatah", "tabungan"],
      scene: "ramadan", tip: "Pisahkan jatah berbuka bersama dari jatah harian supaya belanja dapur tetap aman.",
      body: "Hai {nama}, bagi yang menjalankan, semoga ibadah puasamu lancar dan penuh berkah.\n\nPengeluaran sahur, berbuka, dan persiapan Lebaran sering berbeda dari bulan biasa. Sesuaikan pengeluaran rutinmu agar tetap tenang sampai akhir.",
    },
  },
  {
    id: "idulfitri", category: "ucapan", label: "Idulfitri", mood: "love", page: "/beranda",
    push: { title: "Selamat Hari Raya Idulfitri 🤍", body: "Mohon maaf lahir dan batin dari Jatahin dan Kiki." },
    email: {
      subject: "Selamat Hari Raya Idulfitri, {nama} 🤍", heading: "Mohon maaf lahir dan batin.", button: "Buka Jatahin", highlights: ["jatah", "catat", "tabungan"],
      scene: "ramadan", tip: "Siapkan jatah THR dan ongkos mudik sebagai pengeluaran tersendiri, jadi pulangnya tetap tenang.",
      body: "Hai {nama}, Jatahin dan Kiki mengucapkan Selamat Hari Raya Idulfitri bagi yang merayakan. Mohon maaf lahir dan batin.\n\nSemoga hangatnya kumpul keluarga terasa lama. Setelah liburan selesai, Kiki siap membantu merapikan jatahmu lagi.",
    },
  },
  {
    id: "kemerdekaan", category: "ucapan", label: "Kemerdekaan", mood: "party", page: "/beranda",
    push: { title: "Dirgahayu Indonesia! 🇮🇩", body: "Merdeka juga dari tebak-tebakan sisa uang. Cek jatahmu hari ini." },
    email: {
      subject: "Dirgahayu Republik Indonesia! 🇮🇩", heading: "Dirgahayu Indonesia!", button: "Cek jatahku", highlights: ["jatah", "riwayat", "tabungan"],
      scene: "merah", tip: "Merdeka finansial dimulai dari hal kecil: tahu ke mana uangmu pergi hari ini.",
      body: "Hai {nama}, selamat merayakan Hari Kemerdekaan Republik Indonesia.\n\nSemoga kamu juga makin merdeka mengatur uangmu sendiri: tahu batasnya, dan tenang memakainya.",
    },
  },
  {
    id: "natal", category: "ucapan", label: "Natal", mood: "party", page: "/beranda",
    push: { title: "Selamat Natal dari Kiki 🎄", body: "Semoga hari-harimu hangat dan penuh damai bagi yang merayakan." },
    email: {
      subject: "Selamat Natal, {nama} 🎄", heading: "Selamat Natal dari Kiki.", button: "Buka Jatahin", highlights: ["jatah", "bersama", "tabungan"],
      scene: "merah", tip: "Tulis daftar hadiah beserta nominalnya dulu, baru belanja. Dompetmu akan berterima kasih.",
      body: "Hai {nama}, bagi yang merayakan, selamat Natal. Semoga harimu hangat dan penuh damai bersama orang-orang terdekat.\n\nBerbagi hadiah jadi lebih tenang kalau jatahnya sudah disiapkan.",
    },
  },
  {
    id: "rajin", category: "ucapan", label: "Selamat, kamu rajin", mood: "proud", page: "/hari-ini",
    push: { title: "Hebat, kamu rajin mencatat!", body: "Kiki bangga sekali. Pertahankan kebiasaan baikmu hari ini." },
    email: {
      subject: "Selamat, {nama}! Kamu rajin sekali", heading: "Kiki bangga padamu, {nama}.", button: "Lanjutkan hari ini", highlights: ["riwayat", "tabungan", "kiki"],
      scene: "senja", tip: "Sudah terbiasa mencatat? Coba tambah satu target tabungan untuk langkah berikutnya.",
      body: "Mencatat pengeluaran terdengar sederhana, tetapi tidak semua orang bisa konsisten. Kamu termasuk yang bisa.\n\nLihat hasilnya di Riwayat, dan beri tepuk tangan kecil untuk dirimu sendiri.",
    },
  },
  {
    id: "terima-kasih", category: "ucapan", label: "Terima kasih", mood: "love", page: "/beranda",
    push: { title: "Terima kasih sudah bersama Kiki", body: "Jatahin tumbuh karena kamu. Ada saran? Kirim lewat menu Masukan." },
    email: {
      subject: "Terima kasih sudah memakai Jatahin, {nama}", heading: "Terima kasih, {nama}.", button: "Buka Jatahin", highlights: ["kiki", "bersama", "riwayat"],
      scene: "hijau", tip: "Kenal seseorang yang sering bingung uangnya habis ke mana? Kenalkan ia dengan Kiki.",
      body: "Jatahin dibuat supaya mengatur uang terasa lebih ringan, dan kamu bagian dari perjalanannya.\n\nAda yang kurang pas atau ingin kamu usulkan? Balas saja email ini. Setiap masukan kami baca.",
    },
  },
  {
    id: "tabungan-bersama", category: "kabar", label: "Tabungan bersama", mood: "love", page: "/tabungan",
    push: { title: "Baru: nabung bareng di Jatahin", body: "Ajak teman atau pasangan ke satu target. Setoran harian dibagi rata." },
    email: {
      subject: "Baru di Jatahin: nabung bareng", heading: "Sekarang bisa nabung bareng.", button: "Buat tabungan bersama", highlights: ["bersama", "tabungan", "jatah"],
      scene: "senja", guide: "bersama", tip: "Sepakati tanggal targetnya bersama-sama, supaya setoran hariannya nyaman untuk semua.",
      body: "Hai {nama}, liburan, kado, atau dana darurat keluarga kini bisa ditabung bersama sampai lima orang.\n\nBuat targetnya, kirim tautan undangan, dan Jatahin membagi setoran hariannya. Saldo dan catatanmu yang lain tetap pribadi.",
    },
  },
  {
    id: "fitur-baru", category: "kabar", label: "Fitur baru", mood: "happy", page: "/changelog",
    push: { title: "Baru di Jatahin: [nama fitur]", body: "[Manfaatnya dalam satu kalimat.] Yuk, coba sekarang." },
    email: {
      subject: "Baru di Jatahin: [nama fitur]", heading: "Ada yang baru untukmu.", button: "Lihat pembaruan", highlights: ["catat", "jatah", "kiki"],
      scene: "hijau", tip: "Semua pembaruan tercatat di halaman Pembaruan, jadi kamu tidak akan ketinggalan.",
      body: "Hai {nama}, sekarang ada [nama fitur] di Jatahin.\n\n[Jelaskan manfaatnya dalam satu atau dua kalimat.]",
    },
  },
  {
    id: "pemeliharaan", category: "kabar", label: "Pemeliharaan", mood: "worried", page: "/beranda",
    push: { title: "Jadwal pemeliharaan Jatahin", body: "Jatahin tidak bisa dibuka pada [tanggal dan jam] WIB. Catatanmu tetap aman." },
    email: {
      subject: "Jadwal pemeliharaan Jatahin", heading: "Jatahin istirahat sebentar.", button: "Buka Jatahin", highlights: [],
      scene: "hujan", tip: "Ada pengeluaran saat Jatahin istirahat? Simpan struknya, lalu catat setelah kembali online.",
      body: "Hai {nama}, Jatahin akan menjalani pemeliharaan pada [tanggal dan jam] WIB. Selama itu, aplikasi tidak bisa dibuka.\n\nCatatanmu tetap tersimpan. Maaf atas ketidaknyamanannya, dan terima kasih sudah menunggu.",
    },
  },
];

export const messageTemplate = (id: string) => messageTemplates.find((template) => template.id === id);

/** Bulan Desember sudah menyambut tahun berikutnya. `today` berformat YYYY-MM-DD. */
export const withYear = (text: string, today: string) =>
  text.replaceAll("{tahun}", String(Number(today.slice(0, 4)) + (today.slice(5, 7) === "12" ? 1 : 0)));

/** Bagian [kurung siku] bawaan template yang belum diganti. */
export const unfilledPart = (...texts: string[]) => /\[[^\]\n]{2,}\]/.exec(texts.join("\n"))?.[0] ?? null;

export const firstName = (name: string | null) => name?.trim().split(/\s+/)[0].slice(0, 40) || "teman";
export const personalize = (text: string, name: string | null) => text.replaceAll("{nama}", () => firstName(name));

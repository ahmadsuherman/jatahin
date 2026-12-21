import { link, p, type PublicDocument } from "./document";

export const contactEmail = "contact@jatahin.com";

export const contactDocument: PublicDocument = {
  path: "/kontak",
  eyebrow: "Ada yang ingin ditanyakan?",
  title: "Kontak Jatahin",
  intro: [
    "Jatahin dikelola oleh Pengelola Jatahin. Hubungi kami untuk pertanyaan, kendala, saran, atau permintaan terkait data akunmu.",
  ],
  sections: [
    {
      title: "Email",
      blocks: [
        p(`Kirim email ke [${contactEmail}](mailto:${contactEmail}). Sertakan email akun Google yang kamu pakai di Jatahin jika pertanyaanmu tentang akun atau catatan.`),
      ],
    },
    {
      title: "Dari dalam aplikasi",
      blocks: [
        p("Jika sudah masuk, kamu juga bisa memakai formulir **Kirim masukan** di Pengaturan. Pilih kategori yang paling sesuai agar pesanmu lebih cepat ditindaklanjuti."),
        link("Buka formulir masukan", "/profil/masukan", true),
      ],
    },
    {
      title: "Jaga keamanan datamu",
      blocks: [
        p("Jangan kirim password, PIN, kode OTP, nomor kartu, atau data rekening. Pengelola tidak akan pernah memintanya. Untuk permintaan akses, koreksi, atau penghapusan data, pengelola perlu memverifikasi kepemilikan akun terlebih dahulu, seperti dijelaskan dalam [Kebijakan Privasi](/kebijakan-privasi)."),
      ],
    },
  ],
};

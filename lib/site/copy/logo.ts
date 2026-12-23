/** The page of the cops mark, in English and Indonesian. */
const en = {
  meta: {
    title: "cops mark",
    description: "The official cops mark from the live site: a shield with a command prompt cut out of it.",
  },
  hero: {
    title: "The cops mark",
    lead: "The mark of the live cops site, kept as it is: a shield with a command prompt (`>_`) cut out of it, in one colour, on a 64 by 64 grid.",
  },
  sheet: {
    title: "Mark, lockup and sizes",
    clear: "Clear space: a quarter of the mark's width on every side",
    lockup: "The lockup: the mark, a gap of 10 of 64, the word in Bricolage Grotesque at weight 650, lower case.",
    grounds: ["On the light page", "On the dark page", "On the brand ink", "On the scan blue"],
  },
}

export type LogoCopy = typeof en

const id: LogoCopy = {
  meta: {
    title: "Logo cops",
    description: "Logo resmi cops: perisai dengan prompt perintah yang terpotong di dalamnya.",
  },
  hero: {
    title: "Logo cops",
    lead: "Logo situs cops yang sudah ada, dipakai apa adanya: perisai dengan prompt perintah (`>_`) yang terpotong di dalamnya, satu warna, pada kisi 64 kali 64.",
  },
  sheet: {
    title: "Logo, gabungan logo dan nama, serta ukurannya",
    clear: "Ruang kosong: seperempat lebar logo di setiap sisi",
    lockup: "Gabungan logo dan nama: logonya, jarak 10 dari 64, lalu kata dalam Bricolage Grotesque berbobot 650, huruf kecil.",
    grounds: ["Di halaman terang", "Di halaman gelap", "Di tinta merek", "Di biru pindaian"],
  },
}

export const LOGO: Record<"en" | "id", LogoCopy> = { en, id }

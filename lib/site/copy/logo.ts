/** The page of the Cops mark, in English and Indonesian. */
const en = {
  meta: {
    title: "Cops mark",
    description: "The Cops mark from the shared Efolusi brand set: a police cap with a star, in the scan blue, on a 64 by 64 grid.",
  },
  hero: {
    title: "The Cops mark",
    lead: "The mark of Cops, from the shared Efolusi brand set: a police cap with a star, on a 64 by 64 grid. A blue box holds it in the header, the browser tab and an app icon; the plain mark is its own blue in the footer and the docs.",
  },
  sheet: {
    title: "Mark, lockup and sizes",
    clear: "Clear space: a quarter of the mark's width on every side",
    lockup: "The lockup: the mark, a gap of 10 of 64, the word in Bricolage Grotesque at weight 650, with a capital C.",
    grounds: ["On the light page", "On the dark page", "On the brand ink", "On the scan blue"],
  },
}

export type LogoCopy = typeof en

const id: LogoCopy = {
  meta: {
    title: "Logo Cops",
    description: "Logo Cops dari set merek Efolusi bersama: topi polisi dengan bintang, berwarna biru pindaian, pada kisi 64 kali 64.",
  },
  hero: {
    title: "Logo Cops",
    lead: "Logo Cops dari set merek Efolusi bersama: topi polisi dengan bintang, pada kisi 64 kali 64. Kotak biru memuatnya di header, tab browser, dan ikon aplikasi; logo polosnya memakai birunya sendiri di footer dan dokumentasi.",
  },
  sheet: {
    title: "Logo, gabungan logo dan nama, serta ukurannya",
    clear: "Ruang kosong: seperempat lebar logo di setiap sisi",
    lockup: "Gabungan logo dan nama: logonya, jarak 10 dari 64, lalu kata dalam Bricolage Grotesque berbobot 650, dengan huruf C kapital.",
    grounds: ["Di halaman terang", "Di halaman gelap", "Di tinta merek", "Di biru pindaian"],
  },
}

export const LOGO: Record<"en" | "id", LogoCopy> = { en, id }

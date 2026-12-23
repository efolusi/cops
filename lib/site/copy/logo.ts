/** The page of the cops mark, in English and Indonesian. */
const en = {
  meta: {
    title: "cops mark",
    description: "The cops mark from the shared Efolusi brand set: a police cap with a star, in the scan blue, on a 64 by 64 grid.",
  },
  hero: {
    title: "The cops mark",
    lead: "The mark of cops, from the shared Efolusi brand set: a police cap with a star, on a 64 by 64 grid. A blue box holds it in the header, the browser tab and an app tile; the plain mark takes the page's ink in the footer and the docs.",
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
    description: "Logo cops dari set merek Efolusi bersama: topi polisi dengan bintang, berwarna biru pindaian, pada kisi 64 kali 64.",
  },
  hero: {
    title: "Logo cops",
    lead: "Logo cops dari set merek Efolusi bersama: topi polisi dengan bintang, pada kisi 64 kali 64. Kotak biru memuatnya di header, tab peramban, dan ubin aplikasi; logo polosnya mengambil warna tinta halaman di footer dan dokumentasi.",
  },
  sheet: {
    title: "Logo, gabungan logo dan nama, serta ukurannya",
    clear: "Ruang kosong: seperempat lebar logo di setiap sisi",
    lockup: "Gabungan logo dan nama: logonya, jarak 10 dari 64, lalu kata dalam Bricolage Grotesque berbobot 650, huruf kecil.",
    grounds: ["Di halaman terang", "Di halaman gelap", "Di tinta merek", "Di biru pindaian"],
  },
}

export const LOGO: Record<"en" | "id", LogoCopy> = { en, id }

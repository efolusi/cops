/**
 * The pricing page, in English and Indonesian. The parts of each plan are docs/plan.md "Paid plan" of sgnd/cops;
 * the paid plans are not built, so each shows "Coming soon" in place of a price, with no number.
 */
import { LEGAL_ENTITY, MAKER } from "../../legal"

const en = {
  meta: {
    title: "Cops pricing: the command line is free",
    description: "Every Cops check runs in the free command line. Pro and Team are coming soon, with schedules, history, alerts and a team.",
  },
  hero: {
    title: "Pricing: every check is free",
    lead: "The Cops command line holds every check, for any person and any company, with no account. Pro and Team add what needs a server: checks on a schedule, history, alerts and a team.",
    note: "Pro and Team are coming soon. The command line is free today, with every check.",
    words: ["Free: the command line", "Pro", "Team"],
  },
  plans: {
    title: "Three plans on one command line",
    free: {
      name: "Free",
      badge: "Available now",
      price: "$0",
      per: "The command line, for every person and every company, for good",
      points: ["Blue check: secrets, git history, packages, Dockerfiles, CI files", "Red check of hosts you may test", "The gate, exit codes and the JSON answer for agents", "macOS, Linux and Windows, AGPL-3.0"],
    },
    pro: {
      name: "Pro",
      price: "Coming soon",
      per: "",
      points: ["Checks of your repositories and images on a schedule", "Alerts by email, chat or phone", "History: trends and time to fix", "Your domain watched for a new subdomain or open port"],
    },
    team: {
      name: "Team",
      price: "Coming soon",
      per: "",
      points: ["Everything in Pro, for the whole team", "Assign findings and send them to an issue tracker", "A second person approves every waiver", "Reports for an auditor or a customer"],
    },
    compare: "Compare the plans",
  },
  table: {
    title: "What each plan holds",
    lead: "No check needs an account or a paid plan. The paid plans add a server, a phone and other people.",
    head: ["Part", "Free", "Pro", "Team"],
    yes: "Yes",
    no: "No",
    groups: ["Checks, in the command line", "Hosted", "Team"],
    rows: {
      checks: ["Blue check of files and git history", "Red check of a host you may test", "Gate, exit codes and JSON for agents", "AI with your own key"],
      hosted: ["Checks on a schedule, with alerts", "History and many repositories on one screen", "Fixes by AI, opened as a pull request", "Attack surface watched after you prove the domain"],
      team: ["Assign findings, issue tracker, roles", "A second person approves a waiver", "Waivers approved from the iPhone or iPad", "Reports for an auditor or a customer"],
    },
    inBoth: "In Pro and Team",
    inTeam: "In Team",
  },
  licence: {
    title: "A commercial licence for closed products",
    lead: "Cops is AGPL-3.0: use it for anything, at home or at work. If you change it and give it to others, you share your source. To build Cops into a closed-source product, or where your company does not allow AGPL software, a commercial licence is available.",
    card: "Commercial licence",
    from: `From ${LEGAL_ENTITY}, which holds a licence from ${MAKER}, who makes the command line.`,
    read: "Read the licence terms",
  },
  qa: {
    title: "Pricing questions",
    items: [
      ["Is the free command line cut down?", "No. It is complete on its own: no check needs an account or a paid plan."],
      ["Do you see my code on the free plan?", "No. The command line runs on your machine and keeps its data in `~/.cops`."],
      ["What do Pro and Team cost?", "They are coming soon. The command line is free today, with every check; the Pro and Team prices come with the plans."],
      ["Is there a desktop app?", "No. Work at a desk happens in the command line and the web app; the phone app is for alerts and waivers."],
    ],
  },
}

export type PricingCopy = typeof en

const id: PricingCopy = {
  meta: {
    title: "Harga Cops: command line gratis",
    description: "Setiap pemeriksaan Cops berjalan di command line yang gratis. Pro dan Team segera hadir, dengan jadwal, riwayat, peringatan, dan tim.",
  },
  hero: {
    title: "Harga: setiap pemeriksaan gratis",
    lead: "Command line Cops memuat setiap pemeriksaan, untuk siapa saja dan perusahaan mana saja, tanpa akun. Pro dan Team menambahkan yang butuh server: pemeriksaan terjadwal, riwayat, peringatan, dan tim.",
    note: "Pro dan Team segera hadir. Command line gratis hari ini, dengan setiap pemeriksaan.",
    words: ["Gratis: command line", "Pro", "Team"],
  },
  plans: {
    title: "Tiga paket di atas satu command line",
    free: {
      name: "Gratis",
      badge: "Tersedia sekarang",
      price: "$0",
      per: "Command line, untuk setiap orang dan setiap perusahaan, selamanya",
      points: ["Pemeriksaan biru: rahasia, riwayat git, paket, Dockerfile, file CI", "Pemeriksaan merah untuk host yang boleh Anda uji", "Gerbang, kode keluar, dan jawaban JSON untuk agen", "macOS, Linux, dan Windows, AGPL-3.0"],
    },
    pro: {
      name: "Pro",
      price: "Segera hadir",
      per: "",
      points: ["Pemeriksaan repositori dan image Anda secara terjadwal", "Peringatan lewat email, chat, atau ponsel", "Riwayat: tren dan waktu perbaikan", "Domain Anda dipantau untuk subdomain atau port terbuka yang baru"],
    },
    team: {
      name: "Team",
      price: "Segera hadir",
      per: "",
      points: ["Semua yang ada di Pro, untuk seluruh tim", "Tugaskan temuan dan kirim ke pelacak isu", "Orang kedua menyetujui setiap pengecualian", "Laporan untuk auditor atau pelanggan"],
    },
    compare: "Bandingkan paket",
  },
  table: {
    title: "Isi setiap paket",
    lead: "Tidak ada pemeriksaan yang butuh akun atau paket berbayar. Paket berbayar menambahkan server, ponsel, dan orang lain.",
    head: ["Bagian", "Gratis", "Pro", "Team"],
    yes: "Ya",
    no: "Tidak",
    groups: ["Pemeriksaan, di command line", "Terkelola", "Tim"],
    rows: {
      checks: ["Pemeriksaan biru atas file dan riwayat git", "Pemeriksaan merah atas host yang boleh Anda uji", "Gerbang, kode keluar, dan JSON untuk agen", "AI dengan kunci Anda sendiri"],
      hosted: ["Pemeriksaan terjadwal, dengan peringatan", "Riwayat dan banyak repositori dalam satu layar", "Perbaikan oleh AI, dibuka sebagai pull request", "Permukaan serangan dipantau setelah domain terbukti milik Anda"],
      team: ["Tugaskan temuan, pelacak isu, peran", "Orang kedua menyetujui pengecualian", "Pengecualian disetujui dari iPhone atau iPad", "Laporan untuk auditor atau pelanggan"],
    },
    inBoth: "Di Pro dan Team",
    inTeam: "Di Team",
  },
  licence: {
    title: "Lisensi komersial untuk produk tertutup",
    lead: "Cops berlisensi AGPL-3.0: pakai untuk apa saja, di rumah atau di kantor. Jika Anda mengubahnya dan memberikannya kepada orang lain, Anda membagikan kode sumbernya. Untuk memasukkan Cops ke produk sumber tertutup, atau bila perusahaan Anda tidak mengizinkan perangkat lunak AGPL, tersedia lisensi komersial.",
    card: "Lisensi komersial",
    from: `Dari ${LEGAL_ENTITY}, yang memegang lisensi dari ${MAKER}, pembuat command line-nya. Ketentuannya berbahasa Inggris.`,
    read: "Baca ketentuan lisensinya",
  },
  qa: {
    title: "Pertanyaan tentang harga",
    items: [
      ["Apakah command line gratis dipangkas?", "Tidak. Command line lengkap: tidak ada pemeriksaan yang butuh akun atau paket berbayar."],
      ["Apakah kode saya terlihat oleh Anda pada paket gratis?", "Tidak. Command line berjalan di komputer Anda dan menyimpan datanya di `~/.cops`."],
      ["Berapa harga Pro dan Team?", "Segera hadir. Command line gratis hari ini, dengan setiap pemeriksaan; harga Pro dan Team hadir bersama paketnya."],
      ["Apakah ada aplikasi desktop?", "Tidak. Pekerjaan di meja dilakukan di command line dan aplikasi web; aplikasi ponsel untuk peringatan dan pengecualian."],
    ],
  },
}

export const PRICING: Record<"en" | "id", PricingCopy> = { en, id }

/** The paid parts, in the order of the pricing table: [part, the plans that hold it]. The home page shows this list. */
export function paidParts(lang: "en" | "id"): [string, string][] {
  const { rows, inBoth, inTeam } = PRICING[lang].table
  return [...rows.hosted.map((part): [string, string] => [part, inBoth]), ...rows.team.map((part): [string, string] => [part, inTeam])]
}

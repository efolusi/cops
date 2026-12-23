/** The compare page, in English and Indonesian. The commands are cops's own (README "What works today"). */
const en = {
  meta: {
    title: "Compare: cops next to separate scanners",
    description: "The same security work done with one tool per kind of check, and with the one cops command, job by job.",
  },
  hero: {
    title: "cops next to a set of separate scanners",
    lead: "Many teams run one tool per kind of check and read each answer apart. Here is the same work, job by job, with the commands of cops.",
    words: ["secrets", "history", "packages", "Dockerfile", "CI files", "ports", "one gate"],
  },
  two: {
    title: "Two ways to check one repository",
    byHand: {
      title: "One tool per kind of check",
      points: [
        "A tool for secrets, one for packages, one for Dockerfiles, one for CI files, one for open ports",
        "Each with its own install, output and exit codes",
        "A tool that crashed or skipped a file can look the same as a clean result",
        "An agent with a shell can scan any host it can reach",
      ],
    },
    with: {
      title: "With cops, one command",
      points: ["One scanner, written from scratch, for both teams", "One list of findings, one gate and one set of exit codes", "A check that failed or left something out fails the gate", "A red check of another host waits for a person"],
    },
  },
  jobs: {
    title: "Job by job",
    lead: "The right column is the cops command from its README.",
    head: ["Job", "With separate tools", "With cops"],
    rows: [
      ["Keys left in files", "A secret scanner over the folder", "`cops blue check --only secret`"],
      ["Keys in the git history", "The same scanner again, in its history mode", "`cops blue check --history`; the answer names the first commit that held the key"],
      ["Packages with known holes", "A dependency scanner per ecosystem, online", "`cops blue check --only dependency`, offline, against advisory data on your machine"],
      ["Packages that are malware", "A tool that reads a feed of reported malware", "The same check; malware is critical and stands at the top"],
      ["Dockerfiles and CI files", "A linter for each format", "`cops blue check --only iac,workflow`"],
      ["Services anyone can reach", "A port scanner and a script per service", "`cops red check HOST`; one harmless question per port, no login"],
      ["One pass or fail in CI", "A script that joins the exit codes", "Exit 0 or 9 from the one command"],
      ["Let an AI agent help", "Give the agent each tool and its flags", "`COPS_AGENT=1`: one JSON answer; a red check of another host answers `NEEDS_PERSON`"],
    ],
  },
  lines: {
    title: "Where cops draws its lines",
    lead: "So you can see where cops fits and where it stops.",
    next: {
      title: "Lockfiles cops reads next",
      body: "These are not read yet, and a check that meets one fails the gate instead of passing over it.",
      kinds: ["Bun", "Poetry", "uv", "Pipenv", "Gradle", "Bundler"],
    },
    not: {
      title: "What cops will not do",
      items: ["Guess passwords, or move from one machine to the next", "Plant a web shell, or read data out of a database", "Run an attack no person started, or try to take a service down", "Test a system without permission"],
    },
  },
}

export type CompareCopy = typeof en

const id: CompareCopy = {
  meta: {
    title: "Perbandingan: cops di samping pemindai terpisah",
    description: "Pekerjaan keamanan yang sama, dengan satu alat untuk tiap jenis pemeriksaan dan dengan satu perintah cops, tugas demi tugas.",
  },
  hero: {
    title: "cops di samping sekumpulan pemindai terpisah",
    lead: "Banyak tim menjalankan satu alat untuk tiap jenis pemeriksaan dan membaca setiap jawabannya sendiri-sendiri. Inilah pekerjaan yang sama, tugas demi tugas, dengan perintah cops.",
    words: ["rahasia", "riwayat", "paket", "Dockerfile", "berkas CI", "port", "satu gerbang"],
  },
  two: {
    title: "Dua cara memeriksa satu repositori",
    byHand: {
      title: "Satu alat untuk tiap jenis pemeriksaan",
      points: [
        "Satu alat untuk rahasia, satu untuk paket, satu untuk Dockerfile, satu untuk berkas CI, satu untuk port terbuka",
        "Masing-masing dengan cara pasang, keluaran, dan kode keluarnya sendiri",
        "Alat yang macet atau melewatkan berkas bisa terlihat sama dengan hasil bersih",
        "Agen yang punya shell bisa memindai host mana pun yang bisa dijangkaunya",
      ],
    },
    with: {
      title: "Dengan cops, satu perintah",
      points: ["Satu pemindai, ditulis dari nol, untuk kedua tim", "Satu daftar temuan, satu gerbang, dan satu set kode keluar", "Pemeriksaan yang gagal atau melewatkan sesuatu membuat gerbang gagal", "Pemeriksaan merah ke host lain menunggu manusia"],
    },
  },
  jobs: {
    title: "Tugas demi tugas",
    lead: "Kolom kanan adalah perintah cops dari README-nya.",
    head: ["Tugas", "Dengan alat terpisah", "Dengan cops"],
    rows: [
      ["Kunci yang tertinggal di berkas", "Pemindai rahasia di atas map", "`cops blue check --only secret`"],
      ["Kunci di riwayat git", "Pemindai yang sama lagi, dalam mode riwayatnya", "`cops blue check --history`; jawabannya menyebut commit pertama yang memuat kunci itu"],
      ["Paket dengan celah yang sudah diketahui", "Pemindai dependensi per ekosistem, daring", "`cops blue check --only dependency`, luring, dengan data peringatan di komputer Anda"],
      ["Paket yang berupa malware", "Alat yang membaca umpan malware yang dilaporkan", "Pemeriksaan yang sama; malware bertingkat critical dan ada di paling atas"],
      ["Dockerfile dan berkas CI", "Linter untuk tiap format", "`cops blue check --only iac,workflow`"],
      ["Layanan yang bisa dijangkau siapa saja", "Pemindai port dan skrip per layanan", "`cops red check HOST`; satu pertanyaan aman per port, tanpa login"],
      ["Satu jawaban lolos atau gagal di CI", "Skrip yang menggabungkan kode keluar", "Exit 0 atau 9 dari satu perintah"],
      ["Dibantu agen AI", "Beri agen setiap alat beserta flag-nya", "`COPS_AGENT=1`: satu jawaban JSON; pemeriksaan merah ke host lain menjawab `NEEDS_PERSON`"],
    ],
  },
  lines: {
    title: "Batas-batas cops",
    lead: "Supaya Anda bisa melihat di mana cops cocok dan di mana cops berhenti.",
    next: {
      title: "Lockfile yang dibaca cops berikutnya",
      body: "Lockfile ini belum dibaca, dan pemeriksaan yang menemukannya membuat gerbang gagal alih-alih melewatinya.",
      kinds: ["Bun", "Poetry", "uv", "Pipenv", "Gradle", "Bundler"],
    },
    not: {
      title: "Yang tidak akan dilakukan cops",
      items: ["Menebak kata sandi, atau berpindah dari satu mesin ke mesin berikutnya", "Menanam web shell, atau membaca data dari basis data", "Menjalankan serangan yang tidak dimulai manusia, atau mencoba menjatuhkan layanan", "Menguji sistem tanpa izin"],
    },
  },
}

export const COMPARE: Record<"en" | "id", CompareCopy> = { en, id }

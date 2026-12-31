/**
 * The compare page, in English and Indonesian. The commands are Cops's own (README "What works today"). What the page
 * says Cops does is shown by a test of sgnd/cops, linked beside it (PROOFS); what it says of separate tools names the
 * job and claims no result, because nothing here measured them.
 */
const en = {
  meta: {
    title: "Compare: Cops next to separate scanners",
    description: "The same security work done with one tool per kind of check, and with the one Cops command, job by job.",
  },
  test: "Test:",
  code: "Code:",
  hero: {
    title: "Cops next to a set of separate scanners",
    lead: "You can check a repository with one tool per kind of check and read each answer apart. Here is the same work, job by job, with the commands of Cops and the test, or the code, that shows each one.",
    words: ["secrets", "history", "packages", "Dockerfile", "CI files", "ports", "one gate"],
  },
  two: {
    title: "Two ways to check one repository",
    byHand: {
      title: "One tool per kind of check",
      points: [
        "A tool for secrets, one for packages, one for Dockerfiles, one for CI files, one for open ports",
        "Each with its own install, output and exit codes",
        "How each one reports a scan that failed or a file it skipped is yours to check",
        "What an agent may scan is yours to set, tool by tool",
      ],
    },
    with: {
      title: "With Cops, one command",
      points: [
        "A scanner that failed is reported as failed, never as clean",
        "One list of findings and one gate in the answer of a check",
        "Each exit code has a fixed number, such as 0 for ok and 9 for a failed gate",
        "Without a saved permission, a red check of another host asks a person first and stops when the answer is no",
        "With a permission a person saved for that host, the check runs without asking",
        "An active check stops when the saved permission is not marked active",
      ],
    },
  },
  jobs: {
    title: "Job by job",
    lead: "Each job has the Cops command and a link to the test, or the code, that shows what it does. The tests show how Cops behaves; they measure no other tool.",
    head: ["Job", "With separate tools", "With Cops"],
    rows: [
      ["Keys left in files", "A secret scanner over the folder", "`cops blue check --only secret`"],
      ["Keys in the git history", "The same scanner again, in its history mode", "`cops blue check --history`; the answer names the first commit that held the key"],
      ["Packages with known holes", "A dependency scanner for the lockfiles you have", "`cops blue check --only dependency`, offline, against advisory data on your machine"],
      ["Packages that are malware", "A tool that reads a feed of reported malware", "The same check; malware is critical and stands at the top"],
      ["Dockerfiles and CI files", "A linter for each format", "`cops blue check --only iac,workflow`"],
      ["Services anyone can reach", "A port scanner and a script per service", "`cops red check HOST`; one harmless question per port, asked once more over TLS when the port seems to want it; no login"],
      ["One pass or fail in CI", "A script that joins the exit codes", "One command: exit 0 when the gate passes, 9 when it fails"],
      ["Let an AI agent help", "Give the agent each tool and its flags", "`COPS_AGENT=1`: one JSON answer; a red check of another host answers `NEEDS_PERSON`, unless a person saved a permission for that host"],
    ],
  },
  lines: {
    title: "Where Cops draws its lines",
    lead: "So you can see where Cops fits and where it stops.",
    next: {
      title: "Lockfiles Cops reads next",
      body: "These are not read yet, and a check that meets one fails the gate instead of passing over it.",
      kinds: ["Bun", "Poetry", "uv", "Pipenv", "Gradle", "Bundler"],
    },
    not: {
      title: "What Cops will not do",
      items: ["Guess passwords, or move from one machine to the next", "Plant a web shell, or read data out of a database", "Run an attack no person started, or try to take a service down", "Test a system without permission"],
      link: "Read this list in the plan of Cops",
    },
  },
}

export type CompareCopy = typeof en

const id: CompareCopy = {
  meta: {
    title: "Perbandingan: Cops di samping pemindai terpisah",
    description: "Pekerjaan keamanan yang sama, dengan satu alat untuk tiap jenis pemeriksaan dan dengan satu perintah Cops, tugas demi tugas.",
  },
  test: "Tes:",
  code: "Kode:",
  hero: {
    title: "Cops di samping sekumpulan pemindai terpisah",
    lead: "Anda bisa memeriksa repositori dengan satu alat untuk tiap jenis pemeriksaan dan membaca setiap jawabannya sendiri-sendiri. Inilah pekerjaan yang sama, tugas demi tugas, dengan perintah Cops dan tes, atau kodenya, yang menunjukkan masing-masing. Tes dan kodenya berbahasa Inggris.",
    words: ["rahasia", "riwayat", "paket", "Dockerfile", "file CI", "port", "satu gerbang"],
  },
  two: {
    title: "Dua cara memeriksa satu repositori",
    byHand: {
      title: "Satu alat untuk tiap jenis pemeriksaan",
      points: [
        "Satu alat untuk rahasia, satu untuk paket, satu untuk Dockerfile, satu untuk file CI, satu untuk port terbuka",
        "Masing-masing dengan cara pasang, keluaran, dan kode keluarnya sendiri",
        "Cara masing-masing melaporkan pemindaian yang gagal atau file yang dilewati perlu Anda periksa sendiri",
        "Apa yang boleh dipindai agen perlu Anda atur sendiri, alat demi alat",
      ],
    },
    with: {
      title: "Dengan Cops, satu perintah",
      points: [
        "Pemindai yang gagal dilaporkan gagal, tidak pernah disebut bersih",
        "Satu daftar temuan dan satu gerbang dalam jawaban sebuah pemeriksaan",
        "Setiap kode keluar punya angka tetap, misalnya 0 untuk ok dan 9 untuk gerbang yang gagal",
        "Tanpa izin yang tersimpan, pemeriksaan merah ke host lain bertanya dulu ke manusia dan berhenti bila jawabannya tidak",
        "Dengan izin yang disimpan seseorang untuk host itu, pemeriksaan berjalan tanpa bertanya",
        "Pemeriksaan aktif berhenti bila izin yang tersimpan tidak ditandai aktif",
      ],
    },
  },
  jobs: {
    title: "Tugas demi tugas",
    lead: "Setiap tugas memuat perintah Cops dan tautan ke tes, atau kode, yang menunjukkan apa yang dilakukannya. Tes itu menunjukkan cara kerja Cops; tidak ada alat lain yang diukur.",
    head: ["Tugas", "Dengan alat terpisah", "Dengan Cops"],
    rows: [
      ["Kunci yang tertinggal di file", "Pemindai rahasia di atas folder", "`cops blue check --only secret`"],
      ["Kunci di riwayat git", "Pemindai yang sama lagi, dalam mode riwayatnya", "`cops blue check --history`; jawabannya menyebut commit pertama yang memuat kunci itu"],
      ["Paket dengan celah yang sudah diketahui", "Pemindai dependensi untuk lockfile yang Anda punya", "`cops blue check --only dependency`, offline, dengan data peringatan di komputer Anda"],
      ["Paket yang berupa malware", "Alat yang membaca umpan malware yang dilaporkan", "Pemeriksaan yang sama; malware bertingkat critical dan ada di paling atas"],
      ["Dockerfile dan file CI", "Linter untuk tiap format", "`cops blue check --only iac,workflow`"],
      ["Layanan yang bisa dijangkau siapa saja", "Pemindai port dan skrip per layanan", "`cops red check HOST`; satu pertanyaan aman per port, ditanyakan sekali lagi lewat TLS bila port itu tampaknya memintanya; tanpa login"],
      ["Satu jawaban lolos atau gagal di CI", "Skrip yang menggabungkan kode keluar", "Satu perintah: kode keluar 0 saat gerbang lolos, 9 saat gagal"],
      ["Dibantu agen AI", "Beri agen setiap alat beserta flag-nya", "`COPS_AGENT=1`: satu jawaban JSON; pemeriksaan merah ke host lain menjawab `NEEDS_PERSON`, kecuali seseorang sudah menyimpan izin untuk host itu"],
    ],
  },
  lines: {
    title: "Batas-batas Cops",
    lead: "Supaya Anda bisa melihat di mana Cops cocok dan di mana Cops berhenti.",
    next: {
      title: "Lockfile yang dibaca Cops berikutnya",
      body: "Lockfile ini belum dibaca, dan pemeriksaan yang menemukannya membuat gerbang gagal alih-alih melewatinya.",
      kinds: ["Bun", "Poetry", "uv", "Pipenv", "Gradle", "Bundler"],
    },
    not: {
      title: "Yang tidak akan dilakukan Cops",
      items: ["Menebak kata sandi, atau berpindah dari satu mesin ke mesin berikutnya", "Menanam web shell, atau membaca data dari database", "Menjalankan serangan yang tidak dimulai manusia, atau mencoba menjatuhkan layanan", "Menguji sistem tanpa izin"],
      link: "Baca daftar ini di rencana Cops (bahasa Inggris)",
    },
  },
}

export const COMPARE: Record<"en" | "id", CompareCopy> = { en, id }

/**
 * What shows a claim, in sgnd/cops at COPS_VERSION: a test, by its file, the line of its `func` and its name; or, where
 * no test shows it, the code, by its file, a line and words of that line. test/compare-proofs.test.ts reads each.
 */
export type Proof = { file: string; line: number } & ({ test: string } | { words: string })

const SAVED_PERMISSION: Proof = { file: "internal/cli/red.go", line: 128, words: "grantFor(host)" }

/** What shows each claim about Cops, in the order of the copy above. */
export const PROOFS: { with: Proof[][]; jobs: Proof[][]; next: Proof[] } = {
  with: [
    [{ file: "internal/engine/engine_test.go", line: 142, test: "TestFailures" }],
    [{ file: "internal/cli/contract_test.go", line: 115, test: "TestBlueCheckAnswerKeepsItsFields" }],
    [{ file: "internal/out/out_test.go", line: 13, test: "TestExitCodesAreTheContract" }],
    [{ file: "internal/cli/check_test.go", line: 221, test: "TestRedCheckSendsNothingWithoutTheYes" }],
    [SAVED_PERMISSION],
    [{ file: "internal/cli/red_active_test.go", line: 114, test: "TestActiveWithPassiveGrantRefuses" }],
  ],
  jobs: [
    [{ file: "internal/cli/check_test.go", line: 111, test: "TestBlueCheckFailsOnASecretAndNeverPrintsIt" }],
    [{ file: "internal/engine/secret/history_test.go", line: 72, test: "TestHistory" }],
    [{ file: "internal/engine/dependency/imports_test.go", line: 15, test: "TestEngineImportsNoNetworkOrProcess" }],
    [{ file: "internal/engine/dependency/pack_test.go", line: 98, test: "TestMalwareIsCritical" }],
    [{ file: "internal/engine/config/scan_test.go", line: 23, test: "TestScanReadsTheFiles" }],
    [
      { file: "internal/engine/exposure/exposure_test.go", line: 117, test: "TestProbes" },
      { file: "internal/engine/exposure/tls_test.go", line: 75, test: "TestTheSameQuestionAgainOverTLS" },
    ],
    [{ file: "internal/cli/check_test.go", line: 367, test: "TestASkippedKindFailsTheGate" }],
    [{ file: "internal/cli/check_test.go", line: 204, test: "TestAnAgentCannotLookAtAnotherMachine" }, SAVED_PERMISSION],
  ],
  // The first names the lockfiles, the second shows that one left unread fails the gate.
  next: [
    { file: "internal/engine/dependency/scan_test.go", line: 418, test: "TestUnsupportedFileNames" },
    { file: "internal/cli/check_test.go", line: 136, test: "TestBlueCheckFailsWhenItLeftSomethingOut" },
  ],
}

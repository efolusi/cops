/**
 * The home page, in English and Indonesian. Each claim is true of the cops release COPS_VERSION (lib/site/version.ts);
 * what the command line prints is in lib/site/output.ts, word for word.
 */
import { COPS_VERSION } from "../version"

const en = {
  meta: {
    title: "cops: one security check for what you build and run",
    description:
      "cops finds leaked keys, vulnerable packages, risky CI jobs, Dockerfile mistakes and services anyone can reach. One list of findings and one pass or fail, on your own machine, for you and your AI agent.",
    card: "One security check for what you build and run",
  },
  hero: {
    title: "One security check for what you build and run",
    lead: "cops looks for the mistakes most break-ins start with: a key in the git history, a package with a known hole, a CI job with too much power, a service anyone can reach. One list of findings and one pass or fail, on your own machine.",
    seeCheck: "See a real check",
    facts: [`${COPS_VERSION} for macOS, Linux and Windows`, "Free and open source, AGPL-3.0", "No account and no upload"],
    agent: "Your agent runs the same check you do, under the same gate.",
    answerLabel: "The answer of the check",
    counts: ["1 critical", "2 high", "3 medium"],
  },
  reads: {
    title: "The files cops reads in your project",
    lead: "No plugin to set up: point it at a folder and it finds the lockfiles, Dockerfiles and CI files, and reads each by the rules of its own package manager or CI.",
    blueTitle: "Blue team reads",
    advisories: "Advisory data it looks packages up in, kept on your machine",
    adv: ["OSV advisories", "CISA known exploited", "EPSS exploit scores"],
    redTitle: "Red team asks",
    reachable: "Shown to be reachable from outside",
  },
  check: {
    title: "A real cops check of a small shop's repository",
    lead: "A folder with a key in a settings file, a Dockerfile and a GitHub Actions workflow. On the right is what cops printed, word for word.",
    notes: [
      ["Where, and what to do", "Every finding names the file and line, and the fix. The value of the key is never printed."],
      ["What it could not check", "No advisory data on this machine, so the package check was skipped, and the gate fails on it. `cops update --data` fetches it once."],
      ["One answer for a script", "Exit code 9 when the gate fails, 0 when it passes: a CI job or a git hook needs nothing else."],
    ],
    terminal: "Terminal: cops blue check",
  },
  teams: {
    title: "Two teams: one reads from the inside, one asks from the outside",
    lead: "The team is the first word of the command, so you always know whether cops will touch another system.",
    blue: {
      title: "Blue team: what you have",
      points: [
        "Leaked keys in files and, with `--history`, in every commit a branch or tag still reaches",
        "Packages of Go, npm, pnpm, Yarn, Maven, pip, Composer and Cargo with known holes, malware first",
        "Dockerfiles, GitHub Actions workflows and GitLab CI files",
      ],
      touches: "Nothing: it reads files and makes no network call",
      who: "You or your AI agent",
      words: ["git history", "secret", "workflow", "iac", "OSV, CISA, EPSS"],
    },
    red: {
      title: "Red team: a running host",
      points: [
        "One connection to each of 18 ports, and one harmless question",
        "Docker, Redis, Kong, Prometheus, Kafka, Elasticsearch, MongoDB and the kubelet answering without a login",
        "No login is tried, no data is read, nothing is changed",
      ],
      touches: "The host you name, so it needs permission for that host",
      who: "You. An agent gets `NEEDS_PERSON`",
      person: "Only a person can say yes",
      words: ["staging.example.com", "18 ports", "redis: no login"],
    },
    touchesLabel: "Touches",
    whoLabel: "Who starts it",
  },
  limits: {
    label: "What cops will not do",
    statement: "cops proves that a hole is there. It does not use it, and it never tests a system without **permission**.",
  },
  agents: {
    title: "cops for AI agents: every check, never the gate",
    lead: "A program gets one JSON object with stable names and exit codes. It can check and read the fixes; it can never waive a finding, and a red check of another host stops and asks for you.",
    points: ["JSON on stdout when it is not a terminal, or with `COPS_AGENT=1`", "Exit 6 when a person has to decide", "Names and codes that v1.0.0 keeps until 2.0.0"],
    works: "Works with any agent that runs a command",
    blueTerm: "Terminal: an agent runs a blue check",
    redTerm: "Terminal: an agent asks for a red check",
  },
  gate: {
    title: "Gate rules: what fails a check",
    lead: "A scanner that failed is reported as failed, never as clean. These rules decide the pass or fail of every check.",
    rules: [
      ["secret-found", "Any secret, at any severity"],
      ["severity-high", "A finding rated high or critical"],
      ["severity-unrated", "A hole whose advisory gives no severity"],
      ["known-exploited", "On the CISA list of exploited holes"],
      ["kind-failed", "A check that failed"],
      ["kind-incomplete", "A file it could not read, a host that did not answer"],
      ["kind-skipped", "A check the run asked for and skipped, such as packages without advisory data"],
    ],
    exits: [
      ["0", "passed"],
      ["9", "the gate failed"],
      ["6", "needs a person"],
    ],
  },
  product: {
    title: "The cops command line is free. The rest is built on it.",
    lead: "Every check runs in the free command line, with no account. The paid parts add what needs a server or a phone: schedules, history, a team.",
    cli: {
      badge: "Free, available now",
      title: "Command line",
      points: ["Both teams, every check, the gate", "The JSON answer for programs and agents", "macOS, Linux and Windows"],
    },
    parts: [
      ["Web app", "Trends, time to fix and many repositories on one screen."],
      ["Hosted service", "Checks of repositories, images and cloud accounts on a schedule, with alerts."],
      ["Team", "Assign findings, send them to an issue tracker, and a second person approves a waiver."],
      ["iPhone and iPad", "An alert on a new critical finding; approve or refuse a waiver from the phone."],
    ],
  },
  next: {
    title: "Coming soon: more checks in one command",
    lead: "Each new check joins the same list of findings, the same gate and the same report. The command line already holds their names.",
    terminal: "Terminal: cops schema --coming-soon",
    lanes: [
      {
        title: "Keys and open services",
        items: [
          ["Whether a found key still works", "One read-only call to the provider that issued it, started by a person"],
          ["Admin consoles with default keys", "AI gateways, test consoles and registries open to anyone"],
          ["Git hooks and CI recipes", "Staged files before each commit, a gate before each push"],
        ],
      },
      {
        title: "Servers and web checks",
        items: [
          ["A server from the inside", "Weak settings and secrets on disk, over a login that already works"],
          ["Signs of a break-in", "Programs run from /dev/shm, new jobs, sudo rules and SSH keys"],
          ["Web and TLS checks", "Nuclei templates, against targets you mark as allowed"],
        ],
      },
      {
        title: "Reports, code rules and AI",
        items: [
          ["SARIF, CycloneDX and SPDX", "And Markdown for a pull request comment"],
          ["Insecure code", "Semgrep rule syntax for Go, JavaScript, TypeScript and Python"],
          ["An MCP server, and AI with your key", "Off by default; the gate never reads the AI's verdict"],
        ],
      },
    ],
  },
  faq: {
    title: "Questions about cops",
    lead: "The answers come from the cops README and the checks coming soon.",
    items: [
      ["Does my code leave my machine?", "No. A blue check makes no network call. `cops update --data` downloads whole public files at fixed addresses, so nobody learns which packages you have."],
      ["Does cops run other scanners?", "No. It is one scanner written from scratch. It reads the formats security teams already use, such as OSV advisories, so their data keeps working with it."],
      ["Can an AI agent waive a finding?", "No. An agent can run a check and read the fixes. Only a person can waive a finding or loosen the gate, and a red check of another host answers an agent with `NEEDS_PERSON`."],
      ["What does a red check send to a host?", "One connection to each of 18 ports and one harmless question, and a second one over TLS where the first gives no clear answer. It tries no login and changes nothing."],
      ["May I use it at work?", "Yes, for any purpose. It is AGPL-3.0. To build cops into a closed-source product, a commercial licence is available."],
    ],
  },
  start: {
    title: "Install cops and run your first check",
    lead: "One file for your system, checked against its SHA-256 before it is installed. Fetch the advisory data once, then check any folder.",
    docs: "Read the docs",
  },
}

export type IndexCopy = typeof en

const id: IndexCopy = {
  meta: {
    title: "cops: satu pemeriksaan keamanan untuk apa yang Anda bangun dan jalankan",
    description:
      "cops menemukan kunci bocor, paket rentan, job CI berisiko, kesalahan Dockerfile, dan layanan yang terbuka untuk siapa saja. Satu daftar temuan, satu jawaban lolos atau gagal, di komputer Anda sendiri.",
    card: "Satu pemeriksaan keamanan untuk apa yang Anda bangun dan jalankan",
  },
  hero: {
    title: "Satu pemeriksaan keamanan untuk apa yang Anda bangun dan jalankan",
    lead: "cops mencari kesalahan yang menjadi awal kebanyakan pembobolan: kunci di riwayat git, paket dengan celah yang sudah diketahui, job CI dengan hak terlalu besar, layanan yang bisa dijangkau siapa saja. Satu daftar temuan dan satu jawaban lolos atau gagal, di komputer Anda sendiri.",
    seeCheck: "Lihat pemeriksaan nyata",
    facts: [`${COPS_VERSION} untuk macOS, Linux, dan Windows`, "Gratis dan sumber terbuka, AGPL-3.0", "Tanpa akun dan tanpa unggahan"],
    agent: "Agen Anda menjalankan pemeriksaan yang sama dengan Anda, di bawah gerbang yang sama.",
    answerLabel: "Jawaban pemeriksaan",
    counts: ["1 critical", "2 high", "3 medium"],
  },
  reads: {
    title: "Berkas yang dibaca cops di proyek Anda",
    lead: "Tidak ada plugin yang perlu dipasang: tunjuk sebuah map, lalu cops menemukan lockfile, Dockerfile, dan berkas CI, dan membaca masing-masing dengan aturan pengelola paket atau CI-nya sendiri.",
    blueTitle: "Yang dibaca tim biru",
    advisories: "Data peringatan untuk mencocokkan paket, disimpan di komputer Anda",
    adv: ["Peringatan OSV", "Daftar CISA yang dieksploitasi", "Skor eksploit EPSS"],
    redTitle: "Yang ditanya tim merah",
    reachable: "Terbukti bisa dijangkau dari luar",
  },
  check: {
    title: "Pemeriksaan cops yang nyata pada repositori sebuah toko kecil",
    lead: "Sebuah map berisi kunci di berkas pengaturan, sebuah Dockerfile, dan workflow GitHub Actions. Di sebelah kanan adalah cetakan cops, kata demi kata.",
    notes: [
      ["Di mana, dan apa yang perlu dilakukan", "Setiap temuan menyebut berkas dan barisnya, serta perbaikannya. Nilai kunci tidak pernah dicetak."],
      ["Yang tidak bisa diperiksa", "Belum ada data peringatan di komputer ini, jadi pemeriksaan paket dilewati, dan gerbang gagal karenanya. `cops update --data` mengunduhnya sekali."],
      ["Satu jawaban untuk skrip", "Kode keluar 9 saat gerbang gagal, 0 saat lolos: job CI atau git hook tidak butuh apa pun lagi."],
    ],
    terminal: "Terminal: cops blue check",
  },
  teams: {
    title: "Dua tim: satu membaca dari dalam, satu bertanya dari luar",
    lead: "Tim adalah kata pertama perintahnya, jadi Anda selalu tahu apakah cops akan menyentuh sistem lain.",
    blue: {
      title: "Tim biru: apa yang Anda miliki",
      points: [
        "Kunci yang bocor di berkas dan, dengan `--history`, di setiap commit yang masih dijangkau sebuah cabang atau tag",
        "Paket Go, npm, pnpm, Yarn, Maven, pip, Composer, dan Cargo dengan celah yang sudah diketahui, malware paling atas",
        "Dockerfile, workflow GitHub Actions, dan berkas GitLab CI",
      ],
      touches: "Tidak ada: tim ini membaca berkas dan tidak melakukan panggilan jaringan",
      who: "Anda atau agen AI Anda",
      words: ["riwayat git", "secret", "workflow", "iac", "OSV, CISA, EPSS"],
    },
    red: {
      title: "Tim merah: host yang sedang berjalan",
      points: [
        "Satu sambungan ke tiap 18 port, dan satu pertanyaan yang aman",
        "Docker, Redis, Kong, Prometheus, Kafka, Elasticsearch, MongoDB, dan kubelet yang menjawab tanpa login",
        "Tidak ada login yang dicoba, tidak ada data yang dibaca, tidak ada yang diubah",
      ],
      touches: "Host yang Anda sebut, jadi perlu izin untuk host itu",
      who: "Anda. Agen mendapat `NEEDS_PERSON`",
      person: "Hanya manusia yang bisa mengizinkan",
      words: ["staging.example.com", "18 port", "redis: tanpa login"],
    },
    touchesLabel: "Menyentuh",
    whoLabel: "Yang menjalankan",
  },
  limits: {
    label: "Yang tidak akan dilakukan cops",
    statement: "cops membuktikan bahwa sebuah celah ada. cops tidak memakainya, dan tidak pernah menguji sistem tanpa **izin**.",
  },
  agents: {
    title: "cops untuk agen AI: semua pemeriksaan, tidak pernah gerbangnya",
    lead: "Program mendapat satu objek JSON dengan nama dan kode keluar yang tetap. Program bisa memeriksa dan membaca perbaikan; program tidak pernah bisa mengecualikan temuan, dan pemeriksaan merah ke host lain berhenti dan meminta Anda.",
    points: ["JSON di stdout bila bukan terminal, atau dengan `COPS_AGENT=1`", "Kode keluar 6 saat manusia harus memutuskan", "Nama dan kode yang dijaga v1.0.0 sampai 2.0.0"],
    works: "Bisa dipakai agen apa pun yang menjalankan perintah",
    blueTerm: "Terminal: agen menjalankan pemeriksaan biru",
    redTerm: "Terminal: agen meminta pemeriksaan merah",
  },
  gate: {
    title: "Aturan gerbang: yang membuat pemeriksaan gagal",
    lead: "Pemindai yang gagal dilaporkan gagal, tidak pernah bersih. Aturan ini menentukan lolos atau gagalnya setiap pemeriksaan.",
    rules: [
      ["secret-found", "Rahasia apa pun, pada tingkat keparahan apa pun"],
      ["severity-high", "Temuan dengan tingkat high atau critical"],
      ["severity-unrated", "Celah yang peringatannya tidak memberi tingkat keparahan"],
      ["known-exploited", "Ada di daftar CISA tentang celah yang dieksploitasi"],
      ["kind-failed", "Pemeriksaan yang gagal"],
      ["kind-incomplete", "Berkas yang tidak bisa dibaca, host yang tidak menjawab"],
      ["kind-skipped", "Pemeriksaan yang diminta tetapi dilewati, misalnya paket tanpa data peringatan"],
    ],
    exits: [
      ["0", "lolos"],
      ["9", "gerbang gagal"],
      ["6", "perlu manusia"],
    ],
  },
  product: {
    title: "Baris perintah cops gratis. Sisanya dibangun di atasnya.",
    lead: "Setiap pemeriksaan berjalan di baris perintah yang gratis, tanpa akun. Bagian berbayar menambahkan yang butuh server atau ponsel: jadwal, riwayat, tim.",
    cli: {
      badge: "Gratis, tersedia sekarang",
      title: "Baris perintah",
      points: ["Kedua tim, setiap pemeriksaan, gerbangnya", "Jawaban JSON untuk program dan agen", "macOS, Linux, dan Windows"],
    },
    parts: [
      ["Aplikasi web", "Tren, waktu perbaikan, dan banyak repositori dalam satu layar."],
      ["Layanan terkelola", "Pemeriksaan repositori, image, dan akun cloud secara terjadwal, dengan peringatan."],
      ["Tim", "Tugaskan temuan, kirim ke pelacak isu, dan orang kedua menyetujui pengecualian."],
      ["iPhone dan iPad", "Peringatan untuk temuan critical yang baru; setujui atau tolak pengecualian dari ponsel."],
    ],
  },
  next: {
    title: "Segera hadir: lebih banyak pemeriksaan dalam satu perintah",
    lead: "Setiap pemeriksaan baru masuk ke daftar temuan, gerbang, dan laporan yang sama. Baris perintahnya sudah memuat namanya.",
    terminal: "Terminal: cops schema --coming-soon",
    lanes: [
      {
        title: "Kunci dan layanan terbuka",
        items: [
          ["Apakah kunci yang ditemukan masih berlaku", "Satu panggilan baca saja ke penyedia yang menerbitkannya, dimulai oleh manusia"],
          ["Konsol admin dengan kunci bawaan", "Gateway AI, konsol uji, dan registry yang terbuka untuk siapa saja"],
          ["Git hook dan resep CI", "Berkas staged sebelum setiap commit, gerbang sebelum setiap push"],
        ],
      },
      {
        title: "Server dan pemeriksaan web",
        items: [
          ["Server dari dalam", "Pengaturan lemah dan rahasia di disk, lewat login yang sudah berjalan"],
          ["Tanda pembobolan", "Program yang berjalan dari /dev/shm, job baru, aturan sudo, dan kunci SSH"],
          ["Pemeriksaan web dan TLS", "Template Nuclei, pada target yang Anda tandai boleh diuji"],
        ],
      },
      {
        title: "Laporan, aturan kode, dan AI",
        items: [
          ["SARIF, CycloneDX, dan SPDX", "Juga Markdown untuk komentar pull request"],
          ["Kode yang tidak aman", "Sintaks aturan Semgrep untuk Go, JavaScript, TypeScript, dan Python"],
          ["Server MCP, dan AI dengan kunci Anda", "Mati secara bawaan; gerbang tidak pernah membaca putusan AI"],
        ],
      },
    ],
  },
  faq: {
    title: "Pertanyaan tentang cops",
    lead: "Jawabannya diambil dari README cops dan pemeriksaan yang segera hadir.",
    items: [
      ["Apakah kode saya keluar dari komputer saya?", "Tidak. Pemeriksaan biru tidak melakukan panggilan jaringan. `cops update --data` mengunduh berkas publik utuh dari alamat tetap, jadi tidak ada yang tahu paket apa yang Anda pakai."],
      ["Apakah cops menjalankan pemindai lain?", "Tidak. cops adalah satu pemindai yang ditulis dari nol. cops membaca format yang sudah dipakai tim keamanan, seperti peringatan OSV, jadi data mereka tetap bisa dipakai."],
      ["Bisakah agen AI mengecualikan temuan?", "Tidak. Agen bisa menjalankan pemeriksaan dan membaca perbaikan. Hanya manusia yang bisa mengecualikan temuan atau melonggarkan gerbang, dan pemeriksaan merah ke host lain menjawab agen dengan `NEEDS_PERSON`."],
      ["Apa yang dikirim pemeriksaan merah ke sebuah host?", "Satu sambungan ke tiap 18 port dan satu pertanyaan yang aman, dan sambungan kedua lewat TLS bila yang pertama tidak memberi jawaban jelas. Tidak ada login yang dicoba dan tidak ada yang diubah."],
      ["Bolehkah saya memakainya di kantor?", "Boleh, untuk tujuan apa pun. Lisensinya AGPL-3.0. Untuk memasukkan cops ke produk sumber tertutup, tersedia lisensi komersial."],
    ],
  },
  start: {
    title: "Pasang cops dan jalankan pemeriksaan pertama",
    lead: "Satu berkas untuk sistem Anda, dicek dengan SHA-256-nya sebelum dipasang. Unduh data peringatan sekali, lalu periksa map mana pun.",
    docs: "Baca dokumentasi",
  },
}

export const INDEX: Record<"en" | "id", IndexCopy> = { en, id }

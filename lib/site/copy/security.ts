/** The security page, in English and Indonesian. Each claim is true of the cops release COPS_VERSION (lib/site/version.ts). */
const en = {
  meta: {
    title: "Security of cops: your code and keys stay with you",
    description: "How cops keeps your code, your keys and other people's systems safe: what stays on your machine, what a red check sends, and how to check a download.",
  },
  hero: {
    title: "Security of cops: your code stays on your machine",
    lead: "A security tool reads your keys and touches other people's systems, so it keeps strict rules of its own. These are the rules cops keeps, and how you can check them.",
    words: ["~/.cops", "aws-access-key-id", "no value kept"],
  },
  rules: {
    title: "Four rules cops keeps",
    items: [
      ["A secret's value is never shown", "cops never prints, stores or sends the value of a key it finds. A fingerprint names it instead."],
      ["A failed check is a failure", "A scanner that failed, or had to leave a file out, is reported as failed and fails the gate."],
      ["Nothing leaves your machine", "A blue check makes no network call. Your code and findings stay in your folder and `~/.cops`."],
      ["Only what you may test", "A step that touches a target needs permission for that target, said by a person."],
    ],
  },
  red: {
    title: "A red check asks a person first",
    lead: "Your own machine needs no permission. For any other host, cops says what it will do, and a person types the host name at the terminal.",
    points: ["One connection to each of 18 ports, and one harmless question", "No login is tried, no stored data is read, nothing is changed", "An agent that runs cops as a program gets `NEEDS_PERSON` and exit 6"],
    note: "The stop holds for a program. An agent that opens a terminal of its own and types the name is not stopped by it, so keep that power away from agents you do not trust.",
    question: "Terminal: the question before a red check",
    agent: "Terminal: an agent asks for a red check",
  },
  download: {
    title: "Check that a download is ours",
    lead: "Each release has a SHA-256 for every archive, and a build provenance attestation signed by the release workflow when it built the archive from a tag.",
    points: ["The install script refuses an archive whose SHA-256 differs", "The attestation records the tag and the commit", "Built with `-trimpath` and no build ID: the same commit and Go version give the same program"],
  },
  data: {
    title: "The public data cops fetches",
    lead: "`cops update --data` asks for whole files at fixed addresses, so nobody learns which packages you have. A check never fetches by itself.",
    head: ["Data", "From", "Licence"],
    rows: [
      ["Advisories for Go, npm, Maven, PyPI, Packagist and crates.io, with reported malware", "OSV", "By source, mostly CC-BY 4.0 and CC0"],
      ["Vulnerabilities known to be exploited", "CISA", "CC0"],
      ["Exploit scores", "EPSS, FIRST", "Free to use, with attribution"],
    ],
  },
  limits: {
    title: "What cops will not do",
    lead: "cops proves that a hole is there. It does not use it.",
    items: ["Guess passwords", "Move from one machine to the next inside a network", "Plant a web shell, or open a shell on a target", "Read data out of a database", "Run an attack that no person started", "Try to take a service down"],
    report: "Report a flaw in cops",
    rows: [
      ["How", "Privately, from the Security tab of sgnd/cops; never in a public issue"],
      ["Acknowledged", "Within 3 working days"],
      ["First assessment", "Within 10 working days"],
      ["Fix and advisory", "Agreed with you, by severity"],
    ],
  },
}

export type SecurityCopy = typeof en

const id: SecurityCopy = {
  meta: {
    title: "Keamanan cops: kode dan kunci Anda tetap pada Anda",
    description: "Cara cops menjaga kode Anda, kunci Anda, dan sistem orang lain: apa yang tetap di komputer Anda, apa yang dikirim pemeriksaan merah, dan cara mengecek unduhan.",
  },
  hero: {
    title: "Keamanan cops: kode Anda tetap di komputer Anda",
    lead: "Alat keamanan membaca kunci Anda dan menyentuh sistem orang lain, jadi alat itu sendiri wajib punya aturan yang ketat. Inilah aturan yang dijaga cops, dan cara Anda mengeceknya.",
    words: ["~/.cops", "aws-access-key-id", "nilai tidak disimpan"],
  },
  rules: {
    title: "Empat aturan yang dijaga cops",
    items: [
      ["Nilai rahasia tidak pernah ditampilkan", "cops tidak pernah mencetak, menyimpan, atau mengirim nilai kunci yang ditemukannya. Sidik jari yang menyebutnya."],
      ["Pemeriksaan yang gagal tetap kegagalan", "Pemindai yang gagal, atau harus melewatkan sebuah berkas, dilaporkan gagal dan membuat gerbang gagal."],
      ["Tidak ada yang keluar dari komputer Anda", "Pemeriksaan biru tidak melakukan panggilan jaringan. Kode dan temuan Anda tetap di map Anda dan di `~/.cops`."],
      ["Hanya yang boleh Anda uji", "Langkah yang menyentuh sebuah target perlu izin untuk target itu, dari manusia."],
    ],
  },
  red: {
    title: "Pemeriksaan merah bertanya ke manusia dulu",
    lead: "Komputer Anda sendiri tidak perlu izin. Untuk host lain, cops menyebut apa yang akan dilakukannya, lalu seseorang mengetik nama host di terminal.",
    points: ["Satu sambungan ke tiap 18 port, dan satu pertanyaan yang aman", "Tidak ada login yang dicoba, tidak ada data tersimpan yang dibaca, tidak ada yang diubah", "Agen yang menjalankan cops sebagai program mendapat `NEEDS_PERSON` dan exit 6"],
    note: "Penghentian ini berlaku untuk program. Agen yang membuka terminalnya sendiri dan mengetik nama host tidak dihentikan olehnya, jadi jauhkan kemampuan itu dari agen yang tidak Anda percayai.",
    question: "Terminal: pertanyaan sebelum pemeriksaan merah",
    agent: "Terminal: agen meminta pemeriksaan merah",
  },
  download: {
    title: "Cek bahwa unduhan memang dari kami",
    lead: "Setiap rilis punya SHA-256 untuk setiap arsip, dan atestasi asal build yang ditandatangani workflow rilis saat membangun arsip itu dari sebuah tag.",
    points: ["Skrip pemasang menolak arsip yang SHA-256-nya berbeda", "Atestasi mencatat tag dan commit-nya", "Dibangun dengan `-trimpath` dan tanpa build ID: commit dan versi Go yang sama memberi program yang sama"],
  },
  data: {
    title: "Data publik yang diunduh cops",
    lead: "`cops update --data` meminta berkas utuh dari alamat tetap, jadi tidak ada yang tahu paket apa yang Anda pakai. Pemeriksaan tidak pernah mengunduh sendiri.",
    head: ["Data", "Sumber", "Lisensi"],
    rows: [
      ["Peringatan untuk Go, npm, Maven, PyPI, Packagist, dan crates.io, beserta malware yang dilaporkan", "OSV", "Menurut sumbernya, kebanyakan CC-BY 4.0 dan CC0"],
      ["Kerentanan yang diketahui sedang dieksploitasi", "CISA", "CC0"],
      ["Skor eksploit", "EPSS, FIRST", "Bebas dipakai, dengan atribusi"],
    ],
  },
  limits: {
    title: "Yang tidak akan dilakukan cops",
    lead: "cops membuktikan bahwa sebuah celah ada. cops tidak memakainya.",
    items: ["Menebak kata sandi", "Berpindah dari satu mesin ke mesin berikutnya di dalam jaringan", "Menanam web shell, atau membuka shell di target", "Membaca data dari basis data", "Menjalankan serangan yang tidak dimulai oleh manusia", "Mencoba menjatuhkan layanan"],
    report: "Laporkan celah di cops",
    rows: [
      ["Caranya", "Secara privat, dari tab Security di sgnd/cops; tidak pernah lewat isu publik"],
      ["Diterima", "Dalam 3 hari kerja"],
      ["Penilaian pertama", "Dalam 10 hari kerja"],
      ["Perbaikan dan pemberitahuan", "Disepakati bersama Anda, menurut tingkat keparahan"],
    ],
  },
}

export const SECURITY: Record<"en" | "id", SecurityCopy> = { en, id }

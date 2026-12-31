/** The security page, in English and Indonesian. Each claim is true of the Cops release COPS_VERSION (lib/site/version.ts). */
const en = {
  meta: {
    title: "Security of Cops: your code and keys stay with you",
    description: "How Cops keeps your code, your keys and other people's systems safe: what stays on your machine, what a red check sends, and how to check a download.",
  },
  hero: {
    title: "Security of Cops: your code stays on your machine",
    lead: "A security tool reads your keys and touches other people's systems, so it keeps strict rules of its own. These are the rules Cops keeps, and how you can check them.",
    words: ["~/.cops", "aws-access-key-id", "no value kept"],
  },
  rules: {
    title: "Four rules Cops keeps",
    items: [
      ["A secret's value is never shown", "Cops never prints, stores or sends the value of a key it finds. A fingerprint names it instead."],
      ["A failed check is a failure", "A scanner that failed, or had to leave a file out, is reported as failed and fails the gate."],
      ["Nothing leaves your machine", "A blue check makes no network call. Your code and findings stay in your folder and `~/.cops`."],
      ["Only what you may test", "A step that touches a target needs permission for that target, and only a person can give it."],
    ],
  },
  red: {
    title: "A red check needs a person's permission",
    lead: "Your own machine needs no permission. Any other host needs one, given in one of two ways: a person saves it with `cops red grant add HOST`, and checks of that host then run without asking; or a person types the host name at the terminal, for one check. An active check (`--mode active`) always needs a saved permission marked `--active`, on your own machine too; typing the host name, or a plain saved permission, does not allow it.",
    points: [
      "One connection to each of 18 ports, and one harmless question",
      "A few connections to port 443, to read the TLS settings and the response headers",
      "No login is tried, no stored data is read, nothing is changed",
      "An agent may check a host with a saved permission; for any other host it gets `NEEDS_PERSON` and exit 6",
    ],
    note: "A saved permission holds for the addresses saved with it and, with `--until`, ends on a date. Cops lets only a person at a terminal save one. That stops a program; it does not stop an agent that opens a terminal of its own, so keep that power away from agents you do not trust.",
    question: "Terminal: the question before a red check",
    agent: "Terminal: an agent asks for a red check",
    ports: {
      title: "The 18 ports, and what each one is sent",
      lead: "This is a red check without further flags, on each address of the host, up to eight. When a port gives no clear answer, Cops may ask the same once more over TLS. Port 443 comes on top, at the first address only: one `GET /`, of which only the headers are read, and a few TLS handshakes. Every GET and the Kafka request name the client as `cops`.",
      head: ["Port", "Looks for", "Is sent"],
      rows: [
        ["2375", "Docker API", "`GET /version`"],
        ["2376", "Docker API, over TLS", "`GET /version`"],
        ["2379", "etcd", "`GET /version`"],
        ["3000", "Grafana", "`GET /api/health`"],
        ["3306", "MySQL or MariaDB", "Nothing: the server speaks first"],
        ["5432", "PostgreSQL", "The question whether it speaks TLS"],
        ["5672", "RabbitMQ or another AMQP broker", "The AMQP version Cops speaks"],
        ["6379", "Redis or Valkey", "`PING`"],
        ["8001", "Kong admin API", "`GET /`"],
        ["8080", "Argo CD or Keycloak", "`GET /realms/master`"],
        ["9000", "Portainer, SonarQube or MinIO", "`GET /`"],
        ["9090", "Prometheus", "`GET /api/v1/status/buildinfo`"],
        ["9092", "Kafka", "A metadata request that names no topic"],
        ["9200", "Elasticsearch or OpenSearch", "`GET /`"],
        ["9443", "Portainer, over TLS", "`GET /`"],
        ["10250", "kubelet, over TLS", "`GET /healthz/syncloop`"],
        ["15672", "RabbitMQ management page", "`GET /`"],
        ["27017", "MongoDB", "`hostInfo`, a command about the machine, not the data"],
      ],
    },
  },
  download: {
    title: "Check that a download is ours",
    lead: "Each release has a SHA-256 for every archive, and a build provenance attestation signed by the release workflow when it built the archive from a tag.",
    points: ["The install script refuses an archive whose SHA-256 differs", "The attestation records the tag and the commit", "Built with `-trimpath` and no build ID: the same commit and Go version give the same program"],
  },
  data: {
    title: "The public data Cops fetches",
    lead: "`cops update --data` asks for whole files at fixed addresses, so nobody learns which packages you have. Run it before the first check, and again when you want newer data: a check never fetches by itself, and says so when the data is a week old or more.",
    head: ["Data", "From", "Licence"],
    rows: [
      ["Advisories for Go, npm, Maven, PyPI, Packagist and crates.io, with reported malware", "OSV", "By source, mostly CC-BY 4.0 and CC0"],
      ["Vulnerabilities known to be exploited", "CISA", "CC0"],
      ["Exploit scores", "EPSS, FIRST", "Free to use, with attribution"],
    ],
  },
  limits: {
    title: "What Cops will not do",
    lead: "Cops proves that a hole is there. It does not use it.",
    items: ["Guess passwords", "Move from one machine to the next inside a network", "Plant a web shell, or open a shell on a target", "Read data out of a database", "Run an attack that no person started", "Try to take a service down"],
    report: "Report a flaw in Cops",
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
    title: "Keamanan Cops: kode dan kunci Anda tetap pada Anda",
    description: "Cara Cops menjaga kode Anda, kunci Anda, dan sistem orang lain: apa yang tetap di komputer Anda, apa yang dikirim pemeriksaan merah, dan cara mengecek unduhan.",
  },
  hero: {
    title: "Keamanan Cops: kode Anda tetap di komputer Anda",
    lead: "Alat keamanan membaca kunci Anda dan menyentuh sistem orang lain, jadi alat itu sendiri wajib punya aturan yang ketat. Inilah aturan yang dijaga Cops, dan cara Anda mengeceknya.",
    words: ["~/.cops", "aws-access-key-id", "nilai tidak disimpan"],
  },
  rules: {
    title: "Empat aturan yang dijaga Cops",
    items: [
      ["Nilai rahasia tidak pernah ditampilkan", "Cops tidak pernah mencetak, menyimpan, atau mengirim nilai kunci yang ditemukannya. Sidik jari yang menyebutnya."],
      ["Pemeriksaan yang gagal tetap kegagalan", "Pemindai yang gagal, atau harus melewatkan sebuah file, dilaporkan gagal dan membuat gerbang gagal."],
      ["Tidak ada yang keluar dari komputer Anda", "Pemeriksaan biru tidak melakukan panggilan jaringan. Kode dan temuan Anda tetap di folder Anda dan di `~/.cops`."],
      ["Hanya yang boleh Anda uji", "Langkah yang menyentuh sebuah target perlu izin untuk target itu, dan hanya manusia yang bisa memberikannya."],
    ],
  },
  red: {
    title: "Pemeriksaan merah perlu izin dari manusia",
    lead: "Komputer Anda sendiri tidak perlu izin. Host lain perlu izin, yang diberikan dengan salah satu dari dua cara: seseorang menyimpannya dengan `cops red grant add HOST`, lalu pemeriksaan host itu berjalan tanpa bertanya; atau seseorang mengetik nama host di terminal, untuk satu pemeriksaan. Pemeriksaan aktif (`--mode active`) selalu perlu izin tersimpan yang ditandai `--active`, juga di komputer Anda sendiri; mengetik nama host, atau izin tersimpan biasa, tidak membolehkannya.",
    points: [
      "Satu sambungan ke tiap 18 port, dan satu pertanyaan yang aman",
      "Beberapa sambungan ke port 443, untuk membaca pengaturan TLS dan header jawabannya",
      "Tidak ada login yang dicoba, tidak ada data tersimpan yang dibaca, tidak ada yang diubah",
      "Agen boleh memeriksa host yang izinnya tersimpan; untuk host lain agen mendapat `NEEDS_PERSON` dan exit 6",
    ],
    note: "Izin yang tersimpan berlaku untuk alamat yang disimpan bersamanya dan, dengan `--until`, berakhir pada sebuah tanggal. Cops hanya membolehkan manusia di terminal menyimpannya. Itu menghentikan program; agen yang membuka terminalnya sendiri tidak dihentikan olehnya, jadi jauhkan kemampuan itu dari agen yang tidak Anda percayai.",
    question: "Terminal: pertanyaan sebelum pemeriksaan merah",
    agent: "Terminal: agen meminta pemeriksaan merah",
    ports: {
      title: "Ke-18 port, dan yang dikirim ke masing-masing",
      lead: "Ini pemeriksaan merah tanpa flag tambahan, pada setiap alamat host itu, paling banyak delapan. Bila sebuah port tidak memberi jawaban jelas, Cops bisa menanyakan hal yang sama sekali lagi lewat TLS. Port 443 ditambahkan di luar itu, hanya di alamat pertama: satu `GET /`, yang hanya dibaca header-nya, dan beberapa handshake TLS. Setiap GET dan permintaan Kafka menyebut nama kliennya `cops`.",
      head: ["Port", "Mencari", "Dikirimi"],
      rows: [
        ["2375", "API Docker", "`GET /version`"],
        ["2376", "API Docker, lewat TLS", "`GET /version`"],
        ["2379", "etcd", "`GET /version`"],
        ["3000", "Grafana", "`GET /api/health`"],
        ["3306", "MySQL atau MariaDB", "Tidak ada: server berbicara lebih dulu"],
        ["5432", "PostgreSQL", "Pertanyaan apakah server memakai TLS"],
        ["5672", "RabbitMQ atau broker AMQP lain", "Versi AMQP yang dipakai Cops"],
        ["6379", "Redis atau Valkey", "`PING`"],
        ["8001", "API admin Kong", "`GET /`"],
        ["8080", "Argo CD atau Keycloak", "`GET /realms/master`"],
        ["9000", "Portainer, SonarQube, atau MinIO", "`GET /`"],
        ["9090", "Prometheus", "`GET /api/v1/status/buildinfo`"],
        ["9092", "Kafka", "Permintaan metadata tanpa nama topik"],
        ["9200", "Elasticsearch atau OpenSearch", "`GET /`"],
        ["9443", "Portainer, lewat TLS", "`GET /`"],
        ["10250", "kubelet, lewat TLS", "`GET /healthz/syncloop`"],
        ["15672", "Halaman pengelolaan RabbitMQ", "`GET /`"],
        ["27017", "MongoDB", "`hostInfo`, perintah tentang mesinnya, bukan datanya"],
      ],
    },
  },
  download: {
    title: "Cek bahwa unduhan memang dari kami",
    lead: "Setiap rilis punya SHA-256 untuk setiap arsip, dan atestasi asal build yang ditandatangani workflow rilis saat membangun arsip itu dari sebuah tag.",
    points: ["Skrip pemasang menolak arsip yang SHA-256-nya berbeda", "Atestasi mencatat tag dan commit-nya", "Dibangun dengan `-trimpath` dan tanpa build ID: commit dan versi Go yang sama memberi program yang sama"],
  },
  data: {
    title: "Data publik yang diunduh Cops",
    lead: "`cops update --data` meminta file utuh dari alamat tetap, jadi tidak ada yang tahu paket apa yang Anda pakai. Jalankan sebelum pemeriksaan pertama, dan lagi bila Anda ingin data yang lebih baru: pemeriksaan tidak pernah mengunduh sendiri, dan memberi tahu bila datanya sudah berumur seminggu atau lebih.",
    head: ["Data", "Sumber", "Lisensi"],
    rows: [
      ["Peringatan untuk Go, npm, Maven, PyPI, Packagist, dan crates.io, beserta malware yang dilaporkan", "OSV", "Menurut sumbernya, kebanyakan CC-BY 4.0 dan CC0"],
      ["Kerentanan yang diketahui sedang dieksploitasi", "CISA", "CC0"],
      ["Skor eksploit", "EPSS, FIRST", "Bebas dipakai, dengan atribusi"],
    ],
  },
  limits: {
    title: "Yang tidak akan dilakukan Cops",
    lead: "Cops membuktikan bahwa sebuah celah ada. Cops tidak memakainya.",
    items: ["Menebak kata sandi", "Berpindah dari satu mesin ke mesin berikutnya di dalam jaringan", "Menanam web shell, atau membuka shell di target", "Membaca data dari database", "Menjalankan serangan yang tidak dimulai oleh manusia", "Mencoba menjatuhkan layanan"],
    report: "Laporkan celah di Cops",
    rows: [
      ["Caranya", "Secara privat, dari tab Security di sgnd/cops; tidak pernah lewat isu publik"],
      ["Diterima", "Dalam 3 hari kerja"],
      ["Penilaian pertama", "Dalam 10 hari kerja"],
      ["Perbaikan dan notifikasi", "Disepakati bersama Anda, menurut tingkat keparahan"],
    ],
  },
}

export const SECURITY: Record<"en" | "id", SecurityCopy> = { en, id }

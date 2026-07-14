import { db, collection, getDocs, doc, setDoc } from "./firebase";
import { MenuItem, Category, Material, RhetoricFigure, Quiz, AppSettings } from "./types";

export async function seedDatabaseIfNeeded(onProgress?: (msg: string) => void) {
  try {
    // Check if seeding is already done by checking 'app_settings'
    const settingsDocRef = doc(db, "app_settings", "general");
    const testDocs = await getDocs(collection(db, "menus"));
    
    if (testDocs.size > 0) {
      if (onProgress) onProgress("Database sudah terisi data.");
      return;
    }

    if (onProgress) onProgress("Memulai inisialisasi data pembelajaran ke Cloud Firestore...");

    // 1. Seed App Settings
    const defaultSettings: AppSettings = {
      title: "MAHIR RETORIKA",
      subtitle: "Media Pembelajaran Retorika, Public Speaking, Logika, Dialektika, Komunikasi Akademik, dan Filsafat Komunikasi",
      school: "SMP IT UBK (Umar bin Al Khattab Cirebon)",
      author: "Jundi Abdul Syahid, S.Pd.",
      themeColor: "indigo",
      welcomeMessage: "Selamat datang di Mahir Retorika! Media pembelajaran berbicara, berpikir kritis, dan berkomunikasi efektif untuk mencetak generasi pemimpin masa depan."
    };
    await setDoc(settingsDocRef, defaultSettings);
    if (onProgress) onProgress("Pengaturan aplikasi berhasil dipasang.");

    // 2. Seed Menus
    const defaultMenus: MenuItem[] = [
      {
        id: "materi",
        name: "Materi Belajar",
        icon: "BookOpen",
        order: 1,
        active: true,
        description: "Pelajari teori retorika, public speaking, logika, dan filsafat komunikasi secara bertahap."
      },
      {
        id: "latihan",
        name: "Latihan & Simulasi",
        icon: "Mic",
        order: 2,
        active: true,
        description: "Praktikkan kemampuan bicaramu, analisis kasus nyata, dan dapatkan umpan balik cerdas AI."
      },
      {
        id: "tokoh",
        name: "Tokoh Retorika",
        icon: "Users",
        order: 3,
        active: true,
        description: "Inspirasi dari orator dan pemikir retorika ulung sepanjang sejarah peradaban manusia."
      },
      {
        id: "kuis",
        name: "Kuis & Evaluasi",
        icon: "HelpCircle",
        order: 4,
        active: true,
        description: "Uji pemahaman teoritis dan ketajaman logikamu melalui evaluasi interaktif."
      }
    ];
    for (const menu of defaultMenus) {
      await setDoc(doc(db, "menus", menu.id), menu);
    }
    if (onProgress) onProgress("Menu navigasi berhasil dipasang.");

    // 3. Seed Categories
    const defaultCategories: Category[] = [
      {
        id: "kelas-7",
        name: "Retorika Dasar (Kelas VII)",
        order: 1,
        active: true
      },
      {
        id: "kelas-8",
        name: "Public Speaking & Dialektika (Kelas VIII)",
        order: 2,
        active: true
      },
      {
        id: "kelas-9",
        name: "Logika & Filsafat Komunikasi (Kelas IX)",
        order: 3,
        active: true
      }
    ];
    for (const cat of defaultCategories) {
      await setDoc(doc(db, "categories", cat.id), cat);
    }
    if (onProgress) onProgress("Kategori pembelajaran kelas VII, VIII, dan IX dipasang.");

    // 4. Seed Materials
    const defaultMaterials: Material[] = [
      {
        id: "materi-1",
        title: "Pengenalan Retorika: Seni Berbicara, Seni Memikat",
        categoryId: "kelas-7",
        level: "VII",
        order: 1,
        active: true,
        content: `### Apa itu Retorika?

Retorika berasal dari bahasa Yunani *'rhetorike'*, yang berarti **seni berbicara atau seni persuasi**. Sederhananya, retorika bukan sekadar asal bicara, melainkan bagaimana kita menyampaikan ide agar didengar, dipahami, dan disetujui oleh orang lain.

Bapak retorika dunia, **Aristoteles**, mendefinisikan retorika sebagai *kemampuan untuk melihat alat persuasi yang tersedia dalam setiap situasi*.

---

### Tiga Pilar Utama Persuasi (Ethos, Pathos, Logos)

Aristoteles merumuskan bahwa untuk memikat pendengar, seorang pembicara harus menguasai tiga unsur utama ini:

1. **Ethos (Kredibilitas/Karakter)**
   * **Arti:** Seberapa terpercaya diri Anda di mata pendengar.
   * **Penerapan:** Berbicaralah dengan jujur, tunjukkan sikap sopan, berpakaian rapi, dan kuasai materi sebelum tampil. Siswa SMP IT UBK harus meneladani sifat *Siddiq* (jujur) dan *Amanah* (terpercaya) sebagai pondasi Ethos.
2. **Pathos (Hubungan Emosi)**
   * **Arti:** Bagaimana Anda menyentuh perasaan atau hati pendengar (senang, sedih, bersemangat, atau empati).
   * **Penerapan:** Ceritakan kisah nyata yang menyentuh, gunakan bahasa tubuh yang hangat, serta sesuaikan intonasi suara Anda dengan emosi yang ingin dibangun.
3. **Logos (Logika/Argumen Kebenaran)**
   * **Arti:** Penjelasan atau bukti yang masuk akal, sistematis, dan rasional.
   * **Penerapan:** Sertakan fakta, contoh nyata, atau data pendukung dalam bicaramu agar tidak terdengar seperti omong kosong belaka.

---

### Mengapa Siswa SMP IT UBK Perlu Belajar Retorika?

Sebagai siswa sekolah Islam terpadu, Anda dipersiapkan menjadi pemimpin masa depan (*Khalifah fil Ardh*). Belajar retorika membantu Anda:
* Menyampaikan dakwah dan kebaikan dengan cara yang indah (*Hikmah*).
* Lebih percaya diri saat presentasi di kelas atau memimpin rapat organisasi.
* Menghindari kesalahpahaman saat mengobrol dengan orang tua, guru, dan teman.`,
        practicalExercise: "Perkenalkan diri Anda di depan kelas atau rekam suara Anda selama 1 menit. Sebutkan nama, kelas, hobi, serta jelaskan 1 cita-cita mulia Anda beserta alasan mengapa Anda ingin mencapainya.",
        caseStudy: "Bayangkan Anda ingin membujuk teman dekat Anda agar berhenti bermain game hingga larut malam karena mengganggu konsentrasi belajar mereka di sekolah. Bagaimana Anda merangkai kata-kata ajakan yang menyentuh perasaan mereka (Pathos) sekaligus logis (Logos) tanpa menyinggung perasaannya?"
      },
      {
        id: "materi-2",
        title: "Mengatasi Rasa Takut Berbicara (Gugup / Demam Panggung)",
        categoryId: "kelas-7",
        level: "VII",
        order: 2,
        active: true,
        content: `### Mengapa Kita Merasa Takut?

Tahukah Anda? Rasa takut berbicara di depan umum (*Glossophobia*) adalah salah satu ketakutan terbesar manusia, bahkan terkadang melebihi rasa takut pada kegelapan!

Secara biologis, tubuh kita menganggap panggung atau perhatian banyak orang sebagai 'ancaman'. Tubuh merespons dengan memompa hormon adrenalin secara berlebih, menyebabkan jantung berdegup kencang, tangan gemetar, berkeringat, bahkan pikiran tiba-tiba kosong (*blank*). Ini adalah reaksi yang **sangat normal**.

---

### Teknik Praktis Meredakan Demam Panggung

Jangan melawan rasa gugup Anda, melainkan **kelolalah** menjadi energi positif menggunakan teknik-teknik berikut:

#### 1. Teknik Pernapasan Perut (Box Breathing)
Sebelum melangkah ke depan kelas, lakukan pernapasan teratur ini:
* **Tarik napas** melalui hidung secara perlahan selama **4 detik** (rasakan perut Anda mengembang).
* **Tahan napas** selama **4 detik**.
* **Hembuskan napas** perlahan melalui mulut selama **4 detik**.
* Ulangi siklus ini sebanyak **3 hingga 5 kali** untuk merilekskan sistem saraf Anda.

#### 2. Visualisasi Positif
Pejamkan mata sejenak, bayangkan diri Anda berjalan dengan tegak, menyampaikan pidato dengan lancar, dan mendapatkan senyum serta tepuk tangan hangat dari guru dan teman-teman. Pikiran bawah sadar akan merekam ini sebagai sinyal aman.

#### 3. Persiapan Matang & Latihan Cermin
Penyebab utama gugup adalah ketidaksiapan. Tulislah poin-poin penting materi presentasi Anda, lalu latihlah di depan cermin minimal 3 kali. Jangan menghafal kata-per-kata secara kaku, melainkan pahami alur idenya.`,
        practicalExercise: "Lakukan latihan pernapasan Box Breathing (4-4-4) sebanyak 3 kali. Setelah itu, rekam suara Anda membaca satu paragraf teks proklamasi atau puisi kesukaan Anda dengan intonasi yang tegas dan artikulasi huruf vokal yang sangat jelas.",
        caseStudy: "Saat nama Anda dipanggil guru untuk mempresentasikan hasil diskusi kelompok, tiba-tiba kaki Anda terasa lemas dan jantung berdegup sangat kencang hingga tenggorokan terasa kering. Strategi instan apa yang akan Anda lakukan dalam waktu 30 detik sebelum mulai berbicara?"
      },
      {
        id: "materi-3",
        title: "Struktur Pidato yang Efektif (Metode A-I-D-A)",
        categoryId: "kelas-8",
        level: "VIII",
        order: 1,
        active: true,
        content: `### Pentingnya Struktur dalam Berbicara

Berbicara tanpa struktur bagaikan berjalan di hutan tanpa kompas. Pendengar Anda akan kebingungan arah pembicaraan Anda. Oleh karena itu, kita membutuhkan kerangka yang kokoh. Salah satu kerangka terpopuler dalam komunikasi persuasif adalah formula **A-I-D-A**.

---

### Membedah Formula AIDA

#### 1. Attention (Rebut Perhatian di 15 Detik Pertama)
Jangan langsung memulai dengan kalimat membosankan seperti: *"Halo, nama saya Budi, hari ini saya mau bahas kebersihan."* Pembuka seperti itu langsung membuat pendengar mengantuk!
* **Gunakan Hook menarik:** Ajukan pertanyaan retoris, sebutkan fakta mengejutkan, atau ceritakan sebuah kisah singkat yang dramatis.
* *Contoh:* *"Tahukah teman-teman, setiap hari sekolah kita menghasilkan lebih dari 50 kilogram sampah plastik yang tidak bisa hancur hingga ratusan tahun?"*

#### 2. Interest (Bangun Ketertarikan)
Tunjukkan mengapa topik ini penting bagi pendengar. Hubungkan topik dengan kehidupan sehari-hari mereka.
* *Contoh:* *"Plastik-plastik ini akhirnya menumpuk di saluran air belakang kelas kita, menjadi sarang nyamuk, dan mengancam kesehatan kita semua saat belajar."*

#### 3. Desire (Ciptakan Keinginan/Solusi)
Tawarkan solusi nyata atau gambarkan masa depan yang lebih baik jika solusi tersebut dijalankan. Sentuh nilai-nilai kebaikan.
* *Contoh:* *"Bayangkan jika kita memulai gerakan membawa botol minum sendiri (tumbler). Lingkungan sekolah kita akan bersih, asri, udara segar, dan kita terhindar dari penyakit."*

#### 4. Action (Ajakan Bertindak Nyata)
Akhiri presentasi Anda dengan panggilan aksi (*Call to Action*) yang jelas, mudah, dan langsung bisa dipraktikkan.
* *Contoh:* *"Mulai hari ini, mari kita berkomitmen: satu siswa, satu botol minum isi ulang. Bersama, kita jaga SMP IT UBK bersih bebas plastik!"*`,
        practicalExercise: "Buatlah teks pembuka pidato (Hook) sepanjang 2-3 kalimat menggunakan teknik 'Pertanyaan Retoris' atau 'Fakta Mengejutkan' dengan tema: 'Bahaya Kecanduan Gadget pada Remaja'. Rekam atau sampaikan secara lisan.",
        caseStudy: "Anda ditunjuk sebagai juru bicara kelas untuk meyakinkan kepala sekolah agar mengizinkan kegiatan studi lapangan (outing class) ke museum sejarah. Rancang argumen Anda dengan menerapkan struktur AIDA agar kepala sekolah tertarik dan menyetujui usulan kelas Anda."
      },
      {
        id: "materi-4",
        title: "Dialektika: Seni Diskusi, Debat, dan Sintesis",
        categoryId: "kelas-8",
        level: "VIII",
        order: 2,
        active: true,
        content: `### Apa itu Dialektika?

Dialektika adalah metode dialog atau diskusi untuk mencari kebenaran dengan cara menguji argumen-argumen yang saling bertentangan. Dialektika mengajarkan kita bahwa perbedaan pendapat bukanlah permusuhan, melainkan jalan menuju pemikiran yang lebih matang.

Filsuf Jerman **Georg Wilhelm Friedrich Hegel** merumuskan perkembangan dialektika melalui tiga tahap berkesinambungan:

$$\\text{Tesis (Argumen awal)} \\rightarrow \\text{Antitesis (Argumen sanggahan)} \\rightarrow \\text{Sintesis (Solusi baru yang lebih baik)}$$

---

### Tiga Tahap Dialektika Hegel

1. **Tesis (Pernyataan/Keadaan Awal)**
   Pernyataan atau ide yang diajukan oleh seseorang.
   * *Contoh:* *"Siswa harus diwajibkan membaca buku di perpustakaan selama 30 menit setiap hari agar pintar."*
2. **Antitesis (Sanggahan/Sudut Pandang Berbeda)**
   Pernyataan atau kritik yang menentang tesis tersebut karena memiliki kelemahan tertentu.
   * *Contoh:* *"Mewajibkan siswa membaca di perpustakaan justru membuat mereka bosan dan tertekan, sehingga esensi membaca sebagai kesenangan menjadi hilang."*
3. **Sintesis (Jalan Tengah / Solusi Sempurna)**
   Hasil penggabungan kelebihan dari tesis dan antitesis, serta membuang kekurangan keduanya untuk menciptakan solusi baru yang disepakati bersama.
   * *Contoh:* *"Membaca tidak perlu dipaksa di perpustakaan, melainkan kita membuat pojok baca yang santai dan menarik di setiap kelas dengan kebebasan memilih jenis buku, sehingga minat baca tumbuh secara alami."*

---

### Adab Diskusi Islami di SMP IT UBK

Seni berbicara dalam diskusi tidak hanya soal menang debat, tetapi juga tentang menjaga ukhuwah (persaudaraan). Ingat firman Allah SWT:
> *"Serulah (manusia) kepada jalan Tuhanmu dengan hikmah dan pengajaran yang baik, dan berdebatlah dengan mereka dengan cara yang baik..."* (QS. An-Nahl: 125)`,
        practicalExercise: "Tuliskan pendapat jalan tengah (Sintesis) Anda terhadap pertentangan berikut:\n- Tesis: 'Penggunaan handphone di sekolah harus dilarang total agar siswa fokus belajar.'\n- Antitesis: 'Handphone harus dibebaskan di sekolah agar siswa bisa mencari informasi belajar di internet.'",
        caseStudy: "Dalam kerja kelompok IPS, terjadi perbedaan pendapat yang sangat tajam antara ketua kelompok yang ingin membuat kliping cetak dan satu anggota kelompok yang ingin membuat presentasi digital. Diskusi buntu dan mulai memanas. Bagaimana Anda hadir sebagai penengah menggunakan konsep Dialektika?"
      },
      {
        id: "materi-5",
        title: "Kesesatan Berpikir (Logical Fallacies) dalam Komunikasi",
        categoryId: "kelas-9",
        level: "IX",
        order: 1,
        active: true,
        content: `### Berpikir Kritis Sebelum Berbicara

Komunikasi akademik yang baik membutuhkan pondasi logika yang sehat. Seringkali, kita mendengar orang berbicara dengan nada meyakinkan, namun sebenarnya argumen mereka cacat logika. Cacat atau kesalahan penalaran ini disebut **Kesesatan Berpikir** (*Logical Fallacy*).

Sebagai siswa kelas IX, Anda harus mampu mendeteksi kesesatan berpikir agar tidak mudah tertipu hoaks dan dapat menyusun argumen yang kokoh.

---

### Jenis Kesesatan Berpikir Populer

Berikut adalah beberapa logical fallacy yang sering kita jumpai sehari-hari:

#### 1. Argumentum Ad Hominem (Menyerang Pribadi)
* **Kesalahan:** Menyerang karakter, latar belakang, fisik, atau usia lawan bicara, alih-alih menjawab argumen logis yang diajukannya.
* *Contoh salah:* *"Kamu kan masih kelas VII, tahu apa tentang kepemimpinan? Jangan sok menasihati pengurus OSIS kelas IX!"*
* *Analisis:* Usia seseorang tidak menentukan benar atau salahnya argumen keselamatan atau kebaikan yang ia sampaikan.

#### 2. Strawman Fallacy (Argumen Manusia Jerami)
* **Kesalahan:** Memelintir atau menyederhanakan argumen lawan bicara menjadi sesuatu yang ekstrem atau konyol, lalu menyerang argumen buatan yang sudah dipelintir itu.
* *Contoh salah:*
  * *Siswa A:* *"Menurut saya, sekolah perlu membatasi penjualan minuman manis bersoda di kantin."*
  * *Siswa B:* *"Wah, berarti kamu ingin kantin sekolah kita bangkrut dan semua pedagang kelaparan ya?!"*
* *Analisis:* Siswa A hanya ingin membatasi minuman manis demi kesehatan, bukan menutup kantin atau menyengsarakan pedagang. Siswa B menciptakan 'manusia jerami' untuk diserang.

#### 3. Circular Reasoning (Penalaran Melingkar)
* **Kesalahan:** Membuktikan kesimpulan dengan menggunakan kesimpulan itu sendiri sebagai premis. Berputar-putar tanpa bukti baru.
* *Contoh salah:* *"Aturan sekolah ini sangat bagus karena dibuat oleh sekolah kita, dan sekolah kita selalu membuat aturan yang bagus."*
* *Analisis:* Kalimat tersebut tidak memberikan alasan logis mengapa aturan itu bagus, hanya mengulang klaim awal.`,
        practicalExercise: "Identifikasi kesesatan berpikir (Ad Hominem, Strawman, atau Circular) yang terdapat pada pernyataan berikut:\n'Kita tidak perlu mendengar usulan dia tentang kebersihan masjid sekolah, toh dia sendiri jarang shalat sunnah rawatib!' Jelaskan alasan Anda.",
        caseStudy: "Saat rapat evaluasi kelas, seorang pengurus kelas menuduh bendahara menggelapkan uang kas karena laporan bulanan terlambat diserahkan. Bendahara langsung menangis dan suasana rapat menjadi kacau penuh emosi saling serang pribadi. Bagaimana Anda meluruskan jalannya rapat agar kembali fokus pada verifikasi data keuangan secara logis?"
      },
      {
        id: "materi-6",
        title: "Filsafat Komunikasi: Tiga Saringan Socrates",
        categoryId: "kelas-9",
        level: "IX",
        order: 2,
        active: true,
        content: `### Tanggung Jawab Moral Seorang Pembicara

Filsafat komunikasi mempelajari hakikat kebenaran dan etika dalam pertukaran pesan antarmanusia. Di era digital saat ini, jari kita sangat mudah membagikan (*share*) informasi tanpa berpikir panjang. 

Filsuf Yunani terkenal, **Socrates**, mengajarkan sebuah metode luar biasa bernama **Tiga Saringan Socrates** (*The Triple Filter Test*). Saringan ini sangat berguna untuk menyaring informasi sebelum kita mengucapkannya atau menyebarkannya.

---

### Memahami Tiga Saringan Socrates

Ketika seseorang datang kepada Socrates untuk menceritakan desas-desus tentang temannya, Socrates meminta orang tersebut menyaring ceritanya melalui tiga pertanyaan ini:

#### 1. Saringan Pertama: KEBENARAN (Truth)
* **Pertanyaan:** *"Apakah kamu yakin seyakin-yakinnya bahwa apa yang akan kamu katakan itu adalah suatu kebenaran yang nyata?"*
* **Refleksi:** Apakah berita ini didukung oleh bukti sahih? Atau kah ini baru sekadar kabar burung (*katanya*) yang belum diverifikasi? Jika tidak yakin benar, berhentilah berbicara.

#### 2. Saringan Kedua: KEBAIKAN (Goodness)
* **Pertanyaan:** *"Apakah apa yang akan kamu sampaikan tentang temanmu itu adalah sesuatu hal yang baik?"*
* **Refleksi:** Meskipun informasi itu benar, jika itu menceritakan aib atau keburukan orang lain yang tidak memiliki maslahat darinya, maka itu adalah ghibah yang dilarang. Berbicaralah hal yang baik atau diam.

#### 3. Saringan Ketiga: KEGUNAAN (Usefulness)
* **Pertanyaan:** *"Apakah informasi yang ingin kamu sampaikan itu memiliki kegunaan atau manfaat bagi diriku yang mendengarnya?"*
* **Refleksi:** Banyak hal di dunia ini benar dan mungkin bukan hal buruk, tetapi tidak ada gunanya dibicarakan hanya membuang-buang waktu yang berharga.

---

### Kesimpulan Socrates

> *"Jika apa yang ingin Anda ceritakan kepada saya belum tentu **Benar**, bukan hal **Baik**, dan tidak memiliki **Kegunaan**, mengapa Anda harus menyampaikannya kepada saya?"*

Mari terapkan prinsip ini di sekolah, di rumah, maupun di media sosial kita untuk menciptakan lingkungan komunikasi yang menyejukkan dan bernilai akademik.`,
        practicalExercise: "Pilihlah satu isu hangat atau berita yang baru-baru ini Anda dengar di media sosial atau lingkungan sekitar. Tuliskan analisis kritis singkat menggunakan Tiga Saringan Socrates (Kebenaran, Kebaikan, Kegunaan) sebelum Anda memutuskan membagikannya.",
        caseStudy: "Seorang teman membisikkan kepadamu kabar bahwa salah satu guru di sekolah akan dipindahtugaskan karena melakukan kesalahan fatal. Kabar tersebut belum dikonfirmasi oleh pihak sekolah, namun temanmu mendesakmu agar segera memberi tahu teman-teman sekelas lainnya. Tunjukkan tindakan bicaramu berdasarkan Tiga Saringan Socrates!"
      }
    ];
    for (const mat of defaultMaterials) {
      await setDoc(doc(db, "learning_materials", mat.id), mat);
    }
    if (onProgress) onProgress("Materi pembelajaran interaktif berhasil dipasang.");

    // 5. Seed Rhetoric Figures
    const defaultFigures: RhetoricFigure[] = [
      {
        id: "aristoteles",
        name: "Aristoteles",
        era: "Yunani Kuno (384 SM – 322 SM)",
        biography: "Aristoteles adalah seorang filsuf Yunani murid dari Plato dan guru dari Alexander Agung. Ia menulis karya monumental berjudul 'Rhetoric' yang meletakkan dasar ilmiah bagi studi persuasi dan komunikasi publik hingga hari ini.",
        keyTeachings: "* Merumuskan konsep **Ethos** (kredibilitas), **Pathos** (emosi), dan **Logos** (logika) sebagai tiga pilar persuasi utama.\n* Mengklasifikasikan pidato menjadi tiga jenis: Forensik (pengadilan), Deliberatif (politik), dan Epideiktik (pujian/seremonial).\n* Menekankan bahwa retorika sejati harus dipandu oleh kebenaran objekif, bukan manipulasi emosi kosong.",
        famousQuote: "Kualitas pembicaraan ditentukan oleh karakter pembicara (Ethos). Tanpa integritas pribadi, argumen terhebat sekalipun akan kehilangan kekuatannya.",
        imageUrl: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&q=80",
        active: true,
        order: 1
      },
      {
        id: "soekarno",
        name: "Ir. Soekarno",
        era: "Era Kemerdekaan Indonesia (1901 – 1970)",
        biography: "Ir. Soekarno adalah Presiden pertama Republik Indonesia, proklamator, dan orator terhebat yang dimiliki bangsa Indonesia. Gaya bicaranya yang menggelegar mampu menyatukan jutaan rakyat dari berbagai suku bangsa dan membakar semangat perjuangan kemerdekaan.",
        keyTeachings: "* Menggunakan intonasi suara yang berirama dinamis, artikulasi yang mantap, dan tatapan mata yang tajam merata ke seluruh hadirin.\n* Piawai menggunakan kiasan/metafora yang dekat dengan jiwa rakyat Indonesia (misalnya 'Jasmerah' - Jangan sekali-kali melupakan sejarah).\n* Berbicara dengan penjiwaan mendalam yang tulus, didorong oleh rasa cinta tanah air yang berkobar.",
        famousQuote: "Berikan aku 1.000 orang tua, niscaya akan kucabut Semeru dari akarnya. Berikan aku 10 pemuda, niscaya akan kuguncangkan dunia!",
        imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80",
        active: true,
        order: 2
      },
      {
        id: "cicero",
        name: "Marcus Tullius Cicero",
        era: "Romawi Kuno (106 SM – 43 SM)",
        biography: "Cicero adalah orator, negarawan, dan ahli hukum Kekaisaran Romawi terbesar. Karya-karyanya tentang seni berpidato dan filsafat retorika (seperti 'De Oratore') memengaruhi sistem pendidikan Barat selama berabad-abad.",
        keyTeachings: "* Merumuskan **Lima Kanon Retorika**:\n  1. *Inventio* (Penemuan ide/materi)\n  2. *Dispositio* (Penyusunan kerangka pidato)\n  3. *Elocutio* (Gaya bahasa dan diksi yang indah)\n  4. *Memoria* (Mengingat poin-poin materi)\n  5. *Pronuntiatio* (Penyampaian vokal dan bahasa tubuh)\n* Menuntut agar seorang orator memiliki pengetahuan umum yang sangat luas (filsafat, sejarah, hukum) agar isi bicaranya berbobot.",
        famousQuote: "Berbicara adalah cermin dari jiwa. Sebagaimana seorang manusia berbicara, begitulah kelakuannya.",
        imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
        active: true,
        order: 3
      }
    ];
    for (const fig of defaultFigures) {
      await setDoc(doc(db, "rhetoric_figures", fig.id), fig);
    }
    if (onProgress) onProgress("Profil tokoh-tokoh retorika legendaris berhasil dipasang.");

    // 6. Seed Quizzes
    const defaultQuizzes: Quiz[] = [
      {
        id: "kuis-1",
        title: "Kuis Retorika Dasar (Kelas VII)",
        description: "Uji pemahaman Anda tentang konsep dasar retorika, pilar persuasi, dan cara mengelola rasa gugup.",
        active: true,
        order: 1,
        questions: [
          {
            questionText: "Istilah retorika berasal dari bahasa Yunani 'rhetorike', yang berarti...",
            options: [
              "Seni mendengarkan orang lain secara pasif",
              "Seni menulis naskah drama teater",
              "Seni berbicara atau seni persuasi",
              "Seni berdebat untuk memojokkan lawan"
            ],
            correctIndex: 2,
            explanation: "Retorika secara harfiah diartikan sebagai seni berbicara atau seni memengaruhi/membujuk orang lain secara efektif."
          },
          {
            questionText: "Pilar persuasi yang berkaitan dengan tingkat kepercayaan, kejujuran, dan wibawa pembicara di mata pendengar disebut...",
            options: [
              "Logos",
              "Ethos",
              "Pathos",
              "Kilas"
            ],
            correctIndex: 1,
            explanation: "Ethos adalah pilar persuasi yang bersumber pada integritas, karakter mulia, dan keandalan (kredibilitas) dari diri pembicara."
          },
          {
            questionText: "Manakah teknik pernapasan yang dianjurkan untuk meredakan gugup sesaat sebelum naik panggung?",
            options: [
              "Mengambil napas cepat-cepat lewat mulut",
              "Menahan napas selama 1 menit penuh",
              "Box Breathing (tarik 4s, tahan 4s, hembuskan 4s)",
              "Berteriak sekencang-kencangnya di depan umum"
            ],
            correctIndex: 2,
            explanation: "Teknik Box Breathing (pernapasan perut teratur) secara klinis terbukti mampu menenangkan denyut jantung yang cepat akibat gugup."
          }
        ]
      },
      {
        id: "kuis-2",
        title: "Kuis Public Speaking & Logika (Kelas VIII & IX)",
        description: "Evaluasi kemampuan menyusun struktur pidato (AIDA) serta kepekaan mendeteksi kesesatan berpikir.",
        active: true,
        order: 2,
        questions: [
          {
            questionText: "Dalam formula pidato AIDA, bagian pertama yang bertugas merebut perhatian penonton di 15 detik pertama disebut...",
            options: [
              "Action",
              "Desire",
              "Attention",
              "Interest"
            ],
            correctIndex: 2,
            explanation: "Attention (Perhatian) bertujuan membuat pendengar terpikat sejak detik pertama menggunakan pembuka yang mengejutkan atau dramatis."
          },
          {
            questionText: "Seseorang berkata: 'Kenapa kita harus dengar usulannya tentang tata tertib OSIS? Dia saja sering terlambat masuk kelas!' Kalimat ini mengandung kesesatan berpikir...",
            options: [
              "Circular Reasoning",
              "Argumentum Ad Hominem",
              "Strawman Fallacy",
              "Slippery Slope"
            ],
            correctIndex: 1,
            explanation: "Argumentum Ad Hominem terjadi ketika seseorang menyerang kepribadian/perilaku lawan bicara demi menggugurkan argumennya, padahal usulannya bisa jadi benar."
          },
          {
            questionText: "Saringan ketiga dalam Tiga Saringan Socrates untuk menyaring informasi yang hendak disampaikan adalah...",
            options: [
              "Apakah berita itu menyenangkan?",
              "Apakah berita itu memiliki kegunaan/manfaat?",
              "Apakah berita itu tentang aib teman dekat?",
              "Apakah berita itu panjang?"
            ],
            correctIndex: 1,
            explanation: "Tiga Saringan Socrates terdiri dari Kebenaran (Truth), Kebaikan (Goodness), dan Kegunaan (Usefulness)."
          }
        ]
      }
    ];
    for (const qz of defaultQuizzes) {
      await setDoc(doc(db, "quizzes", qz.id), qz);
    }
    if (onProgress) onProgress("Kuis evaluasi interaktif berhasil dipasang.");
    if (onProgress) onProgress("Seluruh data pembelajaran berhasil dipasang di Cloud Firestore! Selamat belajar.");

  } catch (err: any) {
    console.error("Error seeding database:", err);
    if (onProgress) onProgress(`Gagal memasang data: ${err.message}`);
  }
}

from flask import Flask, render_template, request, jsonify
import random
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, "templates"),
    static_folder=os.path.join(BASE_DIR, "static")
)

# =========================================================
# BANK SOAL PPKn KELAS XI (24 SOAL = 8 SOAL PER LEVEL)
# =========================================================
BANK_SOAL = [
    # --- LEVEL 1: Penerapan Sila (Sekolah, Masyarakat, Negara) & Hubungan Antar Sila ---
    {
        "level": 1, "topic": "Penerapan Sila (Sekolah)",
        "q": "Contoh penerapan Sila ke-4 Pancasila di lingkungan sekolah adalah...",
        "options": ["A. Mengerjakan ulangan sendiri", "B. Pemilihan Ketua OSIS secara musyawarah & demokratis", "C. Datang tepat waktu ke sekolah", "D. Memakai seragam sesuai jadwal"],
        "answer": 1,
        "explanation": "Pemilihan Ketua OSIS melalui musyawarah dan pemungutan suara yang adil mencerminkan Sila ke-4 di lingkungan sekolah."
    },
    {
        "level": 1, "topic": "Penerapan Sila (Sekolah)",
        "q": "Menghormati teman yang sedang menjalankan ibadah sesuai agamanya di sekolah merupakan penerapan...",
        "options": ["A. Sila ke-1", "B. Sila ke-2", "C. Sila ke-3", "D. Sila ke-5"],
        "answer": 0,
        "explanation": "Sila ke-1 (Ketuhanan Yang Maha Esa) mengajarkan sikap saling menghormati kebebasan beribadah antarumat beragama."
    },
    {
        "level": 1, "topic": "Penerapan Sila (Masyarakat)",
        "q": "Ikut serta dalam kegiatan kerja bakti membersihkan selokan lingkungan tanpa membeda-bedakan suku merupakan wujud...",
        "options": ["A. Sila ke-1", "B. Sila ke-3", "C. Sila ke-4", "D. Sila ke-5"],
        "answer": 1,
        "explanation": "Gotong royong dan kerja bakti mempererat kebersamaan serta persatuan warga sesuai Sila ke-3 (Persatuan Indonesia)."
    },
    {
        "level": 1, "topic": "Penerapan Sila (Masyarakat)",
        "q": "Menggalang donasi untuk korban bencana alam di daerah lain mencerminkan pengamalan Sila ke-2 karena...",
        "options": ["A. Mengutamakan kepentingan pribadi", "B. Menjunjung tinggi nilai kemanusiaan dan empati", "C. Mengharapkan pujian masyarakat", "D. Menjalankan perintah tertulis"],
        "answer": 1,
        "explanation": "Sila ke-2 (Kemanusiaan yang Adil dan Beradab) menekankan kepedulian, empati, dan saling menolong sesama manusia."
    },
    {
        "level": 1, "topic": "Penerapan Sila (Negara)",
        "q": "Pemerataan pembangunan infrastruktur hingga wilayah 3T (Terdepan, Terluar, Tertinggal) merupakan penerapan...",
        "options": ["A. Sila ke-1", "B. Sila ke-2", "C. Sila ke-4", "D. Sila ke-5"],
        "answer": 3,
        "explanation": "Sila ke-5 (Keadilan Sosial bagi Seluruh Rakyat Indonesia) diwujudkan negara melalui pemerataan kesejahteraan dan pembangunan."
    },
    {
        "level": 1, "topic": "Hubungan Antar Sila",
        "q": "Sila-sila Pancasila merupakan satu kesatuan yang utuh dan tidak dapat dipisahkan, yang disebut bersifat...",
        "options": ["A. Sementara dan terpisah", "B. Hierarkis dan piramidal", "C. Bebas dan individual", "D. Acak dan parsial"],
        "answer": 1,
        "explanation": "Pancasila bersifat hierarkis-piramidal, artinya urutan kelima sila saling menjiwai dan dijiwai secara berjenjang."
    },
    {
        "level": 1, "topic": "Hubungan Antar Sila",
        "q": "Dalam hubungan antar sila Pancasila, Sila Pertama (Ketuhanan Yang Maha Esa) berkedudukan...",
        "options": ["A. Berdiri sendiri tanpa kaitan", "B. Meliputi dan menjiwai sila ke-2, 3, 4, dan 5", "C. Hanya menjiwai sila ke-2 saja", "D. Dijiwai oleh sila ke-5"],
        "answer": 1,
        "explanation": "Sila ke-1 menjadi landasan moral tertinggi yang meliputi dan menjiwai keempat sila di bawahnya."
    },
    {
        "level": 1, "topic": "Hubungan Antar Sila",
        "q": "Sila ke-5 (Keadilan Sosial) dalam susunan hierarkis Pancasila memiliki hubungan...",
        "options": ["A. Menjiwai sila ke-1 hingga ke-4", "B. Diliputi dan dijiwai oleh sila ke-1, 2, 3, dan 4", "C. Tidak berhubungan dengan sila ke-3", "D. Menggantikan peran sila ke-4"],
        "answer": 1,
        "explanation": "Keadilan sosial (Sila ke-5) merupakan tujuan akhir yang diliputi dan dijiwai oleh nilai ketuhanan, kemanusiaan, persatuan, dan kerakyatan."
    },

    # --- LEVEL 2: Nilai (Dasar, Instrumental, Praksis) & Pengertian/Ciri Ideologi ---
    {
        "level": 2, "topic": "Nilai Dasar",
        "q": "Nilai Pancasila yang bersifat tetap, universal, dan terkandung dalam hakikat kelima sila disebut...",
        "options": ["A. Nilai Praksis", "B. Nilai Instrumental", "C. Nilai Dasar", "D. Nilai Sementara"],
        "answer": 2,
        "explanation": "Nilai dasar adalah esensi kelima sila Pancasila (Ketuhanan, Kemanusiaan, Persatuan, Kerakyatan, Keadilan) yang tidak berubah."
    },
    {
        "level": 2, "topic": "Nilai Instrumental",
        "q": "Penjabaran nilai dasar Pancasila ke dalam bentuk UUD 1945, Undang-Undang, dan peraturan pemerintah disebut...",
        "options": ["A. Nilai Dasar", "B. Nilai Instrumental", "C. Nilai Praksis", "D. Nilai Adat"],
        "answer": 1,
        "explanation": "Nilai instrumental adalah arahan, kebijakan, atau norma hukum tertulis yang menjabarkan nilai dasar agar dapat dilaksanakan."
    },
    {
        "level": 2, "topic": "Nilai Praksis",
        "q": "Realisasi nyata dari nilai dasar dan nilai instrumental dalam perilaku kehidupan sehari-hari disebut...",
        "options": ["A. Nilai Praksis", "B. Nilai Teoritis", "C. Nilai Dasar", "D. Nilai Statis"],
        "answer": 0,
        "explanation": "Nilai praksis adalah wujud pelaksanaan konkret Pancasila dalam sikap dan tindakan sehari-hari warga negara."
    },
    {
        "level": 2, "topic": "Penerapan Nilai Praksis",
        "q": "Manakah contoh penerapan Nilai Praksis dari Sila ke-3 Pancasila?",
        "options": ["A. Membuat Undang-Undang Pendidikan", "B. Menggunakan produk dalam negeri dan menjaga kerukunan", "C. Merumuskan pasal-pasal UUD", "D. Mengesahkan APBN di DPR"],
        "answer": 1,
        "explanation": "Mencintai produk lokal dan menjaga kerukunan merupakan tindakan nyata sehari-hari (nilai praksis) dari Sila ke-3."
    },
    {
        "level": 2, "topic": "Pengertian Ideologi",
        "q": "Secara etimologis, istilah 'ideologi' berasal dari bahasa Yunani 'idea' dan 'logos' yang berarti...",
        "options": ["A. Ilmu tentang kekuasaan", "B. Ilmu tentang gagasan atau cita-cita", "C. Hukum dan pemerintahan", "D. Sejarah suatu bangsa"],
        "answer": 1,
        "explanation": "'Idea' berarti gagasan/konsep/cita-cita, sedangkan 'logos' berarti ilmu. Jadi ideologi adalah ilmu tentang gagasan atau cita-cita."
    },
    {
        "level": 2, "topic": "Ciri Ideologi Terbuka",
        "q": "Salah satu ciri utama ideologi terbuka seperti Pancasila adalah...",
        "options": ["A. Dipaksakan oleh penguasa negara", "B. Nilainya digali dari kekayaan budaya bangsa sendiri", "C. Bersifat kaku dan tidak menerima perubahan", "D. Hanya milik golongan tertentu"],
        "answer": 1,
        "explanation": "Ideologi terbuka bersumber dari nilai dan budaya masyarakatnya sendiri serta mampu berinteraksi dengan perkembangan zaman."
    },
    {
        "level": 2, "topic": "Ciri Ideologi Tertutup",
        "q": "Ideologi yang bersifat dogmatis, mutlak, dan menuntut kepatuhan total tanpa kritik merupakan ciri...",
        "options": ["A. Ideologi Terbuka", "B. Ideologi Tertutup", "C. Ideologi Pancasila", "D. Ideologi Demokratis"],
        "answer": 1,
        "explanation": "Ideologi tertutup cenderung otoriter, dogmatis, tidak menerima perbedaan pendapat, dan dipaksakan dari atas."
    },
    {
        "level": 2, "topic": "Fungsi Ideologi",
        "q": "Fungsi utama ideologi bagi suatu negara adalah sebagai...",
        "options": ["A. Alat memecah belah golongan", "B. Pedoman arah, tujuan, dan pemersatu bangsa", "C. Pengganti seluruh budaya lokal", "D. Aturan khusus bagi pejabat saja"],
        "answer": 1,
        "explanation": "Ideologi memberi arah, orientasi, cita-cita bersama, serta menjadi kekuatan pemersatu bagi seluruh rakyat."
    },

    # --- LEVEL 3: Ideologi Pancasila (Meja Statis, Leitstar Dinamis) & Konstitusi ---
    {
        "level": 3, "topic": "Ideologi Negara",
        "q": "Kedudukan Pancasila sebagai ideologi negara berarti Pancasila menjadi...",
        "options": ["A. Cita-cita dan pedoman penyelenggaraan negara Indonesia", "B. Peraturan sementara saat darurat", "C. Dokumen sejarah semata", "D. Program kerja satu partai"],
        "answer": 0,
        "explanation": "Sebagai ideologi negara, Pancasila merupakan konsensus nasional yang menjadi arah dan pedoman penyelenggaraan negara."
    },
    {
        "level": 3, "topic": "Meja Statis",
        "q": "Istilah Pancasila sebagai 'Meja Statis' menurut Bung Karno memiliki makna...",
        "options": ["A. Pancasila tidak boleh dipelajari", "B. Titik temu dan landasan pemersatu berbagai keberagaman bangsa", "C. Negara tidak perlu berkembang", "D. Pemerintahan yang tidak berubah"],
        "answer": 1,
        "explanation": "Sebagai meja statis, Pancasila menjadi titik temu yang menyatukan seluruh suku, agama, ras, dan golongan di Indonesia."
    },
    {
        "level": 3, "topic": "Leitstar Dinamis",
        "q": "Makna Pancasila sebagai 'Leitstar Dinamis' adalah...",
        "options": ["A. Bintang penuntun yang mengarahkan bangsa mencapai cita-cita sesuai zaman", "B. Aturan yang sering dihapus", "C. Simbol militer semata", "D. Pandangan yang hanya berlaku di masa lalu"],
        "answer": 0,
        "explanation": "'Leitstar dinamis' berarti bintang penuntun yang bergerak dinamis memandu bangsa Indonesia mewujudkan tujuan nasional."
    },
    {
        "level": 3, "topic": "Konstitusi RIS 1949",
        "q": "Pada masa berlakunya Konstitusi RIS (27 Desember 1949 – 17 Agustus 1950), bentuk negara Indonesia adalah...",
        "options": ["A. Negara Kesatuan", "B. Negara Serikat (Federal)", "C. Negara Monarki", "D. Negara Konfederasi"],
        "answer": 1,
        "explanation": "Berdasarkan hasil KMB, Konstitusi RIS 1949 mengubah bentuk negara Indonesia sementara menjadi negara serikat (federal)."
    },
    {
        "level": 3, "topic": "UUDS 1950",
        "q": "Saat Indonesia kembali menjadi negara kesatuan pada 17 Agustus 1950, konstitusi yang diberlakukan adalah...",
        "options": ["A. UUD 1945 Asli", "B. Konstitusi RIS", "C. UUDS 1950", "D. Piagam Jakarta"],
        "answer": 2,
        "explanation": "Undang-Undang Dasar Sementara (UUDS) 1950 berlaku sejak 17 Agustus 1950 hingga keluarnya Dekrit Presiden 5 Juli 1959."
    },
    {
        "level": 3, "topic": "Kembali ke UUD NRI 1945",
        "q": "Peristiwa penting yang menandai berakhirnya UUDS 1950 dan berlakunya kembali UUD NRI Tahun 1945 adalah...",
        "options": ["A. Konferensi Meja Bundar", "B. Dekrit Presiden 5 Juli 1959", "C. Sumpah Pemuda 1928", "D. Reformasi 1998"],
        "answer": 1,
        "explanation": "Karena Konstituante gagal menyusun UUD baru, Presiden Soekarno mengeluarkan Dekrit 5 Juli 1959 untuk kembali ke UUD 1945."
    },
    {
        "level": 3, "topic": "Amandemen UUD 1945",
        "q": "Perubahan (amandemen) terhadap UUD NRI Tahun 1945 pada era reformasi (1999–2002) dilakukan oleh MPR sebanyak...",
        "options": ["A. 2 kali", "B. 3 kali", "C. 4 kali", "D. 5 kali"],
        "answer": 2,
        "explanation": "UUD NRI Tahun 1945 telah diamandemen sebanyak 4 kali oleh MPR pada tahun 1999, 2000, 2001, dan 2002."
    },
    {
        "level": 3, "topic": "Kesepakatan Amandemen",
        "q": "Salah satu kesepakatan dasar MPR dalam melakukan amandemen UUD NRI Tahun 1945 adalah...",
        "options": ["A. Mengubah Pembukaan UUD 1945", "B. Tidak mengubah Pembukaan UUD 1945 dan mempertahankan NKRI", "C. Mengganti sistem presidensial menjadi parlementer", "D. Menghapus seluruh pasal lama"],
        "answer": 1,
        "explanation": "MPR sepakat tidak mengubah Pembukaan UUD 1945, tetap mempertahankan NKRI, dan mempertegas sistem presidensial."
    }
]


# =========================================================
# 1. FUNGSI (def), PERULANGAN (for), & PERCABANGAN (if-else)
# =========================================================
def ambil_soal_level(level_diminta, filter_topic="all"):
    hasil = []
    target_level = int(filter_topic) if filter_topic in ["1", "2", "3"] else int(level_diminta)
    for soal in BANK_SOAL:
        if soal["level"] == target_level:
            hasil.append(soal)
    return hasil[:8]


def ambil_soal_bos(level_diminta, jumlah=3):
    kandidat = [s for s in BANK_SOAL if s["level"] == int(level_diminta)]
    if len(kandidat) < jumlah:
        kandidat = list(BANK_SOAL)
    return random.sample(kandidat, min(jumlah, len(kandidat)))


def tentukan_predikat(benar, total_soal):
    if total_soal <= 0:
        return "Belum Ada Nilai"
    persentase = (benar / total_soal) * 100
    if persentase >= 80:
        return "Pejuang Pancasila (Sangat Baik)"
    elif persentase >= 60:
        return "Warga Teladan (Baik)"
    elif persentase >= 40:
        return "Pelajar Berkembang (Cukup)"
    else:
        return "Perlu Belajar Lagi (Kurang)"


# =========================================================
# 2. PERULANGAN (for)
# =========================================================
def hitung_pencapaian(koin, benar, nyawa):
    syarat_badge = [
        ("Kolektor Koin", koin >= 15),
        ("Ahli PPKn", benar >= 6),
        ("Tak Terkalahkan", nyawa == 3),
        ("Penjelajah Aktif", koin >= 5)
    ]
    badge_diraih = []
    for nama_badge, terpenuhi in syarat_badge:
        if terpenuhi:
            badge_diraih.append(nama_badge)
    return badge_diraih if badge_diraih else ["Pemula Semangat"]


# =========================================================
# 3. ALGORITMA GREEDY
# =========================================================
def tukar_koin_greedy(jumlah_koin):
    pecahan = [
        ("Medali Emas", 10),
        ("Medali Perak", 5),
        ("Medali Perunggu", 1)
    ]
    hasil = []
    sisa = jumlah_koin

    for nama, nilai in pecahan:
        if sisa >= nilai:
            banyak = sisa // nilai
            sisa = sisa % nilai
            hasil.append(f"{banyak} {nama}")

    return ", ".join(hasil) if hasil else "Belum ada medali"


# =========================================================
# 4. REKURSIF
# =========================================================
def hitung_bonus_rekursif(n):
    if n <= 0:
        return 0
    return (n * 15) + hitung_bonus_rekursif(n - 1)


# =========================================================
# 5. DYNAMIC PROGRAMMING (0/1 Knapsack)
# =========================================================
def rekomendasi_hadiah_dp(kapasitas_koin):
    items = [
        ("Ringkasan Nilai Pancasila", 3, 40),
        ("E-Book Ideologi & Konstitusi", 5, 70),
        ("Lencana Garuda", 8, 120),
        ("Piala UUD NRI 1945", 12, 200)
    ]
    n = len(items)
    kapasitas = min(kapasitas_koin, 30)

    dp = [[0] * (kapasitas + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        nama, biaya, xp = items[i - 1]
        for w in range(kapasitas + 1):
            if biaya <= w:
                dp[i][w] = max(dp[i - 1][w], dp[i - 1][w - biaya] + xp)
            else:
                dp[i][w] = dp[i - 1][w]

    terpilih = []
    w = kapasitas
    for i in range(n, 0, -1):
        if dp[i][w] != dp[i - 1][w]:
            nama, biaya, xp = items[i - 1]
            terpilih.append(nama)
            w -= biaya

    return {
        "max_xp": dp[n][kapasitas],
        "hadiah": ", ".join(terpilih) if terpilih else "Kumpulkan minimal 3 koin"
    }


# =========================================================
# ROUTE FLASK
# =========================================================
@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/soal", methods=["GET"])
def get_soal():
    level = request.args.get("level", default=1, type=int)
    topic = request.args.get("topic", default="all", type=str)
    daftar_soal = ambil_soal_level(level, topic)
    return jsonify({"level": level, "total": len(daftar_soal), "questions": daftar_soal})


@app.route("/api/boss_soal", methods=["GET"])
def get_boss_soal():
    level = request.args.get("level", default=1, type=int)
    jumlah = request.args.get("count", default=3, type=int)
    daftar_soal = ambil_soal_bos(level, jumlah)
    return jsonify({"level": level, "questions": daftar_soal})


@app.route("/api/evaluasi", methods=["POST"])
def evaluasi_game():
    data = request.get_json() or {}
    koin = int(data.get("coins", 0))
    skor = int(data.get("score", 0))
    benar = int(data.get("correct", 0))
    nyawa = int(data.get("lives", 0))
    total_soal = int(data.get("totalQuestions", 8))

    predikat = tentukan_predikat(benar, total_soal)
    badges = hitung_pencapaian(koin, benar, nyawa)
    medali = tukar_koin_greedy(koin)
    bonus_rekursif = hitung_bonus_rekursif(benar)
    hadiah_dp = rekomendasi_hadiah_dp(koin)

    return jsonify({
        "predikat": predikat,
        "badges": ", ".join(badges),
        "medali_greedy": medali,
        "bonus_rekursif": bonus_rekursif,
        "skor_total_akhir": skor + bonus_rekursif,
        "hadiah_dp": hadiah_dp["hadiah"],
        "max_xp_dp": hadiah_dp["max_xp"]
    })


if __name__ == "__main__":
    app.run(debug=True)

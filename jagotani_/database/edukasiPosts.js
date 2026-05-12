/**
 * ==============================
 * edukasiPosts.js - Seed Data
 * ==============================
 */
const SEED_EDUKASI_POSTS = [
    {
        id: "EDU-001",
        judul: "Panduan Lengkap Pemupukan Organik untuk Padi Sawah",
        kategori: "Pupuk Organik",
        gambarUtama: "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=600&h=400&fit=crop",
        paragrafPembuka: "Pemupukan organik merupakan teknik pemberian nutrisi tanaman menggunakan bahan-bahan alami seperti kompos, pupuk kandang, dan pupuk hijau. Metode ini semakin populer karena ramah lingkungan dan meningkatkan kesuburan tanah jangka panjang.",
        subtitle: "Jenis Pupuk Organik yang Tepat",
        kontenUtama: "Ada beberapa jenis pupuk organik yang cocok untuk padi sawah: pupuk kandang sapi (20-25 ton/ha), kompos jerami (5-10 ton/ha), dan pupuk hijau dari tanaman leguminosa. Waktu terbaik pemupukan adalah 7-10 hari sebelum tanam dan saat tanaman berumur 21 hari.",
        tipsProfesional: "Campurkan pupuk kandang dengan EM4 untuk mempercepat proses dekomposisi dan meningkatkan kandungan mikroorganisme bermanfaat dalam tanah.",
        kontenTambahan: "Penggunaan pupuk organik secara konsisten selama 3 musim tanam akan meningkatkan kadar C-organik tanah dan mengurangi ketergantungan pada pupuk kimia hingga 50%.",
        referensiVideo: [{ judul: "Tutorial Pembuatan Kompos Jerami", url: "https://youtube.com/watch?v=example1" }],
        referensiArtikel: [{ judul: "Panduan Pupuk Organik - Kementan", url: "https://pertanian.go.id" }],
        authorId: "PYL-001",
        publishedAt: "2026-04-25T08:00:00Z",
        readCount: 45,
        isEditable: true
    },
    {
        id: "EDU-002",
        judul: "Teknik SRI: Tanam Padi Hemat Air Hasil Maksimal",
        kategori: "Pertanian Dasar",
        gambarUtama: "https://images.unsplash.com/photo-1536054953991-e2895ae725ea?w=600&h=400&fit=crop",
        paragrafPembuka: "System of Rice Intensification (SRI) adalah metode budidaya padi yang mengoptimalkan pertumbuhan tanaman melalui pengelolaan air, tanah, dan bibit yang lebih efisien. Dengan SRI, hasil panen bisa meningkat 20-30% dengan penggunaan air 40% lebih sedikit.",
        subtitle: "Langkah-langkah Penerapan SRI",
        kontenUtama: "Prinsip dasar SRI meliputi: penanaman bibit muda (8-12 hari), jarak tanam lebar (25x25 cm), pengairan berselang (intermittent), dan penggunaan pupuk organik. Bibit ditanam satu per lubang untuk mengurangi kompetisi antar tanaman.",
        tipsProfesional: "Mulai dengan lahan percobaan kecil (500 m²) sebelum menerapkan di seluruh lahan. Catat semua hasil untuk perbandingan dengan metode konvensional.",
        kontenTambahan: "Petani yang menerapkan SRI di Ciamis melaporkan peningkatan hasil dari 5 ton/ha menjadi 7 ton/ha dalam 2 musim tanam.",
        referensiVideo: [{ judul: "Cara Tanam Padi SRI", url: "https://youtube.com/watch?v=example2" }],
        referensiArtikel: [],
        authorId: "PYL-001",
        publishedAt: "2026-04-20T10:00:00Z",
        readCount: 32,
        isEditable: true
    },
    {
        id: "EDU-003",
        judul: "Pengendalian Hama Wereng Coklat Secara Terpadu",
        kategori: "Pengendalian Hama",
        gambarUtama: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&h=400&fit=crop",
        paragrafPembuka: "Wereng coklat (Nilaparvata lugens) merupakan hama utama padi yang dapat menyebabkan kerusakan parah bahkan gagal panen. Pengendalian hama terpadu (PHT) adalah pendekatan yang menggabungkan berbagai metode pengendalian secara bijaksana.",
        subtitle: "Strategi PHT untuk Wereng",
        kontenUtama: "Pengendalian terpadu wereng meliputi: (1) Kultur teknis - rotasi varietas tahan wereng, pengaturan waktu tanam serempak; (2) Biologi - pemanfaatan musuh alami seperti laba-laba, kumbang; (3) Mekanis - perangkap lampu kuning; (4) Kimia - insektisida sebagai pilihan terakhir.",
        tipsProfesional: "Hindari penyemprotan insektisida di 40 hari pertama setelah tanam. Biarkan musuh alami wereng berkembang terlebih dahulu. Gunakan insektisida hanya jika populasi sudah melebihi ambang ekonomi.",
        kontenTambahan: "Pemantauan rutin setiap minggu sangat penting. Periksa 20 rumpun acak per petak sawah untuk menghitung populasi wereng.",
        referensiVideo: [],
        referensiArtikel: [{ judul: "Panduan PHT Wereng - BPTP", url: "https://bptp.pertanian.go.id" }],
        authorId: "PYL-001",
        publishedAt: "2026-04-15T09:00:00Z",
        readCount: 58,
        isEditable: false
    },
    {
        id: "EDU-004",
        judul: "Cara Membuat Pestisida Nabati dari Bahan Lokal",
        kategori: "Pengendalian Hama",
        gambarUtama: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=600&h=400&fit=crop",
        paragrafPembuka: "Pestisida nabati adalah pestisida yang dibuat dari bahan-bahan tumbuhan alami. Selain murah dan mudah dibuat sendiri, pestisida nabati aman bagi lingkungan dan tidak meninggalkan residu berbahaya pada hasil panen.",
        subtitle: "Resep Pestisida Nabati Sederhana",
        kontenUtama: "Beberapa resep yang bisa dicoba: (1) Air perasan daun nimba - efektif untuk ulat dan wereng; (2) Larutan bawang putih dan cabai - mengusir kutu daun dan trips; (3) Ekstrak tembakau - mengendalikan aphid dan thrips. Semua bahan bisa ditemukan di sekitar kebun.",
        tipsProfesional: "Buat pestisida nabati dalam jumlah kecil dan gunakan segera. Simpan di tempat gelap dan sejuk jika harus disimpan, maksimal 3 hari.",
        kontenTambahan: "Kombinasikan penggunaan pestisida nabati dengan penanaman tanaman pengusir hama di pinggir sawah seperti sereh, kemangi, dan bunga matahari.",
        referensiVideo: [{ judul: "Tutorial Pestisida Nabati", url: "https://youtube.com/watch?v=example4" }],
        referensiArtikel: [],
        authorId: "PYL-001",
        publishedAt: "2026-04-10T11:00:00Z",
        readCount: 27,
        isEditable: false
    }
];

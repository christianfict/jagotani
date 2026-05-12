/**
 * ==============================
 * pengaduanList.js - Seed Data
 * ==============================
 */
const SEED_PENGADUAN_LIST = [
    {
        id: "ADU-001",
        petaniId: "PTN-001",
        kategori: "Saluran Air",
        judul: "Saluran irigasi tersumbat di Blok Timur",
        deskripsi: "Saluran irigasi utama di blok timur tersumbat sampah dan lumpur. Sudah 3 hari lahan tidak mendapat air. Mohon segera ditindaklanjuti.",
        gambar: null,
        status: "Sedang Ditangani",
        messages: [
            { senderId: "PTN-001", senderRole: "petani", text: "Saluran irigasi utama di blok timur tersumbat sampah dan lumpur. Sudah 3 hari lahan tidak mendapat air.", timestamp: "2026-04-27T08:00:00Z" },
            { senderId: "PYL-001", senderRole: "penyuluh", text: "Terima kasih laporannya Pak Agus. Sudah kami koordinasikan dengan Dinas PU. Tim akan turun besok pagi untuk pembersihan.", timestamp: "2026-04-27T10:30:00Z" },
            { senderId: "PTN-001", senderRole: "petani", text: "Baik Pak, ditunggu. Semoga segera bisa diatasi karena padi sudah mulai layu.", timestamp: "2026-04-27T11:00:00Z" }
        ],
        createdAt: "2026-04-27T08:00:00Z",
        updatedAt: "2026-04-27T11:00:00Z"
    },
    {
        id: "ADU-002",
        petaniId: "PTN-001",
        kategori: "Hama",
        judul: "Serangan tikus di lahan jagung",
        deskripsi: "Lahan jagung saya diserang tikus, sudah ada sekitar 20% tanaman yang rusak. Sudah pasang perangkap tapi tidak efektif.",
        gambar: null,
        status: "Menunggu Balasan Penyuluh",
        messages: [
            { senderId: "PTN-001", senderRole: "petani", text: "Lahan jagung saya diserang tikus, sudah ada sekitar 20% tanaman yang rusak. Sudah pasang perangkap tapi tidak efektif. Mohon solusinya.", timestamp: "2026-04-29T06:00:00Z" }
        ],
        createdAt: "2026-04-29T06:00:00Z",
        updatedAt: "2026-04-29T06:00:00Z"
    },
    {
        id: "ADU-003",
        petaniId: "PTN-001",
        kategori: "Pupuk",
        judul: "Pupuk subsidi belum diterima",
        deskripsi: "Saya sudah mendaftar pengambilan pupuk subsidi bulan April tapi sampai sekarang belum menerima. Padahal tetangga saya sudah dapat.",
        gambar: null,
        status: "Selesai",
        messages: [
            { senderId: "PTN-001", senderRole: "petani", text: "Pupuk subsidi bulan April belum saya terima. Padahal sudah mendaftar lewat ketua kelompok.", timestamp: "2026-04-15T07:00:00Z" },
            { senderId: "PYL-001", senderRole: "penyuluh", text: "Kami cek data Anda sudah terdaftar. Sepertinya ada keterlambatan distribusi untuk batch kedua. Akan kami follow up ke KUD.", timestamp: "2026-04-15T09:00:00Z" },
            { senderId: "PYL-001", senderRole: "penyuluh", text: "Update: Pupuk batch kedua sudah tersedia di gudang KUD. Silakan ambil besok pagi ya Pak.", timestamp: "2026-04-16T14:00:00Z" },
            { senderId: "PTN-001", senderRole: "petani", text: "Sudah saya ambil hari ini. Terima kasih banyak Pak Hendra!", timestamp: "2026-04-17T10:00:00Z" }
        ],
        createdAt: "2026-04-15T07:00:00Z",
        updatedAt: "2026-04-17T10:00:00Z"
    }
];

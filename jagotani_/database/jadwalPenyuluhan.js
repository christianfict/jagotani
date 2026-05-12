/**
 * ==============================
 * jadwalPenyuluhan.js - Seed Data
 * ==============================
 * Agenda penyuluhan yang dibuat oleh penyuluh
 * 
 * Struktur per jadwal:
 * {
 *   id: string,
 *   judul: string,
 *   tanggal: string (YYYY-MM-DD),
 *   waktu: string (HH:mm),
 *   lokasi: string,
 *   deskripsi: string,
 *   authorId: string (ID penyuluh),
 *   createdAt: ISO string,
 *   status: "upcoming" | "completed"
 * }
 * 
 * Digunakan oleh: petani.js (list + respon hadir), penyuluh.js (CRUD + tracking kehadiran),
 *                  attendance.js, storage-app.js (init)
 * Terhubung ke: petani/jadwal.html, portal-penyuluh/jadwal.html
 */
const SEED_JADWAL_PENYULUHAN = [
    {
        id: "JDW-001",
        judul: "Pengendalian Hama Wereng Secara Alami",
        tanggal: "2026-05-01",
        waktu: "09.00",
        lokasi: "Balai Desa Mulyasari",
        deskripsi: "Penyuluhan mengenai cara menanggulangi wabah hama wereng yang sedang menyerang area pertanian desa tanpa menggunakan bahan kimia berbahaya yang merusak tanah.",
        authorId: "PYL-001",
        createdAt: "2026-04-20T08:00:00Z",
        status: "upcoming"
    },
    {
        id: "JDW-002",
        judul: "Demo Mesin Traktor Modern",
        tanggal: "2026-05-05",
        waktu: "08.00",
        lokasi: "Sawah Demplot Mulyasejati",
        deskripsi: "Demonstrasi penggunaan traktor pintar bertenaga surya untuk efisiensi penggarapan sawah.",
        authorId: "PYL-001",
        createdAt: "2026-04-22T08:00:00Z",
        status: "upcoming"
    },
    {
        id: "JDW-003",
        judul: "Subsidi Pupuk dan Cara Pengambilannya",
        tanggal: "2026-05-15",
        waktu: "13.30",
        lokasi: "Koperasi Tani Jaya",
        deskripsi: "Sosialisasi alur terbaru pengambilan jatah pupuk bersubsidi dengan menggunakan kartu identitas digital.",
        authorId: "PYL-001",
        createdAt: "2026-04-25T08:00:00Z",
        status: "upcoming"
    }
];

/**
 * ==============================
 * farmerAccounts.js - Seed Data
 * ==============================
 * Akun petani yang sudah terdaftar
 * 
 * Struktur per akun:
 * {
 *   id: string,
 *   idTani: string (16 digit, dari whitelist),
 *   namaLengkap: string,
 *   namaPanggilan: string,
 *   email: string,
 *   telepon: string,
 *   alamat: string (desa),
 *   luasLahan: number (m²),
 *   password: string,
 *   avatar: string (auto-generated dari nama),
 *   role: "petani",
 *   status: "aktif" | "nonaktif",
 *   createdAt: ISO string
 * }
 * 
 * Digunakan oleh: auth.js (login, register), storage-app.js (init), petani.js, penyuluh.js, feed.js, modal.js
 * Terhubung ke: index.html (login), auth/register.html (buat akun baru),
 *               petani/profile.html (lihat/edit), portal-penyuluh/master-petani.html (manajemen)
 */

const SEED_FARMER_ACCOUNTS = [
    {
        id: "PTN-001",
        idTani: "3201012345670001",
        namaLengkap: "Agus Supriyadi",
        namaPanggilan: "PakAgus",
        email: "agus.supriyadi@gmail.com",
        telepon: "081234567890",
        alamat: "Desa Sukamaju, Kec. Ciamis, Jawa Barat",
        luasLahan: 5000,
        password: "petani123",
        avatar: "",
        role: "petani",
        status: "aktif",
        createdAt: "2026-01-20T10:00:00Z"
    },
    {
        id: "PTN-002",
        idTani: "3201012345670002",
        namaLengkap: "Budi Santoso",
        namaPanggilan: "PakBudi",
        email: "budi.santoso@gmail.com",
        telepon: "081298765431",
        alamat: "Desa Mulyasari, Kec. Ciamis, Jawa Barat",
        luasLahan: 3500,
        password: "petani123",
        avatar: "",
        role: "petani",
        status: "aktif",
        createdAt: "2026-02-15T08:00:00Z"
    }
];

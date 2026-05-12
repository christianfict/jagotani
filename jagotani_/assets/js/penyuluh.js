/**
 * ==============================
 * PENYULUH.JS - JagoTani
 * ==============================
 * Semua logic halaman portal penyuluh (admin)
 * 
 * Tanggung jawab:
 * - Dashboard: Render kartu statistik (Total Petani, Utas Aktif, Pengaduan, Materi) + grafik mingguan
 * - Master Petani: CRUD petani, search, daftarkan ID Tani baru (16 digit), hapus petani (reset ID)
 * - Edukasi: List + filter + preview + edit (7 hari window) + hapus + publikasi baru → notif ke petani
 * - Informasi: List + filter + preview + edit (7 hari window) + hapus + publikasi baru → notif ke petani
 * - Jadwal: Buat jadwal + list aktif/history + tracking kehadiran + hapus → notif pembatalan
 * - Pengaduan: List aktif + status workflow + chat thread + update status + auto-close 2 hari
 * - Moderasi Forum: List semua utas + monitoring + hapus/edit + respons komentar
 * - Broadcast: Kirim notifikasi massal ke semua petani
 * - Admin Notifikasi: List notif admin + mark as read + badge merah
 * - Logout: Hapus admin session → redirect ke HQ gate
 * 
 * Digunakan oleh: portal-penyuluh/*
 * Dependensi: storage-app.js, feed.js, modal.js, attendance.js, notifications.js, chart-config.js
 * Data: SEMUA database files
 */

/**
 * ==============================
 * attendanceResponses.js - Seed Data
 * ==============================
 * Respon kehadiran petani untuk jadwal penyuluhan
 * 
 * Struktur per respon:
 * {
 *   jadwalId: string,
 *   petaniId: string,
 *   status: "datang" | "tidak" | "belum",
 *   respondedAt: ISO string
 * }
 * 
 * Digunakan oleh: attendance.js (set/get), petani.js (tampilkan status), penyuluh.js (tracking),
 *                  storage-app.js (init)
 * Terhubung ke: petani/jadwal.html, portal-penyuluh/jadwal.html
 */
const SEED_ATTENDANCE_RESPONSES = [];

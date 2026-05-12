/**
 * ==============================
 * currentSession.js - Seed Data
 * ==============================
 * Session user yang sedang aktif login
 * 
 * Struktur:
 * {
 *   userId: string,
 *   role: "petani" | "penyuluh",
 *   loginAt: ISO string,
 *   isActive: boolean
 * }
 * 
 * Catatan: Session disimpan di localStorage, bukan di file ini.
 * File ini hanya menyediakan struktur awal (null/kosong).
 * 
 * Digunakan oleh: auth.js (set/clear session), script.js (session guard), storage-app.js
 * Terhubung ke: SEMUA halaman (pengecekan session untuk proteksi route)
 */

const SEED_CURRENT_SESSION = null;

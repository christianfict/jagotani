/**
 * ==============================
 * lockoutSecurity.js - Seed Data
 * ==============================
 * Data lockout login penyuluh (rate limiting)
 * 
 * Struktur:
 * {
 *   failedAttempts: number,
 *   isLocked: boolean,
 *   lockUntil: ISO string | null,
 *   lastAttemptAt: ISO string | null
 * }
 * 
 * Aturan:
 * - 3x gagal login berturut-turut → lock 5 menit
 * - Timer countdown otomatis
 * - Auto-unlock setelah 5 menit
 * - Reset counter setelah login berhasil
 * 
 * Digunakan oleh: auth.js (HQ gate login), storage-app.js (init)
 * Terhubung ke: internal-access/hq-gate-auth.html
 */

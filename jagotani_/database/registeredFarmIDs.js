/**
 * ==============================
 * registeredFarmIDs.js - Seed Data
 * ==============================
 * Whitelist ID Tani yang valid untuk registrasi petani
 * 
 * Struktur per entry:
 * {
 *   idTani: string (16 digit),
 *   status: "Belum Dipakai" | "Sudah Dipakai",
 *   registeredBy: string (ID penyuluh yang mendaftarkan),
 *   registeredAt: ISO string
 * }
 * 
 * Digunakan oleh: auth.js (validasi registrasi step 1), storage-app.js (init), penyuluh.js (master petani)
 * Terhubung ke: auth/register.html (validasi), portal-penyuluh/master-petani.html (CRUD whitelist)
 */

const SEED_REGISTERED_FARM_IDS = [
    {
        idTani: "3201012345670001",
        status: "Sudah Dipakai",
        registeredBy: "PNY-001",
        registeredAt: "2026-01-15T08:30:00Z"
    },
    {
        idTani: "3201012345670002",
        status: "Belum Dipakai",
        registeredBy: "PNY-001",
        registeredAt: "2026-02-10T09:00:00Z"
    },
    {
        idTani: "3201012345670003",
        status: "Belum Dipakai",
        registeredBy: "PNY-002",
        registeredAt: "2026-02-20T10:15:00Z"
    },
    {
        idTani: "3201012345670004",
        status: "Belum Dipakai",
        registeredBy: "PNY-001",
        registeredAt: "2026-03-05T11:00:00Z"
    },
    {
        idTani: "3201012345670005",
        status: "Belum Dipakai",
        registeredBy: "PNY-003",
        registeredAt: "2026-03-18T14:30:00Z"
    },
    {
        idTani: "3201012345670006",
        status: "Belum Dipakai",
        registeredBy: "PNY-002",
        registeredAt: "2026-04-01T07:45:00Z"
    },
    {
        idTani: "3201012345670007",
        status: "Belum Dipakai",
        registeredBy: "PNY-003",
        registeredAt: "2026-04-10T13:20:00Z"
    },
    {
        idTani: "3201012345670008",
        status: "Belum Dipakai",
        registeredBy: "PNY-001",
        registeredAt: "2026-04-15T09:10:00Z"
    }
];

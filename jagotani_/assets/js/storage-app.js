/**
 * ==============================
 * STORAGE-APP.JS - JagoTani
 * ==============================
 * MESIN LOCALSTORAGE TERPUSAT - "Database" Aplikasi
 */

const StorageApp = (() => {
    const DATA_VERSION = '2.0.1';
    const KEYS = {
        VERSION: 'jagotani_version',
        FARMERS: 'jagotani_farmers',
        PENYULUH: 'jagotani_penyuluh',
        WHITELIST: 'jagotani_whitelist',
        SESSION: 'jagotani_session',
        LOCKOUT: 'jagotani_lockout',
        UTAS: 'jagotani_utas',
        COMMENTS: 'jagotani_comments',
        LIKES: 'jagotani_likes',
        EDUKASI: 'jagotani_edukasi',
        INFORMASI: 'jagotani_informasi',
        PENGADUAN: 'jagotani_pengaduan',
        READ_STATUS: 'jagotani_read_status',
        NOTIF_PETANI: 'jagotani_notif_petani',
        NOTIF_ADMIN: 'jagotani_notif_admin',
        JADWAL: 'jagotani_jadwal',
        ATTENDANCE: 'jagotani_attendance',
        MEDIA: 'jagotani_media'
    };

    /* ---- Init: Seed data ke localStorage ---- */
    function init() {
        /* Version check: wipe stale data if version changed */
        const storedVersion = localStorage.getItem(KEYS.VERSION);
        if (storedVersion !== DATA_VERSION) {
            Object.values(KEYS).forEach(k => { if (k !== KEYS.VERSION) localStorage.removeItem(k); });
            localStorage.setItem(KEYS.VERSION, DATA_VERSION);
        }
        const seedMap = {
            [KEYS.WHITELIST]: typeof SEED_REGISTERED_FARM_IDS !== 'undefined' ? SEED_REGISTERED_FARM_IDS : null,
            [KEYS.FARMERS]: typeof SEED_FARMER_ACCOUNTS !== 'undefined' ? SEED_FARMER_ACCOUNTS : null,
            [KEYS.PENYULUH]: typeof SEED_PENYULUH_ACCOUNTS !== 'undefined' ? SEED_PENYULUH_ACCOUNTS : null,
            [KEYS.UTAS]: typeof SEED_UTAS_POSTS !== 'undefined' ? SEED_UTAS_POSTS : null,
            [KEYS.COMMENTS]: typeof SEED_UTAS_COMMENTS !== 'undefined' ? SEED_UTAS_COMMENTS : null,
            [KEYS.LIKES]: typeof SEED_LIKES_DATA !== 'undefined' ? SEED_LIKES_DATA : null,
            [KEYS.EDUKASI]: typeof SEED_EDUKASI_POSTS !== 'undefined' ? SEED_EDUKASI_POSTS : null,
            [KEYS.INFORMASI]: typeof SEED_INFORMASI_POSTS !== 'undefined' ? SEED_INFORMASI_POSTS : null,
            [KEYS.PENGADUAN]: typeof SEED_PENGADUAN_LIST !== 'undefined' ? SEED_PENGADUAN_LIST : null,
            [KEYS.READ_STATUS]: typeof SEED_READ_STATUS !== 'undefined' ? SEED_READ_STATUS : null,
            [KEYS.NOTIF_PETANI]: typeof SEED_NOTIFICATIONS_PETANI !== 'undefined' ? SEED_NOTIFICATIONS_PETANI : null,
            [KEYS.NOTIF_ADMIN]: typeof SEED_NOTIFICATIONS_ADMIN !== 'undefined' ? SEED_NOTIFICATIONS_ADMIN : null,
            [KEYS.MEDIA]: typeof SEED_MEDIA_STORAGE !== 'undefined' ? SEED_MEDIA_STORAGE : null,
            [KEYS.JADWAL]: typeof SEED_JADWAL_PENYULUHAN !== 'undefined' ? SEED_JADWAL_PENYULUHAN : null,
            [KEYS.ATTENDANCE]: typeof SEED_ATTENDANCE_RESPONSES !== 'undefined' ? SEED_ATTENDANCE_RESPONSES : null
        };

        for (const key in seedMap) {
            if (seedMap[key] && !localStorage.getItem(key)) {
                localStorage.setItem(key, JSON.stringify(seedMap[key]));
            }
        }
    }

    /* ---- Generic get/set helpers ---- */
    function _get(key) {
        try { return JSON.parse(localStorage.getItem(key)); }
        catch { return null; }
    }
    function _set(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    /* ============================================ */
    /*  WHITELIST (ID Tani)                         */
    /* ============================================ */
    function getWhitelist() { return _get(KEYS.WHITELIST) || []; }
    function findWhitelistEntry(idTani) { return getWhitelist().find(e => e.idTani === idTani); }
    function markIDAsUsed(idTani) {
        const list = getWhitelist();
        const entry = list.find(e => e.idTani === idTani);
        if (entry) entry.status = 'Sudah Dipakai';
        _set(KEYS.WHITELIST, list);
    }

    /* ============================================ */
    /*  FARMER ACCOUNTS                             */
    /* ============================================ */
    function getFarmers() { return _get(KEYS.FARMERS) || []; }
    function getFarmerById(id) { return getFarmers().find(f => f.id === id); }
    function findFarmerByLogin(loginId) {
        return getFarmers().find(f =>
            f.namaPanggilan === loginId || f.telepon === loginId ||
            f.idTani === loginId || f.email === loginId
        );
    }
    function addFarmer(data) {
        const farmers = getFarmers();
        const newId = 'PTN-' + String(farmers.length + 1).padStart(3, '0');
        const farmer = { id: newId, ...data, avatar: '', role: 'petani', status: 'aktif', createdAt: new Date().toISOString() };
        farmers.push(farmer);
        _set(KEYS.FARMERS, farmers);
        return farmer;
    }
    function updateFarmerPassword(idTani, newPassword) {
        const farmers = getFarmers();
        const farmer = farmers.find(f => f.idTani === idTani || f.telepon === idTani || f.namaPanggilan === idTani);
        if (farmer) farmer.password = newPassword;
        _set(KEYS.FARMERS, farmers);
        return !!farmer;
    }

    /* ============================================ */
    /*  PENYULUH ACCOUNTS                           */
    /* ============================================ */
    function getPenyuluh() { return _get(KEYS.PENYULUH) || []; }
    function getPenyuluhById(id) { return getPenyuluh().find(p => p.id === id); }

    /* ============================================ */
    /*  SESSION                                     */
    /* ============================================ */
    function getSession() { return _get(KEYS.SESSION); }
    function setSession(userId, role) {
        _set(KEYS.SESSION, { userId, role, loginAt: new Date().toISOString(), isActive: true });
    }
    function clearSession() { localStorage.removeItem(KEYS.SESSION); }
    function getCurrentUser() {
        const session = getSession();
        if (!session || !session.isActive) return null;
        if (session.role === 'petani') return getFarmerById(session.userId);
        if (session.role === 'penyuluh') return getPenyuluhById(session.userId);
        return null;
    }

    /* ============================================ */
    /*  UTAS (Forum Posts)                          */
    /* ============================================ */
    function getUtas() { return _get(KEYS.UTAS) || []; }
    function addUtas(post) {
        const utas = getUtas();
        const newPost = { id: 'UTH-' + String(Date.now()).slice(-6), ...post, likeCount: 0, commentCount: 0, createdAt: new Date().toISOString() };
        utas.unshift(newPost);
        _set(KEYS.UTAS, utas);
        return newPost;
    }

    /* ============================================ */
    /*  COMMENTS                                    */
    /* ============================================ */
    function getComments() { return _get(KEYS.COMMENTS) || []; }
    function getCommentsByUtas(utasId) { return getComments().filter(c => c.utasId === utasId); }
    function addComment(comment) {
        const comments = getComments();
        const newComment = { id: 'CMT-' + String(Date.now()).slice(-6), ...comment, createdAt: new Date().toISOString() };
        comments.push(newComment);
        _set(KEYS.COMMENTS, comments);
        /* Update comment count */
        const utas = getUtas();
        const post = utas.find(u => u.id === comment.utasId);
        if (post) { post.commentCount = (post.commentCount || 0) + 1; _set(KEYS.UTAS, utas); }
        return newComment;
    }

    /* ============================================ */
    /*  LIKES                                       */
    /* ============================================ */
    function getLikes() { return _get(KEYS.LIKES) || []; }
    function isLiked(utasId, userId) { return getLikes().some(l => l.utasId === utasId && l.userId === userId); }
    function toggleLike(utasId, userId) {
        let likes = getLikes();
        const utas = getUtas();
        const post = utas.find(u => u.id === utasId);
        const existing = likes.findIndex(l => l.utasId === utasId && l.userId === userId);
        if (existing >= 0) {
            likes.splice(existing, 1);
            if (post) post.likeCount = Math.max(0, (post.likeCount || 0) - 1);
        } else {
            likes.push({ utasId, userId });
            if (post) post.likeCount = (post.likeCount || 0) + 1;
        }
        _set(KEYS.LIKES, likes);
        _set(KEYS.UTAS, utas);
        return post ? post.likeCount : 0;
    }

    /* ============================================ */
    /*  EDUKASI                                     */
    /* ============================================ */
    function getEdukasi() { return _get(KEYS.EDUKASI) || []; }
    function getEdukasiById(id) { return getEdukasi().find(e => e.id === id); }

    /* ============================================ */
    /*  INFORMASI                                   */
    /* ============================================ */
    function getInformasi() { return _get(KEYS.INFORMASI) || []; }
    function getInformasiById(id) { return getInformasi().find(i => i.id === id); }

    /* ============================================ */
    /*  READ STATUS                                 */
    /* ============================================ */
    function getReadStatus() { return _get(KEYS.READ_STATUS) || { edukasi: [], informasi: [] }; }
    function isRead(type, id) {
        const status = getReadStatus();
        return (status[type] || []).includes(id);
    }
    function markAsRead(type, id) {
        const status = getReadStatus();
        if (!status[type]) status[type] = [];
        if (!status[type].includes(id)) status[type].push(id);
        _set(KEYS.READ_STATUS, status);
    }

    /* ============================================ */
    /*  PENGADUAN                                   */
    /* ============================================ */
    function getPengaduan() { return _get(KEYS.PENGADUAN) || []; }
    function getPengaduanByPetani(petaniId) { return getPengaduan().filter(p => p.petaniId === petaniId); }
    function addPengaduan(data) {
        const list = getPengaduan();
        const now = new Date().toISOString();
        const newItem = {
            id: 'ADU-' + String(Date.now()).slice(-6),
            ...data,
            status: 'Menunggu Balasan Penyuluh',
            messages: [{ senderId: data.petaniId, senderRole: 'petani', text: data.deskripsi, timestamp: now }],
            createdAt: now,
            updatedAt: now
        };
        list.unshift(newItem);
        _set(KEYS.PENGADUAN, list);
        /* Send admin notification */
        addAdminNotification({ type: 'pengaduan', title: 'Pengaduan baru: ' + data.judul, targetId: newItem.id });
        return newItem;
    }
    function addPengaduanMessage(pengaduanId, senderId, senderRole, text) {
        const list = getPengaduan();
        const item = list.find(p => p.id === pengaduanId);
        if (!item) return;
        const now = new Date().toISOString();
        item.messages.push({ senderId, senderRole, text, timestamp: now });
        item.updatedAt = now;
        _set(KEYS.PENGADUAN, list);
    }

    /* ============================================ */
    /*  JADWAL & ATTENDANCE                         */
    /* ============================================ */
    function getJadwal() { return _get(KEYS.JADWAL) || []; }
    function getJadwalById(id) { return getJadwal().find(j => j.id === id); }

    function getAttendance() { return _get(KEYS.ATTENDANCE) || []; }
    function getAttendanceByJadwal(jadwalId) { return getAttendance().filter(a => a.jadwalId === jadwalId); }
    function setAttendanceStatus(jadwalId, petaniId, status) {
        const list = getAttendance();
        const existing = list.find(a => a.jadwalId === jadwalId && a.petaniId === petaniId);
        if (existing) {
            existing.status = status;
            existing.respondedAt = new Date().toISOString();
        } else {
            list.push({ jadwalId, petaniId, status, respondedAt: new Date().toISOString() });
        }
        _set(KEYS.ATTENDANCE, list);
    }

    /* ============================================ */
    /*  NOTIFICATIONS - PETANI                      */
    /* ============================================ */
    function getNotifPetani() { return _get(KEYS.NOTIF_PETANI) || []; }
    function getUnreadNotifCount() { return getNotifPetani().filter(n => !n.isRead).length; }
    function markNotifAsRead(id) {
        const notifs = getNotifPetani();
        const n = notifs.find(x => x.id === id);
        if (n) n.isRead = true;
        _set(KEYS.NOTIF_PETANI, notifs);
    }

    /* ============================================ */
    /*  NOTIFICATIONS - ADMIN                       */
    /* ============================================ */
    function getNotifAdmin() { return _get(KEYS.NOTIF_ADMIN) || []; }
    function addAdminNotification(data) {
        const notifs = getNotifAdmin();
        notifs.unshift({ id: 'ANTF-' + String(Date.now()).slice(-6), ...data, isRead: false, createdAt: new Date().toISOString() });
        _set(KEYS.NOTIF_ADMIN, notifs);
    }

    /* ============================================ */
    /*  USER HELPER (get author info for display)   */
    /* ============================================ */
    function getUserInfo(userId, role) {
        if (role === 'penyuluh') {
            const p = getPenyuluhById(userId);
            return p ? { name: p.namaLengkap, nickname: p.username, avatar: p.avatar, role: 'penyuluh', wilayah: p.wilayah } : null;
        }
        const f = getFarmerById(userId);
        return f ? { name: f.namaLengkap, nickname: f.namaPanggilan, avatar: f.avatar, role: 'petani', wilayah: f.alamat } : null;
    }

    /* ---- Public API ---- */
    return {
        init,
        /* Whitelist */
        getWhitelist, findWhitelistEntry, markIDAsUsed,
        /* Farmers */
        getFarmers, getFarmerById, findFarmerByLogin, addFarmer, updateFarmerPassword,
        /* Penyuluh */
        getPenyuluh, getPenyuluhById,
        /* Session */
        getSession, setSession, clearSession, getCurrentUser,
        /* Utas */
        getUtas, addUtas,
        /* Comments */
        getComments, getCommentsByUtas, addComment,
        /* Likes */
        getLikes, isLiked, toggleLike,
        /* Edukasi */
        getEdukasi, getEdukasiById,
        /* Informasi */
        getInformasi, getInformasiById,
        /* Read Status */
        getReadStatus, isRead, markAsRead,
        /* Pengaduan */
        getPengaduan, getPengaduanByPetani, addPengaduan, addPengaduanMessage,
        /* Jadwal */
        getJadwal, getJadwalById, getAttendance, getAttendanceByJadwal, setAttendanceStatus,
        /* Notifications */
        getNotifPetani, getUnreadNotifCount, markNotifAsRead,
        getNotifAdmin, addAdminNotification,
        /* User Helper */
        getUserInfo
    };
})();

/* Auto-init on load */
StorageApp.init();

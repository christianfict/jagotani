/**
 * ==============================
 * PETANI.JS - JagoTani
 * ==============================
 * Semua logic halaman petani
 */

const PetaniModule = (() => {
    const path = window.location.pathname;

    function init() {
        if (path.includes('dashboard')) initDashboard();
        else if (path.includes('edukasi') && !path.includes('detail')) initEdukasi();
        else if (path.includes('informasi') && !path.includes('detail')) initInformasi();
        else if (path.includes('pengaduan')) initPengaduan();
        else if (path.includes('utas-detail')) initUtasDetail();
        else if (path.includes('jadwal')) initJadwal();
        else if (path.includes('pengaturan')) initPengaturan();
        else if (path.includes('notifikasi')) initNotifikasi();
        else if (path.includes('profile')) initProfile();
    }

    /* ============================================ */
    /*  DASHBOARD - Social Feed                     */
    /* ============================================ */
    function initDashboard() {
        FeedModule.renderComposer('composerContainer');
        FeedModule.renderFeed('feedContainer');
    }

    /* ============================================ */
    /*  UTAS DETAIL - Komentar                      */
    /* ============================================ */
    function initUtasDetail() {
        if (typeof FeedModule !== 'undefined' && FeedModule.renderUtasDetail) {
            FeedModule.renderUtasDetail('utasDetailContainer');
        }
    }

    /* ============================================ */
    /*  EDUKASI - Materi Pembelajaran               */
    /* ============================================ */
    function initEdukasi() {
        const grid = document.getElementById('eduGrid');
        const searchInput = document.getElementById('eduSearch');
        const filterContainer = document.getElementById('eduFilters');
        if (!grid) return;

        let activeFilter = 'Semua';
        const allEdukasi = StorageApp.getEdukasi();
        const categories = ['Semua', ...new Set(allEdukasi.map(e => e.kategori))];

        /* Render filter chips */
        if (filterContainer) {
            filterContainer.innerHTML = categories.map(cat =>
                `<button class="filter-chip ${cat === 'Semua' ? 'active' : ''}" data-cat="${cat}">${cat}</button>`
            ).join('');
            filterContainer.querySelectorAll('.filter-chip').forEach(chip => {
                chip.addEventListener('click', () => {
                    activeFilter = chip.dataset.cat;
                    filterContainer.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
                    chip.classList.add('active');
                    renderEduCards();
                });
            });
        }

        /* Search */
        if (searchInput) {
            searchInput.addEventListener('input', () => renderEduCards());
        }

        function renderEduCards() {
            const query = searchInput ? searchInput.value.toLowerCase() : '';
            let filtered = allEdukasi;
            if (activeFilter !== 'Semua') filtered = filtered.filter(e => e.kategori === activeFilter);
            if (query) filtered = filtered.filter(e => e.judul.toLowerCase().includes(query) || e.paragrafPembuka.toLowerCase().includes(query));

            if (filtered.length === 0) {
                grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><svg viewBox="0 0 24 24" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg><p>Tidak ada materi ditemukan.</p></div>';
                return;
            }

            grid.innerHTML = filtered.map(edu => {
                const isRead = StorageApp.isRead('edukasi', edu.id);
                const readTime = Math.max(3, Math.ceil(edu.kontenUtama.length / 200));
                return `
                <article class="edu-card" data-id="${edu.id}">
                    <div class="edu-card__image">
                        <img src="${edu.gambarUtama}" alt="${edu.judul}" loading="lazy">
                        ${!isRead ? '<span class="badge badge--new edu-card__badge">Baru</span>' : ''}
                    </div>
                    <div class="edu-card__body">
                        <div class="edu-card__category">${edu.kategori}</div>
                        <h3 class="edu-card__title">${edu.judul}</h3>
                        <p class="edu-card__summary">${edu.paragrafPembuka}</p>
                        <div class="edu-card__footer">
                            <span class="edu-card__read-time">
                                <svg viewBox="0 0 24 24" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                ${readTime} menit baca
                            </span>
                            <span>${edu.readCount} dibaca</span>
                        </div>
                    </div>
                </article>`;
            }).join('');

            /* Bind card click -> open detail modal */
            grid.querySelectorAll('.edu-card').forEach(card => {
                card.addEventListener('click', () => openEduDetail(card.dataset.id));
            });
        }

        renderEduCards();
    }

    /* ---- Edukasi Detail Modal ---- */
    function openEduDetail(eduId) {
        const edu = StorageApp.getEdukasiById(eduId);
        if (!edu) return;

        StorageApp.markAsRead('edukasi', eduId);

        let overlay = document.getElementById('eduDetailOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'eduDetailOverlay';
            overlay.className = 'edu-detail-overlay';
            document.body.appendChild(overlay);
        }

        overlay.innerHTML = `
        <div class="edu-detail-modal">
            <div class="edu-detail-modal__image">
                <img src="${edu.gambarUtama}" alt="${edu.judul}">
                <button class="edu-detail-modal__close" id="closeEduDetail"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
            </div>
            <div class="edu-detail-modal__body">
                <div class="edu-detail-modal__category">${edu.kategori}</div>
                <h2 class="edu-detail-modal__title">${edu.judul}</h2>
                <div class="edu-detail-modal__content">
                    <p>${edu.paragrafPembuka}</p>
                    ${edu.subtitle ? `<h3>${edu.subtitle}</h3>` : ''}
                    <p>${edu.kontenUtama}</p>
                    ${edu.tipsProfesional ? `<div class="tip-box">💡 <strong>Tips Profesional:</strong> ${edu.tipsProfesional}</div>` : ''}
                    ${edu.kontenTambahan ? `<p>${edu.kontenTambahan}</p>` : ''}
                    ${edu.referensiVideo && edu.referensiVideo.length > 0 ? `<h3>📺 Video Referensi</h3>${edu.referensiVideo.map(v => `<p><a href="${v.url}" target="_blank" rel="noopener">${v.judul}</a></p>`).join('')}` : ''}
                    ${edu.referensiArtikel && edu.referensiArtikel.length > 0 ? `<h3>📄 Artikel Referensi</h3>${edu.referensiArtikel.map(a => `<p><a href="${a.url}" target="_blank" rel="noopener">${a.judul}</a></p>`).join('')}` : ''}
                </div>
            </div>
        </div>`;

        overlay.classList.add('show');
        overlay.querySelector('#closeEduDetail').addEventListener('click', () => overlay.classList.remove('show'));
        overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('show'); });

        /* Refresh badges */
        const badgeEl = document.querySelector(`.edu-card[data-id="${eduId}"] .badge--new`);
        if (badgeEl) badgeEl.remove();
    }

    /* ============================================ */
    /*  INFORMASI - Pengumuman                      */
    /* ============================================ */
    function initInformasi() {
        const listEl = document.getElementById('infoList');
        const filterContainer = document.getElementById('infoFilters');
        if (!listEl) return;

        let activeFilter = 'Semua';
        const allInfo = StorageApp.getInformasi();
        const categories = ['Semua', ...new Set(allInfo.map(i => i.kategori))];

        /* Render Jadwal Penyuluhan button (own row above chips) */
        const jadwalContainer = document.getElementById('infoJadwalBtn');
        if (jadwalContainer) {
            jadwalContainer.innerHTML = `<a href="jadwal.html" class="btn-jadwal"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> Jadwal Penyuluhan</a>`;
        }

        /* Render filter chips (separate row below) */
        if (filterContainer) {
            filterContainer.innerHTML = categories.map(cat => 
                `<button class="filter-chip ${cat === 'Semua' ? 'active' : ''}" data-cat="${cat}">${cat}</button>`
            ).join('');

            filterContainer.querySelectorAll('.filter-chip').forEach(chip => {
                chip.addEventListener('click', () => {
                    activeFilter = chip.dataset.cat;
                    filterContainer.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
                    chip.classList.add('active');
                    renderInfoCards();
                });
            });
        }

        function renderInfoCards() {
            let filtered = allInfo;
            if (activeFilter !== 'Semua') filtered = filtered.filter(i => i.kategori === activeFilter);

            if (filtered.length === 0) {
                listEl.innerHTML = '<div class="empty-state"><svg viewBox="0 0 24 24" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg><p>Belum ada informasi untuk kategori ini.</p></div>';
                return;
            }

            listEl.innerHTML = filtered.map(info => {
                const isRead = StorageApp.isRead('informasi', info.id);
                return `
                <article class="info-card" data-id="${info.id}">
                    <div class="info-card__image"><img src="${info.gambar}" alt="${info.judul}" loading="lazy"></div>
                    <div class="info-card__body">
                        <div class="info-card__top">
                            <span class="badge badge--category">${info.kategori}</span>
                            ${!isRead ? '<span class="badge badge--new">Baru</span>' : ''}
                        </div>
                        <h3 class="info-card__title">${info.judul}</h3>
                        <p class="info-card__summary">${info.ringkasan}</p>
                        <div class="info-card__date">${AppHelper.formatDate(info.publishedAt)}</div>
                    </div>
                </article>`;
            }).join('');

            listEl.querySelectorAll('.info-card').forEach(card => {
                card.addEventListener('click', () => openInfoDetail(card.dataset.id));
            });
        }

        renderInfoCards();
    }

    /* ---- Info Detail Modal ---- */
    function openInfoDetail(infoId) {
        const info = StorageApp.getInformasiById(infoId);
        if (!info) return;

        StorageApp.markAsRead('informasi', infoId);

        let overlay = document.getElementById('infoDetailOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'infoDetailOverlay';
            overlay.className = 'info-detail-overlay';
            document.body.appendChild(overlay);
        }

        overlay.innerHTML = `
        <div class="info-detail-modal">
            <div class="info-detail-modal__image">
                <img src="${info.gambar}" alt="${info.judul}">
                <button class="info-detail-modal__close" id="closeInfoDetail"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
            </div>
            <div class="info-detail-modal__body">
                <span class="badge badge--category">${info.kategori}</span>
                <h2>${info.judul}</h2>
                <p style="font-size:12px;color:var(--color-text-muted);margin-bottom:var(--space-lg)">Dipublikasikan ${AppHelper.formatDate(info.publishedAt)}</p>
                <p>${info.kontenLengkap}</p>
                ${info.linkEksternal ? `<p style="margin-top:var(--space-lg)"><a href="${info.linkEksternal}" target="_blank" rel="noopener" style="color:var(--color-primary);font-weight:600">🔗 Lihat sumber referensi →</a></p>` : ''}
            </div>
        </div>`;

        overlay.classList.add('show');
        overlay.querySelector('#closeInfoDetail').addEventListener('click', () => overlay.classList.remove('show'));
        overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('show'); });

        /* Remove Baru badge */
        const badgeEl = document.querySelector(`.info-card[data-id="${infoId}"] .badge--new`);
        if (badgeEl) badgeEl.remove();
    }

    /* ============================================ */
    /*  JADWAL PENYULUHAN                           */
    /* ============================================ */
    function initJadwal() {
        const listEl = document.getElementById('jadwalList');
        if (!listEl) return;
        const allJadwal = StorageApp.getJadwal();

        function renderJadwalList() {
            if (allJadwal.length === 0) {
                listEl.innerHTML = '<div class="empty-state"><p>Belum ada jadwal penyuluhan saat ini.</p></div>';
                return;
            }

            listEl.innerHTML = allJadwal.map(j => {
                const badge = `<span class="badge" style="margin-bottom:8px; display:inline-block; font-size:10px; background:var(--color-primary-surface); color:var(--color-primary); padding:4px 8px;">AKAN DATANG</span>`;
                
                return `
                <article class="jadwal-card" data-id="${j.id}">
                    <div class="jadwal-card__content">
                        ${badge}
                        <h3 class="jadwal-card__title">${j.judul}</h3>
                        <div class="jadwal-card__meta">
                            <div class="meta-item"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> ${AppHelper.formatDate(j.tanggal)}</div>
                            <div class="meta-item"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> ${j.waktu} WIB</div>
                            <div class="meta-item"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg> ${j.lokasi}</div>
                        </div>
                    </div>
                    <div class="jadwal-card__icon">
                        <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                    </div>
                </article>`;
            }).join('');

            listEl.querySelectorAll('.jadwal-card').forEach(card => {
                card.addEventListener('click', () => openJadwalDetail(card.dataset.id));
            });
        }
        renderJadwalList();
    }

    /* ---- Jadwal Detail Modal ---- */
    function openJadwalDetail(jadwalId) {
        const jadwal = StorageApp.getJadwalById(jadwalId);
        if (!jadwal) return;
        const session = StorageApp.getSession();

        let overlay = document.getElementById('jadwalDetailOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'jadwalDetailOverlay';
            overlay.className = 'jadwal-detail-overlay';
            document.body.appendChild(overlay);
        }

        const attendance = StorageApp.getAttendanceByJadwal(jadwalId).find(a => a.petaniId === session.userId);
        const myStatus = attendance ? attendance.status : null;

        overlay.innerHTML = `
        <div class="jadwal-modal">
            <button class="jadwal-modal__close" id="closeJadwalDetail"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
            <div class="jadwal-modal__icon">
                <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </div>
            <h2 class="jadwal-modal__title">${jadwal.judul}</h2>
            <p class="jadwal-modal__desc">${jadwal.deskripsi}</p>
            
            <div class="jadwal-modal__info-box">
                <div class="info-row"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> ${AppHelper.formatDate(jadwal.tanggal)}</div>
                <div class="info-row"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> ${jadwal.waktu} WIB</div>
                <div class="info-row"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg> ${jadwal.lokasi}</div>
            </div>

            <div class="jadwal-modal__attendance">
                <p><strong>Apakah Anda akan datang?</strong></p>
                <div class="attendance-actions">
                    <button class="btn-attendance btn-datang ${myStatus === 'datang' ? 'active' : ''}" data-val="datang">Datang</button>
                    <button class="btn-attendance btn-tidak ${myStatus === 'tidak' ? 'active' : ''}" data-val="tidak">Tidak</button>
                </div>
            </div>
        </div>`;

        overlay.classList.add('show');
        overlay.querySelector('#closeJadwalDetail').addEventListener('click', () => overlay.classList.remove('show'));
        overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('show'); });

        /* Bind Attendance Buttons */
        overlay.querySelectorAll('.btn-attendance').forEach(btn => {
            btn.addEventListener('click', () => {
                const val = btn.dataset.val;
                StorageApp.setAttendanceStatus(jadwalId, session.userId, val);
                
                overlay.querySelectorAll('.btn-attendance').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                AppHelper.showToast(val === 'datang' ? 'Anda mengkonfirmasi akan hadir.' : 'Anda mengkonfirmasi tidak hadir.');
                
                setTimeout(() => overlay.classList.remove('show'), 1500);
            });
        });
    }

    /* ============================================ */
    /*  PENGADUAN - Support Center                  */
    /* ============================================ */
    function initPengaduan() {
        const formEl = document.getElementById('pengaduanForm');
        const activeList = document.getElementById('pengaduanActiveList');
        const historyList = document.getElementById('pengaduanHistoryList');
        const session = StorageApp.getSession();
        if (!session) return;

        renderPengaduanLists();

        /* Form submit */
        if (formEl) {
            formEl.addEventListener('submit', (e) => {
                e.preventDefault();
                const kategori = document.getElementById('aduKategori').value;
                const judul = document.getElementById('aduJudul').value.trim();
                const deskripsi = document.getElementById('aduDeskripsi').value.trim();
                if (!kategori || !judul || !deskripsi) {
                    AppHelper.showToast('Harap isi semua field yang diperlukan.');
                    return;
                }
                StorageApp.addPengaduan({ petaniId: session.userId, kategori, judul, deskripsi, gambar: null });
                formEl.reset();
                renderPengaduanLists();
                AppHelper.showToast('Pengaduan berhasil dikirim! Penyuluh akan segera merespons. 📨');
            });
        }

        function renderPengaduanLists() {
            const all = StorageApp.getPengaduanByPetani(session.userId);
            const active = all.filter(p => p.status !== 'Selesai');
            const done = all.filter(p => p.status === 'Selesai');

            if (activeList) {
                if (active.length === 0) {
                    activeList.innerHTML = '<div class="empty-state"><p>Tidak ada laporan aktif saat ini.</p></div>';
                } else {
                    activeList.innerHTML = active.map(p => renderPengaduanCard(p)).join('');
                    bindPengaduanCards(activeList);
                }
            }

            if (historyList) {
                if (done.length === 0) {
                    historyList.innerHTML = '<div class="empty-state"><p>Belum ada riwayat pengaduan selesai.</p></div>';
                } else {
                    historyList.innerHTML = done.map(p => renderPengaduanCard(p)).join('');
                    bindPengaduanCards(historyList);
                }
            }
        }

        function renderPengaduanCard(p) {
            const statusClass = {
                'Menunggu Balasan Penyuluh': 'badge--status-waiting',
                'Sedang Ditangani': 'badge--status-progress',
                'Menunggu Konfirmasi Petani': 'badge--status-confirm',
                'Selesai': 'badge--status-done'
            }[p.status] || 'badge--category';

            const lastMsg = p.messages[p.messages.length - 1];
            return `
            <article class="pengaduan-card" data-id="${p.id}">
                <div class="pengaduan-card__header">
                    <span class="badge badge--category">${p.kategori}</span>
                    <span class="badge ${statusClass}">${p.status}</span>
                </div>
                <h3 class="pengaduan-card__title">${p.judul}</h3>
                <p class="pengaduan-card__snippet">${lastMsg ? lastMsg.text : p.deskripsi}</p>
                <div class="pengaduan-card__footer">
                    <span>${AppHelper.timeAgo(p.updatedAt)}</span>
                    <button class="pengaduan-card__open-btn">Buka Thread →</button>
                </div>
            </article>`;
        }

        function bindPengaduanCards(container) {
            container.querySelectorAll('.pengaduan-card').forEach(card => {
                card.addEventListener('click', () => openThread(card.dataset.id));
            });
        }
    }

    /* ---- Pengaduan Thread Modal ---- */
    function openThread(pengaduanId) {
        const allPengaduan = StorageApp.getPengaduan();
        const p = allPengaduan.find(x => x.id === pengaduanId);
        if (!p) return;
        const session = StorageApp.getSession();

        let overlay = document.getElementById('threadOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'threadOverlay';
            overlay.className = 'thread-overlay';
            document.body.appendChild(overlay);
        }

        function renderMessages() {
            return p.messages.map(msg => {
                const isMine = msg.senderRole === 'petani';
                const senderInfo = StorageApp.getUserInfo(msg.senderId, msg.senderRole);
                return `
                <div class="thread-msg ${isMine ? 'thread-msg--petani' : 'thread-msg--penyuluh'}">
                    <div class="thread-msg__sender">${senderInfo ? (isMine ? 'Anda' : senderInfo.name) : 'Pengguna'}</div>
                    <div>${msg.text}</div>
                    <div class="thread-msg__time">${AppHelper.timeAgo(msg.timestamp)}</div>
                </div>`;
            }).join('');
        }

        overlay.innerHTML = `
        <div class="thread-modal">
            <div class="thread-modal__header">
                <h3>${p.judul}</h3>
                <button class="thread-modal__close" id="closeThread"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
            </div>
            <div class="thread-modal__messages" id="threadMessages">${renderMessages()}</div>
            ${p.status !== 'Selesai' ? `
            <div class="thread-modal__input">
                <input type="text" id="threadInput" placeholder="Tulis balasan...">
                <button class="thread-modal__send" id="threadSend"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button>
            </div>` : '<div style="padding:var(--space-md);text-align:center;color:var(--color-text-muted);font-size:var(--font-size-sm)">Pengaduan ini sudah ditutup.</div>'}
        </div>`;

        overlay.classList.add('show');
        overlay.querySelector('#closeThread').addEventListener('click', () => overlay.classList.remove('show'));
        overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('show'); });

        /* Send message */
        const sendBtn = overlay.querySelector('#threadSend');
        const input = overlay.querySelector('#threadInput');
        if (sendBtn && input) {
            const sendMsg = () => {
                const text = input.value.trim();
                if (!text) return;
                StorageApp.addPengaduanMessage(pengaduanId, session.userId, session.role, text);
                input.value = '';
                /* Re-fetch and re-render messages */
                const updated = StorageApp.getPengaduan().find(x => x.id === pengaduanId);
                if (updated) {
                    p.messages = updated.messages;
                    document.getElementById('threadMessages').innerHTML = renderMessages();
                    const msgContainer = document.getElementById('threadMessages');
                    msgContainer.scrollTop = msgContainer.scrollHeight;
                }
            };
            sendBtn.addEventListener('click', sendMsg);
            input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMsg(); });
        }

        /* Scroll to bottom */
        setTimeout(() => {
            const msgContainer = document.getElementById('threadMessages');
            if (msgContainer) msgContainer.scrollTop = msgContainer.scrollHeight;
        }, 100);
    }

    /* ============================================ */
    /*  PROFILE - Profil Petani                     */
    /* ============================================ */
    function initProfile() {
        const container = document.getElementById('profileContainer');
        if (!container) return;

        /* Defaults (fallback if no session) */
        let idTani = 'TANI-101';
        let fullname = 'Budi Santoso';
        let nickname = 'Budi';
        let email = 'budi.tani@example.com';
        let telepon = '081298765431';
        let alamat = 'Mulyasari';
        let luasLahan = '3500';
        let avatarUrl = '';

        const session = StorageApp.getSession();
        if (session) {
            const farmer = StorageApp.getFarmerById(session.userId);
            if (farmer) {
                idTani = farmer.idTani || idTani;
                fullname = farmer.namaLengkap || fullname;
                nickname = farmer.namaPanggilan || nickname;
                email = farmer.email || email;
                telepon = farmer.telepon || telepon;
                alamat = farmer.alamat || alamat;
                luasLahan = farmer.luasLahan ? String(farmer.luasLahan) : luasLahan;
                avatarUrl = farmer.avatar || '';
            }
        }

        const avatarSrc = avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullname)}&background=1B5E20&color=fff&size=128`;
        const editSvg = `<svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>`;
        const cameraSvg = `<svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;

        container.innerHTML = `
            <div class="profile-card">
                <div class="profile-banner"></div>
                <div class="profile-content">
                    <div class="profile-header-row">
                        <div class="profile-avatar-wrap">
                            <img src="${avatarSrc}" alt="${fullname}">
                            <button class="profile-avatar-edit" title="Ganti foto">${cameraSvg}</button>
                        </div>
                        <div class="profile-header-info">
                            <h2 class="profile-name">${fullname}</h2>
                            <div class="profile-badge">
                                <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                                ${idTani}
                            </div>
                        </div>
                    </div>

                    <h3 class="profile-details-title">Informasi Pribadi (Klik untuk edit)</h3>

                    <div class="profile-fields-grid">
                        <div class="profile-field-group locked" data-field="namaLengkap">
                            <label>Nama Lengkap</label>
                            <input type="text" value="${fullname}" readonly>
                            <button class="field-edit-btn" title="Tidak dapat diubah">${editSvg}</button>
                        </div>
                        <div class="profile-field-group" data-field="namaPanggilan">
                            <label>Nama Panggilan</label>
                            <input type="text" value="${nickname}" readonly>
                            <button class="field-edit-btn" title="Edit">${editSvg}</button>
                        </div>
                        <div class="profile-field-group" data-field="email" data-otp="true">
                            <label>Email</label>
                            <input type="email" value="${email}" readonly>
                            <button class="field-edit-btn" title="Edit">${editSvg}</button>
                        </div>
                        <div class="profile-field-group" data-field="telepon" data-otp="true">
                            <label>No. WhatsApp</label>
                            <input type="tel" value="${telepon}" readonly>
                            <button class="field-edit-btn" title="Edit">${editSvg}</button>
                        </div>
                        <div class="profile-field-group" data-field="alamat">
                            <label>Alamat / Desa</label>
                            <input type="text" value="${alamat}" readonly>
                            <button class="field-edit-btn" title="Edit">${editSvg}</button>
                        </div>
                        <div class="profile-field-group" data-field="luasLahan">
                            <label>Luas Lahan (m²)</label>
                            <input type="text" value="${luasLahan}" readonly>
                            <button class="field-edit-btn" title="Edit">${editSvg}</button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="profile-extra-card" id="profileNotifSettings">
                <div class="profile-extra-card__left">
                    <div class="profile-extra-card__icon profile-extra-card__icon--notif">
                        <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                    </div>
                    <div class="profile-extra-card__text">
                        <h4>Pengaturan Notifikasi</h4>
                        <p>Atur preferensi pemberitahuan Anda</p>
                    </div>
                </div>
                <div class="profile-extra-card__arrow">
                    <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                </div>
            </div>

            <button class="profile-logout-btn" id="profileLogoutBtn">
                <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                Keluar
            </button>
        `;

        /* --- Edit field logic --- */
        container.querySelectorAll('.profile-field-group:not(.locked)').forEach(group => {
            const input = group.querySelector('input');
            const editBtn = group.querySelector('.field-edit-btn');
            const isOtp = group.dataset.otp === 'true';

            editBtn.addEventListener('click', () => {
                /* If already editing, save */
                if (group.classList.contains('editing')) {
                    _saveField(group);
                    return;
                }

                /* Close any other editing fields first */
                container.querySelectorAll('.profile-field-group.editing').forEach(g => _saveField(g));

                /* Enter edit mode */
                group.classList.add('editing');
                input.removeAttribute('readonly');
                input.focus();

                if (isOtp) {
                    /* Replace pencil with OTP button */
                    editBtn.style.display = 'none';
                    const otpBtn = document.createElement('button');
                    otpBtn.className = 'field-otp-btn';
                    otpBtn.textContent = 'Kirim OTP';
                    otpBtn.addEventListener('click', () => {
                        AppHelper.showToast('OTP telah dikirim! (Demo: 123456)');
                    });
                    group.appendChild(otpBtn);
                }
            });
        });

        function _saveField(group) {
            const input = group.querySelector('input');
            group.classList.remove('editing');
            input.setAttribute('readonly', '');

            /* Remove OTP button if exists */
            const otpBtn = group.querySelector('.field-otp-btn');
            if (otpBtn) otpBtn.remove();

            /* Show pencil again */
            const editBtn = group.querySelector('.field-edit-btn');
            if (editBtn) editBtn.style.display = '';

            AppHelper.showToast('Perubahan disimpan');
        }

        /* Pengaturan Notifikasi click */
        document.getElementById('profileNotifSettings').addEventListener('click', () => {
            window.location.href = 'pengaturan.html';
        });

        /* Logout button handler */
        document.getElementById('profileLogoutBtn').addEventListener('click', () => {
            if (confirm('Apakah Anda yakin ingin keluar?')) {
                StorageApp.clearSession();
                window.location.href = '../index.html';
            }
        });
    }

    /* ============================================ */
    /*  PENGATURAN NOTIFIKASI                       */
    /* ============================================ */
    function initPengaturan() {
        const container = document.getElementById('pengaturanContainer');
        if (!container) return;

        const PREF_KEY = 'jagotani_notif_prefs';
        const defaults = {
            edukasi: true,
            utas: true,
            informasi: true,
            pengaduan: true,
            broadcast: true
        };

        let prefs;
        try { prefs = JSON.parse(localStorage.getItem(PREF_KEY)) || defaults; }
        catch { prefs = defaults; }

        const items = [
            { key: 'edukasi', title: 'Update Materi Edukasi', desc: 'Terima pemberitahuan saat ada artikel atau modul edukasi baru.' },
            { key: 'utas', title: 'Aktivitas Utas Diskusi', desc: 'Terima pemberitahuan balasan, komentar, mention, atau aktivitas baru pada utas.' },
            { key: 'informasi', title: 'Update Halaman Informasi', desc: 'Terima pemberitahuan berita baru, info cuaca, dan pengumuman penting.' },
            { key: 'pengaduan', title: 'Status Laporan Pengaduan', desc: 'Terima pemberitahuan saat laporan sedang diproses, dibalas, atau selesai.' },
            { key: 'broadcast', title: 'Pesan & Broadcast Penyuluh', desc: 'Terima pemberitahuan jika ada pesan massal atau himbauan dari penyuluh.' }
        ];

        container.innerHTML = `
            <a href="profile.html" class="pengaturan-back-btn">
                <svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                Kembali ke Profil
            </a>
            <h1 class="pengaturan-title">Pengaturan</h1>
            <div class="pengaturan-card">
                <div class="pengaturan-card__header">Preferensi Notifikasi</div>
                ${items.map(item => `
                    <div class="pengaturan-item">
                        <div class="pengaturan-item__text">
                            <h4>${item.title}</h4>
                            <p>${item.desc}</p>
                        </div>
                        <label class="toggle-switch">
                            <input type="checkbox" data-key="${item.key}" ${prefs[item.key] ? 'checked' : ''}>
                            <span class="toggle-slider"></span>
                        </label>
                    </div>
                `).join('')}
            </div>
        `;

        /* Save on toggle */
        container.querySelectorAll('.toggle-switch input').forEach(input => {
            input.addEventListener('change', () => {
                prefs[input.dataset.key] = input.checked;
                localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
                AppHelper.showToast('Preferensi disimpan');
            });
        });
    }

    /* ============================================ */
    /*  NOTIFIKASI - Daftar Notifikasi Petani       */
    /* ============================================ */
    function initNotifikasi() {
        const container = document.getElementById('notifContainer');
        if (!container) return;

        const notifs = StorageApp.getNotifPetani();

        /* Icon map by notification type */
        const iconMap = {
            edukasi: `<svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
            informasi: `<svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
            comment: `<svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
            pengaduan: `<svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
            jadwal: `<svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`
        };

        const unreadCount = notifs.filter(n => !n.isRead).length;

        container.innerHTML = `
            <div class="notif-page-header">
                <h1>Notifikasi</h1>
                ${unreadCount > 0 ? `<button class="notif-mark-all" id="markAllRead">Tandai semua dibaca</button>` : ''}
            </div>
            <div class="notif-list" id="notifList">
                ${notifs.length === 0 ? `
                    <div class="empty-state">
                        <svg viewBox="0 0 24 24" stroke-width="1.5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                        <p>Belum ada notifikasi</p>
                    </div>
                ` : notifs.map(n => `
                    <article class="notif-item ${n.isRead ? '' : 'notif-item--unread'}" data-id="${n.id}" data-target="${n.targetId || ''}" data-type="${n.type}">
                        <div class="notif-item__icon notif-item__icon--${n.type}">
                            ${iconMap[n.type] || iconMap.informasi}
                        </div>
                        <div class="notif-item__body">
                            <p class="notif-item__title">${n.title}</p>
                            <span class="notif-item__time">${AppHelper.timeAgo(n.createdAt)}</span>
                        </div>
                        ${n.isRead ? '' : '<span class="notif-item__dot"></span>'}
                    </article>
                `).join('')}
            </div>
        `;

        /* Mark all as read */
        const markAllBtn = document.getElementById('markAllRead');
        if (markAllBtn) {
            markAllBtn.addEventListener('click', () => {
                notifs.forEach(n => { if (!n.isRead) StorageApp.markNotifAsRead(n.id); });
                initNotifikasi(); /* Re-render */
                NotifModule.updateBadge();
                AppHelper.showToast('Semua notifikasi ditandai dibaca');
            });
        }

        /* Click individual notification */
        container.querySelectorAll('.notif-item').forEach(item => {
            item.addEventListener('click', () => {
                const id = item.dataset.id;
                StorageApp.markNotifAsRead(id);
                NotifModule.updateBadge();

                /* Navigate based on type */
                const type = item.dataset.type;
                const target = item.dataset.target;
                if (type === 'edukasi') window.location.href = `edukasi-detail.html?id=${target}`;
                else if (type === 'informasi') window.location.href = `informasi-detail.html?id=${target}`;
                else if (type === 'comment') window.location.href = `utas-detail.html?id=${target}`;
                else if (type === 'pengaduan') window.location.href = `pengaduan.html`;
                else if (type === 'jadwal') window.location.href = `jadwal.html`;
            });
        });
    }

    return { init };
})();

document.addEventListener('DOMContentLoaded', () => PetaniModule.init());

/**
 * ==============================
 * SCRIPT.JS - JagoTani
 * ==============================
 * Helper global, session guard, component loader, utility functions
 */

const AppHelper = (() => {
    /* ---- Time ago helper ---- */
    function timeAgo(dateStr) {
        const now = new Date();
        const past = new Date(dateStr);
        const diffMs = now - past;
        const mins = Math.floor(diffMs / 60000);
        const hrs = Math.floor(diffMs / 3600000);
        const days = Math.floor(diffMs / 86400000);
        if (mins < 1) return 'Baru saja';
        if (mins < 60) return mins + ' menit yang lalu';
        if (hrs < 24) return hrs + ' jam yang lalu';
        if (days < 7) return days + ' hari yang lalu';
        return past.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    /* ---- Format date ---- */
    function formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    /* ---- Generate avatar initial ---- */
    function getAvatarInitial(name) {
        if (!name) return '?';
        const parts = name.trim().split(' ');
        return parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : parts[0].substring(0, 2).toUpperCase();
    }

    /* ---- Render avatar HTML ---- */
    function renderAvatar(userInfo, size) {
        const s = size || 42;
        if (userInfo && userInfo.avatar) {
            return `<img src="${userInfo.avatar}" alt="${userInfo.name}" style="width:${s}px;height:${s}px;border-radius:50%;object-fit:cover;">`;
        }
        const initial = getAvatarInitial(userInfo ? userInfo.name : '');
        return `<div class="avatar-placeholder" style="width:${s}px;height:${s}px;border-radius:50%;font-size:${Math.floor(s * 0.38)}px;">${initial}</div>`;
    }

    /* ---- Extract short location ---- */
    function shortLocation(alamat) {
        if (!alamat) return '';
        const parts = alamat.split(',');
        return parts[0].replace(/^Desa\s*/i, '').trim();
    }

    /* ---- Toast notification ---- */
    function showToast(msg, duration) {
        let toast = document.querySelector('.toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'toast';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), duration || 3000);
    }

    /* ---- Load components into placeholders ---- */
    function loadComponents() {
        const session = StorageApp.getSession();
        const user = StorageApp.getCurrentUser();
        const path = window.location.pathname;

        /* Header */
        const headerEl = document.getElementById('header-placeholder');
        if (headerEl) {
            const unreadCount = StorageApp.getUnreadNotifCount();
            const avatarHTML = renderAvatar(user ? StorageApp.getUserInfo(user.id, session.role) : null, 36);
            headerEl.innerHTML = `
            <header class="app-header">
                <a href="dashboard.html"><img src="../assets/img/logo-jagotani.png" alt="JagoTani" class="app-header__logo"></a>
                <div class="app-header__search">
                    <span class="app-header__search-icon"><svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></span>
                    <input type="text" placeholder="Cari utas atau topik..." id="globalSearch">
                </div>
                <div class="app-header__actions">
                    <a href="notifikasi.html" class="app-header__notif" title="Notifikasi">
                        <svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                        <span class="notif-badge" data-count="${unreadCount}">${unreadCount > 0 ? unreadCount : ''}</span>
                    </a>
                    <div class="app-header__avatar" id="headerAvatar" title="Profil saya">${avatarHTML}</div>
                </div>
            </header>`;

            /* Avatar click -> navigate to profile page */
            const avatarBtn = document.getElementById('headerAvatar');
            if (avatarBtn) {
                avatarBtn.style.cursor = 'pointer';
                avatarBtn.addEventListener('click', () => {
                    window.location.href = 'profile.html';
                });
            }
        }

        /* Sidebar */
        const sidebarEl = document.getElementById('sidebar-placeholder');
        if (sidebarEl) {
            const menuItems = [
                { href: 'dashboard.html', icon: '<svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>', label: 'Home', key: 'dashboard' },
                { href: 'edukasi.html', icon: '<svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>', label: 'Edukasi', key: 'edukasi' },
                { href: 'informasi.html', icon: '<svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>', label: 'Informasi', key: 'informasi' },
                { href: 'pengaduan.html', icon: '<svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>', label: 'Pengaduan', key: 'pengaduan' }
            ];
            const activeKey = menuItems.find(m => path.includes(m.key))?.key || 'dashboard';
            sidebarEl.innerHTML = `
            <aside class="app-sidebar">
                <ul class="app-sidebar__menu">
                    ${menuItems.map(m => `
                    <li class="app-sidebar__item">
                        <a href="${m.href}" class="app-sidebar__link ${m.key === activeKey ? 'active' : ''}">${m.icon}<span>${m.label}</span></a>
                    </li>`).join('')}
                </ul>
                <div class="app-sidebar__footer">
                    <p><strong>JagoTani</strong> © 2026<br>Smart Agriculture Platform</p>
                </div>
            </aside>`;
        }

        /* Bottom Nav */
        const bottomnavEl = document.getElementById('bottomnav-placeholder');
        if (bottomnavEl) {
            const navItems = [
                { href: 'dashboard.html', icon: '<svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>', label: 'Home', key: 'dashboard' },
                { href: 'edukasi.html', icon: '<svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>', label: 'Edukasi', key: 'edukasi' },
                { href: 'informasi.html', icon: '<svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>', label: 'Informasi', key: 'informasi' },
                { href: 'pengaduan.html', icon: '<svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>', label: 'Pengaduan', key: 'pengaduan' }
            ];
            const activeKey = navItems.find(m => path.includes(m.key))?.key || 'dashboard';
            bottomnavEl.innerHTML = `
            <nav class="app-bottomnav">
                ${navItems.map(m => `<a href="${m.href}" class="app-bottomnav__item ${m.key === activeKey ? 'active' : ''}">${m.icon}<span>${m.label}</span></a>`).join('')}
            </nav>`;
        }

        /* Profile Modal Placeholder */
        const profileModalEl = document.getElementById('profile-modal-placeholder');
        if (profileModalEl) {
            profileModalEl.innerHTML = `
            <div class="profile-modal-overlay" id="profileModalOverlay">
                <div class="profile-modal">
                    <div class="profile-modal__header">
                        <button class="profile-modal__close" id="closeProfileModal"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
                        <div class="profile-modal__avatar" id="profileModalAvatar"></div>
                    </div>
                    <div class="profile-modal__body">
                        <div class="profile-modal__name" id="profileModalName"></div>
                        <div class="profile-modal__role" id="profileModalRole"></div>
                        <div class="profile-modal__info" id="profileModalInfo"></div>
                    </div>
                </div>
            </div>`;

            const overlay = document.getElementById('profileModalOverlay');
            const closeBtn = document.getElementById('closeProfileModal');
            if (overlay) overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('show'); });
            if (closeBtn) closeBtn.addEventListener('click', () => overlay.classList.remove('show'));
        }
    }

    /* ---- Open profile modal for a user ---- */
    function openProfileModal(user, session) {
        const overlay = document.getElementById('profileModalOverlay');
        if (!overlay || !user) return;
        const info = StorageApp.getUserInfo(user.id, session ? session.role : 'petani');
        document.getElementById('profileModalAvatar').innerHTML = renderAvatar(info, 72);
        document.getElementById('profileModalName').textContent = info.name || user.namaLengkap || '';
        document.getElementById('profileModalRole').textContent = info.role === 'penyuluh' ? 'Penyuluh' : 'Petani';
        const infoLines = [];
        if (info.nickname || user.namaPanggilan) infoLines.push(`<strong>Panggilan:</strong> ${info.nickname || user.namaPanggilan}`);
        if (info.wilayah || user.alamat) infoLines.push(`<strong>Wilayah:</strong> ${info.wilayah || user.alamat}`);
        if (user.telepon) infoLines.push(`<strong>No. Telepon:</strong> ${user.telepon}`);
        if (user.luasLahan) infoLines.push(`<strong>Luas Lahan:</strong> ${user.luasLahan}`);
        document.getElementById('profileModalInfo').innerHTML = infoLines.join('<br>');
        overlay.classList.add('show');
    }

    /* ---- Session Guard for petani pages ---- */
    function sessionGuard() {
        const path = window.location.pathname;
        const isAuthPage = path.includes('index.html') || path.includes('register') || path.includes('forgot-password') || path.includes('hq-gate-auth') || path.endsWith('/');
        if (isAuthPage) return;
        const session = StorageApp.getSession();
        if (!session || !session.isActive) {
            window.location.href = '../index.html';
        }
    }

    return { timeAgo, formatDate, getAvatarInitial, renderAvatar, shortLocation, showToast, loadComponents, openProfileModal, sessionGuard };
})();

/* Auto-init on petani pages */
document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;
    if (path.includes('/petani/')) {
        AppHelper.loadComponents();
    }
});

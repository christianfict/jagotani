/**
 * ==============================
 * NOTIFICATIONS.JS - JagoTani
 * ==============================
 * Push notif simulation for petani
 */

const NotifModule = (() => {
    function updateBadge() {
        const count = StorageApp.getUnreadNotifCount();
        const badges = document.querySelectorAll('.notif-badge');
        badges.forEach(b => {
            b.textContent = count > 0 ? count : '';
            b.dataset.count = count;
        });
    }

    return { updateBadge };
})();

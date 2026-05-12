/**
 * ==============================
 * MODAL.JS - JagoTani
 * ==============================
 * Popup profile/modal handlers
 */

/* Profile modal is handled in script.js loadComponents */
/* This file handles additional modal utilities */

const ModalModule = (() => {
    function closeAllModals() {
        document.querySelectorAll('.profile-modal-overlay, .edu-detail-overlay, .info-detail-overlay, .thread-overlay').forEach(m => m.classList.remove('show'));
    }

    /* ESC key to close modals */
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeAllModals();
    });

    return { closeAllModals };
})();

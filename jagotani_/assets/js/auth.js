/**
 * ==============================
 * AUTH.JS - JagoTani
 * ==============================
 * Login, Register, Forgot Password logic
 */

const AuthModule = (() => {
    const OTP_DEMO = '123456';

    /* ============================================ */
    /*  HELPERS                                     */
    /* ============================================ */
    function $(sel, ctx = document) { return ctx.querySelector(sel); }
    function $$(sel, ctx = document) { return ctx.querySelectorAll(sel); }

    function showError(container, msg) {
        const el = $('.auth-error-msg', container);
        if (!el) return;
        el.querySelector('.error-text').textContent = msg;
        el.classList.add('show');
        setTimeout(() => el.classList.remove('show'), 5000);
    }

    function hideError(container) {
        const el = $('.auth-error-msg', container);
        if (el) el.classList.remove('show');
    }

    function showSuccess(container, msg) {
        const el = $('.auth-success-msg', container);
        if (!el) return;
        el.querySelector('.success-text').textContent = msg;
        el.classList.add('show');
    }

    /* ============================================ */
    /*  LOGIN PAGE                                  */
    /* ============================================ */
    function initLogin() {
        const form = $('#loginForm');
        if (!form) return;

        /* Toggle password visibility */
        const toggleBtn = $('#togglePassword');
        const pwInput = $('#loginPassword');
        if (toggleBtn && pwInput) {
            toggleBtn.addEventListener('click', () => {
                const isPassword = pwInput.type === 'password';
                pwInput.type = isPassword ? 'text' : 'password';
                toggleBtn.querySelector('.icon-eye').style.display = isPassword ? 'none' : 'block';
                toggleBtn.querySelector('.icon-eye-off').style.display = isPassword ? 'block' : 'none';
            });
        }

        /* Captcha checkbox */
        const captcha = $('#captchaBox');
        let captchaChecked = false;
        if (captcha) {
            captcha.addEventListener('click', () => {
                captchaChecked = !captchaChecked;
                captcha.classList.toggle('checked', captchaChecked);
            });
        }

        /* Login submit */
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            hideError(form.closest('.auth-card'));
            const card = form.closest('.auth-card');

            const loginId = $('#loginId').value.trim();
            const password = pwInput.value;

            if (!loginId || !password) {
                showError(card, 'Harap isi semua field yang diperlukan.');
                return;
            }

            if (password.length < 6) {
                showError(card, 'Kata sandi minimal 6 karakter.');
                return;
            }

            if (!captchaChecked) {
                showError(card, 'Harap centang verifikasi "Saya bukan robot".');
                return;
            }

            const farmer = StorageApp.findFarmerByLogin(loginId);
            if (!farmer || farmer.password !== password) {
                showError(card, 'ID Tani atau kata sandi salah. Periksa kembali.');
                return;
            }

            /* Success */
            StorageApp.setSession(farmer.id, 'petani');
            const btn = form.querySelector('.auth-btn-primary');
            btn.textContent = 'Mengalihkan...';
            btn.disabled = true;
            setTimeout(() => { window.location.href = 'petani/dashboard.html'; }, 800);
        });
    }

    /* ============================================ */
    /*  FORGOT PASSWORD PAGE                        */
    /* ============================================ */
    function initForgotPassword() {
        const card = $('.auth-card');
        if (!card || !$('#fpStep1', card)) return;

        let currentStep = 1;
        let foundFarmer = null;

        const steps = $$('.step-panel', card);
        const stepItems = $$('.step-item', card);

        function goToStep(n) {
            steps.forEach(s => s.classList.remove('active'));
            $(`#fpStep${n}`, card).classList.add('active');
            stepItems.forEach((item, i) => {
                item.classList.remove('active', 'completed');
                if (i + 1 < n) item.classList.add('completed');
                if (i + 1 === n) item.classList.add('active');
            });
            currentStep = n;
        }

        /* Step 1: Find account */
        const findForm = $('#fpFindForm');
        if (findForm) {
            findForm.addEventListener('submit', (e) => {
                e.preventDefault();
                hideError(card);
                const idInput = $('#fpIdTani').value.trim();
                if (!idInput) { showError(card, 'Harap masukkan ID Tani.'); return; }
                foundFarmer = StorageApp.findFarmerByLogin(idInput);
                if (!foundFarmer) { showError(card, 'Akun tidak ditemukan. Periksa kembali ID Tani Anda.'); return; }
                goToStep(2);
            });
        }

        /* Step 2: OTP verify */
        initOTPInputs(card);
        const otpForm = $('#fpOtpForm');
        if (otpForm) {
            otpForm.addEventListener('submit', (e) => {
                e.preventDefault();
                hideError(card);
                const otpVal = getOTPValue(card);
                if (otpVal.length < 6) { showError(card, 'Masukkan 6 digit kode OTP.'); return; }
                if (otpVal !== OTP_DEMO) { showError(card, 'Kode OTP salah. Gunakan 123456 untuk demo.'); return; }
                goToStep(3);
            });
        }

        /* Step 3: New password */
        const resetForm = $('#fpResetForm');
        if (resetForm) {
            /* Toggle pw visibility */
            $$('.input-toggle-pw', resetForm).forEach(btn => {
                btn.addEventListener('click', () => {
                    const inp = btn.closest('.auth-input-wrap').querySelector('input');
                    const isPW = inp.type === 'password';
                    inp.type = isPW ? 'text' : 'password';
                    btn.querySelector('.icon-eye').style.display = isPW ? 'none' : 'block';
                    btn.querySelector('.icon-eye-off').style.display = isPW ? 'block' : 'none';
                });
            });

            resetForm.addEventListener('submit', (e) => {
                e.preventDefault();
                hideError(card);
                const newPw = $('#fpNewPassword').value;
                const confirmPw = $('#fpConfirmPassword').value;
                if (!newPw || newPw.length < 6) { showError(card, 'Kata sandi baru minimal 6 karakter.'); return; }
                if (newPw !== confirmPw) { showError(card, 'Konfirmasi kata sandi tidak cocok.'); return; }
                StorageApp.updateFarmerPassword(foundFarmer.idTani, newPw);
                showSuccess(card, 'Kata sandi berhasil diubah! Mengalihkan ke halaman login...');
                const btn = resetForm.querySelector('.auth-btn-primary');
                btn.disabled = true;
                btn.textContent = 'Berhasil!';
                setTimeout(() => { window.location.href = '../index.html'; }, 2000);
            });
        }
    }

    /* ============================================ */
    /*  REGISTER PAGE (Multi-step)                  */
    /* ============================================ */
    function initRegister() {
        const card = $('.auth-card');
        if (!card || !$('#regStep1', card)) return;

        let currentStep = 1;
        const totalSteps = 5;
        const regData = {};

        const steps = $$('.step-panel', card);
        const stepItems = $$('.step-item', card);

        function goToStep(n) {
            steps.forEach(s => s.classList.remove('active'));
            $(`#regStep${n}`, card).classList.add('active');
            stepItems.forEach((item, i) => {
                item.classList.remove('active', 'completed');
                if (i + 1 < n) item.classList.add('completed');
                if (i + 1 === n) item.classList.add('active');
            });
            currentStep = n;
            if (n === 5) populateReview();
        }

        /* Step 1: Verify ID Tani */
        const step1Form = $('#regStep1Form');
        if (step1Form) {
            step1Form.addEventListener('submit', (e) => {
                e.preventDefault();
                hideError(card);
                const idTani = $('#regIdTani').value.trim();
                if (!idTani || idTani.length !== 16 || !/^\d{16}$/.test(idTani)) {
                    showError(card, 'ID Tani harus terdiri dari 16 digit angka.');
                    return;
                }
                const entry = StorageApp.findWhitelistEntry(idTani);
                if (!entry) { showError(card, 'ID Tani tidak terdaftar dalam sistem. Hubungi penyuluh Anda.'); return; }
                if (entry.status === 'Sudah Dipakai') { showError(card, 'ID Tani ini sudah digunakan untuk registrasi.'); return; }
                regData.idTani = idTani;
                goToStep(2);
            });
        }

        /* Step 2: Data Pribadi */
        const step2Form = $('#regStep2Form');
        if (step2Form) {
            step2Form.addEventListener('submit', (e) => {
                e.preventDefault();
                hideError(card);
                const namaLengkap = $('#regNamaLengkap').value.trim();
                const namaPanggilan = $('#regNamaPanggilan').value.trim();
                const alamat = $('#regAlamat').value.trim();
                const luasLahan = $('#regLuasLahan').value.trim();

                if (!namaLengkap || !namaPanggilan || !alamat || !luasLahan) {
                    showError(card, 'Harap lengkapi semua data pribadi.');
                    return;
                }
                regData.namaLengkap = namaLengkap;
                regData.namaPanggilan = namaPanggilan;
                regData.alamat = alamat;
                regData.luasLahan = parseInt(luasLahan);
                goToStep(3);
            });
            /* Back button */
            const backBtn = $('#regStep2Back');
            if (backBtn) backBtn.addEventListener('click', () => goToStep(1));
        }

        /* Step 3: Kontak + OTP */
        initOTPInputs(card);
        let otpSent = false;
        const step3Form = $('#regStep3Form');
        if (step3Form) {
            const sendOtpBtn = $('#regSendOtp');
            if (sendOtpBtn) {
                sendOtpBtn.addEventListener('click', () => {
                    const email = $('#regEmail').value.trim();
                    const telepon = $('#regTelepon').value.trim();
                    if (!email || !telepon) { showError(card, 'Harap isi email dan nomor HP.'); return; }
                    regData.email = email;
                    regData.telepon = telepon;
                    otpSent = true;
                    sendOtpBtn.textContent = 'OTP Terkirim ✓';
                    sendOtpBtn.disabled = true;
                    $('.otp-section', card).classList.remove('hidden');
                });
            }
            step3Form.addEventListener('submit', (e) => {
                e.preventDefault();
                hideError(card);
                if (!otpSent) { showError(card, 'Harap kirim kode OTP terlebih dahulu.'); return; }
                const otpVal = getOTPValue(card);
                if (otpVal.length < 6) { showError(card, 'Masukkan 6 digit kode OTP.'); return; }
                if (otpVal !== OTP_DEMO) { showError(card, 'Kode OTP salah. Gunakan 123456 untuk demo.'); return; }
                goToStep(4);
            });
            const backBtn = $('#regStep3Back');
            if (backBtn) backBtn.addEventListener('click', () => goToStep(2));
        }

        /* Step 4: Password */
        const step4Form = $('#regStep4Form');
        if (step4Form) {
            /* Toggle pw visibility */
            $$('.input-toggle-pw', step4Form).forEach(btn => {
                btn.addEventListener('click', () => {
                    const inp = btn.closest('.auth-input-wrap').querySelector('input');
                    const isPW = inp.type === 'password';
                    inp.type = isPW ? 'text' : 'password';
                    btn.querySelector('.icon-eye').style.display = isPW ? 'none' : 'block';
                    btn.querySelector('.icon-eye-off').style.display = isPW ? 'block' : 'none';
                });
            });

            /* Password strength */
            const pwInput = $('#regPassword');
            if (pwInput) {
                pwInput.addEventListener('input', () => {
                    const fill = $('.pw-fill', step4Form);
                    if (!fill) return;
                    const val = pwInput.value;
                    fill.className = 'pw-fill';
                    if (val.length >= 8 && /[A-Z]/.test(val) && /\d/.test(val)) fill.classList.add('strong');
                    else if (val.length >= 6) fill.classList.add('medium');
                    else if (val.length > 0) fill.classList.add('weak');
                });
            }

            step4Form.addEventListener('submit', (e) => {
                e.preventDefault();
                hideError(card);
                const pw = $('#regPassword').value;
                const cpw = $('#regConfirmPassword').value;
                if (!pw || pw.length < 6) { showError(card, 'Kata sandi minimal 6 karakter.'); return; }
                if (pw !== cpw) { showError(card, 'Konfirmasi kata sandi tidak cocok.'); return; }
                regData.password = pw;
                goToStep(5);
            });
            const backBtn = $('#regStep4Back');
            if (backBtn) backBtn.addEventListener('click', () => goToStep(3));
        }

        /* Step 5: Review + Submit */
        function populateReview() {
            const container = $('#reviewContent');
            if (!container) return;
            container.innerHTML = `
                <div class="review-row"><span class="review-label">ID Tani</span><span class="review-value">${regData.idTani}</span></div>
                <div class="review-row"><span class="review-label">Nama Lengkap</span><span class="review-value">${regData.namaLengkap}</span></div>
                <div class="review-row"><span class="review-label">Nama Panggilan</span><span class="review-value">${regData.namaPanggilan}</span></div>
                <div class="review-row"><span class="review-label">Alamat / Desa</span><span class="review-value">${regData.alamat}</span></div>
                <div class="review-row"><span class="review-label">Luas Lahan</span><span class="review-value">${regData.luasLahan.toLocaleString('id-ID')} m²</span></div>
                <div class="review-row"><span class="review-label">Email</span><span class="review-value">${regData.email}</span></div>
                <div class="review-row"><span class="review-label">No. HP</span><span class="review-value">${regData.telepon}</span></div>
            `;
        }

        const submitBtn = $('#regSubmit');
        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                StorageApp.addFarmer(regData);
                StorageApp.markIDAsUsed(regData.idTani);
                submitBtn.textContent = 'Akun Dibuat! Mengalihkan...';
                submitBtn.disabled = true;
                setTimeout(() => { window.location.href = '../index.html'; }, 1500);
            });
        }
        const backBtn5 = $('#regStep5Back');
        if (backBtn5) backBtn5.addEventListener('click', () => goToStep(4));
    }

    /* ============================================ */
    /*  OTP INPUT HANDLER                           */
    /* ============================================ */
    function initOTPInputs(container) {
        const inputs = $$('.otp-input-group input', container);
        inputs.forEach((inp, i) => {
            inp.addEventListener('input', (e) => {
                inp.value = inp.value.replace(/\D/g, '').slice(0, 1);
                if (inp.value && i < inputs.length - 1) inputs[i + 1].focus();
            });
            inp.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && !inp.value && i > 0) inputs[i - 1].focus();
            });
            inp.addEventListener('paste', (e) => {
                e.preventDefault();
                const paste = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
                paste.split('').forEach((ch, idx) => { if (inputs[idx]) inputs[idx].value = ch; });
                if (inputs[paste.length - 1]) inputs[paste.length - 1].focus();
            });
        });
    }

    function getOTPValue(container) {
        return Array.from($$('.otp-input-group input', container)).map(i => i.value).join('');
    }

    /* ============================================ */
    /*  INIT ROUTER                                 */
    /* ============================================ */
    function init() {
        const path = window.location.pathname;
        if (path.endsWith('index.html') || path.endsWith('/') || path === '') {
            initLogin();
        } else if (path.includes('forgot-password')) {
            initForgotPassword();
        } else if (path.includes('register')) {
            initRegister();
        }
    }

    return { init };
})();

document.addEventListener('DOMContentLoaded', () => AuthModule.init());

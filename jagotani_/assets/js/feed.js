/**
 * ==============================
 * FEED.JS - JagoTani
 * ==============================
 * Render utas/postingan + interaksi like + comment + Voice Note
 */

const FeedModule = (() => {
    const session = () => StorageApp.getSession();

    /* ---- Render all posts into container ---- */
    function renderFeed(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        const posts = StorageApp.getUtas();
        if (posts.length === 0) {
            container.innerHTML = `<div class="empty-state"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><p>Belum ada utas. Jadilah yang pertama posting!</p></div>`;
            return;
        }
        container.innerHTML = posts.map(post => renderPostCard(post)).join('');
        bindPostActions(container);
    }

    /* ---- Render single post card ---- */
    function renderPostCard(post, hideActions = false) {
        const authorInfo = StorageApp.getUserInfo(post.authorId, post.authorRole);
        const avatarHTML = AppHelper.renderAvatar(authorInfo, 42);
        const displayName = authorInfo ? (authorInfo.role === 'penyuluh' ? authorInfo.name : authorInfo.nickname || authorInfo.name) : 'Pengguna';
        const roleBadge = authorInfo && authorInfo.role === 'penyuluh' ? '<span class="badge badge--new" style="margin-left:8px;font-size:10px;padding:2px 6px;">PENYULUH</span>' : '';
        const location = authorInfo ? AppHelper.shortLocation(authorInfo.wilayah) : '';
        const liked = session() ? StorageApp.isLiked(post.id, session().userId) : false;
        const timeStr = AppHelper.timeAgo(post.createdAt);

        let mediaHTML = '';
        if (post.image) {
            mediaHTML = `<div class="post-card__image"><img src="${post.image}" alt="Foto postingan" loading="lazy"></div>`;
        } else if (post.voiceNote) {
            mediaHTML = `
            <div class="voice-player" style="margin-bottom: var(--space-md);">
                <button class="voice-player__btn"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>
                <div class="voice-player__wave"></div>
                <div class="voice-player__time">0:12</div>
            </div>`;
        }

        let actionsHTML = '';
        if (!hideActions) {
            actionsHTML = `
            <div class="post-card__actions">
                <button class="post-card__action-btn like-btn ${liked ? 'liked' : ''}" data-utas-id="${post.id}">
                    <svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
                    <span class="like-count">${post.likeCount || 0} Suka</span>
                </button>
                <button class="post-card__action-btn comment-btn" data-utas-id="${post.id}">
                    <svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    <span>${post.commentCount || 0} Komentar</span>
                </button>
            </div>`;
        }

        return `
        <article class="post-card" data-id="${post.id}" ${hideActions ? 'style="margin-bottom: var(--space-md);"' : ''}>
            <div class="post-card__author">
                <div class="post-card__avatar" data-author-id="${post.authorId}" data-author-role="${post.authorRole}">${avatarHTML}</div>
                <div class="post-card__meta">
                    <div class="post-card__name">${displayName}${roleBadge}</div>
                    <div class="post-card__location">${location} · <span class="post-card__time">${timeStr}</span></div>
                </div>
            </div>
            ${post.content ? `<div class="post-card__content">${post.content}</div>` : ''}
            ${mediaHTML}
            ${actionsHTML}
        </article>`;
    }

    /* ---- Bind like/comment actions ---- */
    function bindPostActions(container) {
        /* Like buttons */
        container.querySelectorAll('.like-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const s = session();
                if (!s) return;
                const utasId = btn.dataset.utasId;
                const newCount = StorageApp.toggleLike(utasId, s.userId);
                const isNowLiked = StorageApp.isLiked(utasId, s.userId);
                btn.classList.toggle('liked', isNowLiked);
                btn.querySelector('.like-count').textContent = newCount + ' Suka';
            });
        });

        /* Comment buttons -> navigate to detail */
        container.querySelectorAll('.comment-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const utasId = btn.dataset.utasId;
                window.location.href = 'utas-detail.html?id=' + utasId;
            });
        });

        /* Post Card click -> navigate to detail */
        container.querySelectorAll('.post-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if(e.target.closest('button')) return;
                window.location.href = 'utas-detail.html?id=' + card.dataset.id;
            });
        });

        /* Avatar click -> profile modal */
        container.querySelectorAll('.post-card__avatar').forEach(av => {
            av.addEventListener('click', (e) => {
                e.stopPropagation();
                const userId = av.dataset.authorId;
                const role = av.dataset.authorRole;
                const user = role === 'penyuluh' ? StorageApp.getPenyuluhById(userId) : StorageApp.getFarmerById(userId);
                if (user) AppHelper.openProfileModal(user, { role });
            });
        });
    }

    /* ---- Render composer ---- */
    function renderComposer(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        const user = StorageApp.getCurrentUser();
        const s = session();
        const avatarHTML = AppHelper.renderAvatar(user ? StorageApp.getUserInfo(user.id, s.role) : null, 42);

        container.innerHTML = `
        <div class="composer">
            <div class="composer__header">
                <div class="composer__avatar">${avatarHTML}</div>
                <div class="composer__tabs">
                    <button class="composer__tab active" data-mode="text">TEKS</button>
                    <button class="composer__tab" data-mode="voice">VOICE NOTE</button>
                </div>
            </div>
            <div class="composer__body">
                <textarea id="composerText" placeholder="Apa yang ingin Anda bagikan hari ini?"></textarea>
                <div id="composerVoice" style="display:none;" class="composer__voice-record">
                    <button id="voiceRecordBtn" class="voice-record-btn">
                        <svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
                    </button>
                    <div id="voiceRecordStatus">Tekan mic untuk merekam</div>
                </div>
            </div>
            <div class="composer__preview" id="composerPreview">
                <img id="composerPreviewImg" src="" alt="Preview" style="display:none;">
                <div id="composerPreviewVoice" style="display:none;" class="voice-player">
                    <button class="voice-player__btn"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>
                    <div class="voice-player__wave"></div>
                    <div class="voice-player__time" id="composerVoiceTime">0:00</div>
                </div>
                <button class="remove-preview" id="removePreview">×</button>
            </div>
            <div class="composer__footer">
                <button class="composer__attach-btn" id="attachPhotoBtn">
                    <svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    Foto
                </button>
                <input type="file" id="composerFileInput" accept="image/*" style="display:none">
                <button class="composer__submit-btn" id="composerSubmit">Kirim</button>
            </div>
        </div>`;

        /* Bindings */
        const textarea = document.getElementById('composerText');
        const voiceArea = document.getElementById('composerVoice');
        const submitBtn = document.getElementById('composerSubmit');
        const fileInput = document.getElementById('composerFileInput');
        const attachBtn = document.getElementById('attachPhotoBtn');
        const preview = document.getElementById('composerPreview');
        const previewImg = document.getElementById('composerPreviewImg');
        const previewVoice = document.getElementById('composerPreviewVoice');
        const voiceTime = document.getElementById('composerVoiceTime');
        const removeBtn = document.getElementById('removePreview');
        
        const recordBtn = document.getElementById('voiceRecordBtn');
        const recordStatus = document.getElementById('voiceRecordStatus');

        let currentMode = 'text';
        let attachedImage = null;
        let attachedVoice = null;
        let isRecording = false;
        let recordInterval = null;
        let recordSeconds = 0;

        function updateSubmitState() {
            const hasText = textarea.value.trim().length > 0;
            const validTextMode = currentMode === 'text' && (hasText || attachedImage);
            const validVoiceMode = currentMode === 'voice' && attachedVoice;
            submitBtn.classList.toggle('enabled', validTextMode || validVoiceMode);
        }

        textarea.addEventListener('input', updateSubmitState);

        /* Tab switching */
        container.querySelectorAll('.composer__tab').forEach(tab => {
            tab.addEventListener('click', () => {
                container.querySelectorAll('.composer__tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                currentMode = tab.dataset.mode;
                
                if (currentMode === 'voice') {
                    textarea.style.display = 'none';
                    voiceArea.style.display = 'flex';
                    attachBtn.style.display = 'none';
                } else {
                    textarea.style.display = 'block';
                    voiceArea.style.display = 'none';
                    attachBtn.style.display = 'flex';
                }
                
                /* Switch back preview if needed */
                if (attachedImage && currentMode === 'text') {
                    previewImg.style.display = 'block';
                    previewVoice.style.display = 'none';
                    preview.style.display = 'block';
                } else if (attachedVoice && currentMode === 'voice') {
                    previewImg.style.display = 'none';
                    previewVoice.style.display = 'flex';
                    preview.style.display = 'block';
                } else {
                    preview.style.display = 'none';
                }
                
                updateSubmitState();
            });
        });

        /* Dummy Recording Logic */
        recordBtn.addEventListener('click', () => {
            if (!isRecording) {
                isRecording = true;
                recordBtn.classList.add('recording');
                recordSeconds = 0;
                recordStatus.textContent = 'Merekam 0:00...';
                recordInterval = setInterval(() => {
                    recordSeconds++;
                    const m = Math.floor(recordSeconds / 60);
                    const s = (recordSeconds % 60).toString().padStart(2, '0');
                    recordStatus.textContent = `Merekam ${m}:${s}...`;
                }, 1000);
            } else {
                isRecording = false;
                clearInterval(recordInterval);
                recordBtn.classList.remove('recording');
                recordStatus.textContent = 'Tekan mic untuk merekam ulang';
                
                /* Create dummy voice note */
                attachedVoice = 'dummy_audio_url.mp3';
                const m = Math.floor(recordSeconds / 60);
                const s = (recordSeconds % 60).toString().padStart(2, '0');
                voiceTime.textContent = `${m}:${s}`;
                
                previewImg.style.display = 'none';
                previewVoice.style.display = 'flex';
                preview.style.display = 'block';
                updateSubmitState();
            }
        });

        /* Attach photo */
        attachBtn.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                attachedImage = ev.target.result;
                previewVoice.style.display = 'none';
                previewImg.src = attachedImage;
                previewImg.style.display = 'block';
                preview.style.display = 'block';
                updateSubmitState();
            };
            reader.readAsDataURL(file);
        });

        removeBtn.addEventListener('click', () => {
            if (currentMode === 'text') attachedImage = null;
            if (currentMode === 'voice') {
                attachedVoice = null;
                recordStatus.textContent = 'Tekan mic untuk merekam';
            }
            preview.style.display = 'none';
            fileInput.value = '';
            updateSubmitState();
        });

        /* Submit post */
        submitBtn.addEventListener('click', () => {
            const text = textarea.value.trim();
            if (currentMode === 'text' && !text && !attachedImage) return;
            if (currentMode === 'voice' && !attachedVoice) return;

            const s = session();
            if (!s) return;

            StorageApp.addUtas({
                authorId: s.userId,
                authorRole: s.role,
                content: currentMode === 'voice' ? '' : text,
                image: currentMode === 'text' ? attachedImage : null,
                voiceNote: currentMode === 'voice' ? attachedVoice : null,
                type: currentMode === 'voice' ? 'voice' : (attachedImage ? 'image' : 'text')
            });
            
            /* Reset */
            textarea.value = '';
            attachedImage = null;
            attachedVoice = null;
            preview.style.display = 'none';
            fileInput.value = '';
            recordStatus.textContent = 'Tekan mic untuk merekam';
            submitBtn.classList.remove('enabled');
            renderFeed('feedContainer');
            AppHelper.showToast('Postingan berhasil dibagikan! 🌾');
        });
    }

    /* ---- Render Utas Detail Page ---- */
    function renderUtasDetail(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        const params = new URLSearchParams(window.location.search);
        const utasId = params.get('id');
        const post = StorageApp.getUtas().find(u => u.id === utasId);
        if (!post) {
            container.innerHTML = `<div class="empty-state"><p>Utas tidak ditemukan.</p><a href="dashboard.html" class="btn-primary" style="margin-top:16px;">Kembali ke Dashboard</a></div>`;
            return;
        }

        const comments = StorageApp.getCommentsByUtas ? StorageApp.getCommentsByUtas(utasId).sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt)) : [];

        container.innerHTML = `
        <div class="detail-header">
            <a href="dashboard.html" class="detail-back-btn">
                <svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                Kembali ke Home
            </a>
        </div>
        
        <!-- Render main post card but hide action buttons -->
        ${renderPostCard(post, true)}

        <h3 class="detail-comment-title">${comments.length} Komentar</h3>
        <div class="comment-list" id="commentList">
            ${comments.map(c => renderCommentItem(c)).join('')}
            ${comments.length === 0 ? '<p style="color:var(--color-text-muted);font-size:14px;">Belum ada komentar.</p>' : ''}
        </div>

        <div class="comment-input-bar">
            <button class="comment-input-bar__mic" id="commentMicBtn"><svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg></button>
            <input type="text" id="commentInput" placeholder="Tulis komentar...">
            <button class="comment-input-bar__send" id="commentSendBtn"><svg viewBox="0 0 24 24" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button>
        </div>
        `;

        bindCommentInput(utasId);
    }

    function renderCommentItem(comment) {
        const authorInfo = StorageApp.getUserInfo(comment.authorId, comment.authorRole);
        const avatarHTML = AppHelper.renderAvatar(authorInfo, 36);
        const displayName = authorInfo ? (authorInfo.role === 'penyuluh' ? authorInfo.name : authorInfo.nickname || authorInfo.name) : 'Pengguna';
        const roleBadge = authorInfo && authorInfo.role === 'penyuluh' ? '<span class="badge badge--new" style="margin-left:4px;font-size:9px;padding:2px 6px;">PENYULUH</span>' : '';
        const timeStr = AppHelper.timeAgo(comment.createdAt);

        let mediaHTML = '';
        if (comment.voiceNote) {
            mediaHTML = `
            <div class="voice-player" style="margin-top:8px;padding:6px 12px;margin-bottom:0;">
                <button class="voice-player__btn" style="width:28px;height:28px;"><svg viewBox="0 0 24 24" style="width:12px;height:12px;"><path d="M8 5v14l11-7z"/></svg></button>
                <div class="voice-player__wave" style="height:16px;"></div>
                <div class="voice-player__time">0:03</div>
            </div>`;
        }

        return `
        <div class="comment-item">
            <div class="comment-item__avatar">${avatarHTML}</div>
            <div class="comment-item__body">
                <div class="comment-item__header">
                    <span class="comment-item__name">${displayName}${roleBadge}</span>
                    <span class="comment-item__time">${timeStr}</span>
                </div>
                ${comment.content ? `<div class="comment-item__content">${comment.content}</div>` : ''}
                ${mediaHTML}
            </div>
        </div>`;
    }

    function bindCommentInput(utasId) {
        const input = document.getElementById('commentInput');
        const sendBtn = document.getElementById('commentSendBtn');
        const micBtn = document.getElementById('commentMicBtn');
        let isRecording = false;

        input.addEventListener('input', () => {
            if (input.value.trim().length > 0) {
                sendBtn.classList.add('active');
            } else {
                sendBtn.classList.remove('active');
            }
        });

        /* Dummy Mic Logic */
        micBtn.addEventListener('click', () => {
            if (!isRecording) {
                isRecording = true;
                micBtn.style.color = 'var(--color-error)';
                input.value = '';
                input.placeholder = 'Merekam...';
                input.disabled = true;
                sendBtn.classList.add('active');
            } else {
                isRecording = false;
                micBtn.style.color = '';
                input.placeholder = 'Tulis komentar...';
                input.disabled = false;
                /* Send dummy voice comment directly */
                submitComment(utasId, '', 'dummy_voice.mp3');
                sendBtn.classList.remove('active');
            }
        });

        sendBtn.addEventListener('click', () => {
            if (isRecording) {
                isRecording = false;
                micBtn.style.color = '';
                input.placeholder = 'Tulis komentar...';
                input.disabled = false;
                submitComment(utasId, '', 'dummy_voice.mp3');
                sendBtn.classList.remove('active');
            } else {
                const text = input.value.trim();
                if (text) {
                    submitComment(utasId, text, null);
                    input.value = '';
                    sendBtn.classList.remove('active');
                }
            }
        });
        
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && input.value.trim().length > 0) {
                sendBtn.click();
            }
        });
    }

    function submitComment(utasId, text, voiceNote) {
        const s = session();
        if (!s) return;
        if (StorageApp.addComment) {
            StorageApp.addComment({
                utasId: utasId,
                authorId: s.userId,
                authorRole: s.role,
                content: text,
                voiceNote: voiceNote
            });
            renderUtasDetail('utasDetailContainer'); // Re-render to show new comment
            
            // Scroll to bottom of page
            window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        }
    }

    return { renderFeed, renderComposer, renderPostCard, renderUtasDetail };
})();

function syncHeaderAvatar() {
            const avatarEl = document.getElementById('userAvatar');
            if (!avatarEl) return;

            if (localStorage.getItem('is_guest') === 'true') {
                avatarEl.textContent = 'G';
            } else {
                const savedName = localStorage.getItem('profile_name') || 'Student';
                avatarEl.textContent = savedName.charAt(0).toUpperCase();
            }
        }

        const stickyBoard = document.getElementById('stickyBoard');
        const headerAddStickyBtn = document.getElementById('headerAddStickyBtn');

        const LINK_COLORS = [
            { bg: 'linear-gradient(135deg, #fef08a 0%, #fde047 100%)', c: '#fde047' },
            { bg: 'linear-gradient(135deg, #bae6fd 0%, #7dd3fc 100%)', c: '#7dd3fc' },
            { bg: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)', c: '#f9a8d4' },
            { bg: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)', c: '#86efac' }
        ];
        const colorOf = bg => (LINK_COLORS.find(x => x.bg === bg) || LINK_COLORS[0]).c;

        function getStickyNotes() {
            const data = localStorage.getItem('creative_sticky_notes');
            if (data) { try { return JSON.parse(data); } catch (e) { } }
            return (window.isGuestMode && window.isGuestMode()) ? [] : [
                { id: 1, text: 'University LMS Portal 🎓', link: 'https://moodle.org', bg: LINK_COLORS[0].bg },
                { id: 2, text: 'Japanese practice notes ch. 4-6 🌸', link: '', bg: LINK_COLORS[1].bg }
            ];
        }
        function saveStickyNotes(notes) { localStorage.setItem('creative_sticky_notes', JSON.stringify(notes)); }
        function fixHref(l) {
            l = (l || '').trim();
            if (l && !/^https?:\/\//i.test(l)) l = 'https://' + l;
            return l;
        }
        function updateNote(id, patch) {
            const notes = getStickyNotes();
            const t = notes.find(n => n.id === id);
            if (t) { Object.assign(t, patch); saveStickyNotes(notes); }
        }

        function renderStickyNotes() {
            stickyBoard.innerHTML = '';
            const notes = getStickyNotes();
            if (!notes.length) {
                stickyBoard.innerHTML = '<div class="link-empty">No links yet. Click “+ Add Link”.</div>';
                return;
            }
            notes.forEach(note => {
                const row = document.createElement('div');
                row.className = 'link-item';
                row.style.setProperty('--accent', colorOf(note.bg));
                row.innerHTML = `
                    <button class="link-dot" title="Change colour"></button>
                    <div class="link-body">
                        <input type="text" class="link-title" placeholder="Title">
                        <input type="text" class="link-url" placeholder="Paste URL...">
                    </div>
                    <a class="link-open" target="_blank" rel="noopener" title="Open link">↗</a>
                    <button class="link-del" title="Delete">✕</button>`;

                const title = row.querySelector('.link-title');
                const url = row.querySelector('.link-url');
                const open = row.querySelector('.link-open');
                title.value = note.text || '';
                url.value = note.link || '';

                const syncOpen = () => {
                    const href = fixHref(url.value);
                    if (href) { open.href = href; open.classList.remove('disabled'); }
                    else { open.removeAttribute('href'); open.classList.add('disabled'); }
                };
                syncOpen();

                title.addEventListener('input', () => updateNote(note.id, { text: title.value }));
                url.addEventListener('input', () => { updateNote(note.id, { link: url.value }); syncOpen(); });
                row.querySelector('.link-dot').addEventListener('click', () => {
                    const i = LINK_COLORS.findIndex(x => x.bg === note.bg);
                    note.bg = LINK_COLORS[(i + 1) % LINK_COLORS.length].bg;
                    updateNote(note.id, { bg: note.bg });
                    row.style.setProperty('--accent', colorOf(note.bg));
                });
                row.querySelector('.link-del').addEventListener('click', () => {
                    saveStickyNotes(getStickyNotes().filter(n => n.id !== note.id));
                    renderStickyNotes();
                });
                stickyBoard.appendChild(row);
            });
        }

        function createNewStickyNote() {
            const notes = getStickyNotes();
            const newId = notes.length ? Math.max(...notes.map(n => n.id)) + 1 : 1;
            notes.push({ id: newId, text: '', link: '', bg: LINK_COLORS[newId % LINK_COLORS.length].bg });
            saveStickyNotes(notes);
            renderStickyNotes();
            const inputs = stickyBoard.querySelectorAll('.link-title');
            const last = inputs[inputs.length - 1];
            if (last) { last.focus(); last.scrollIntoView({ block: 'nearest' }); }
        }

        if (headerAddStickyBtn) headerAddStickyBtn.addEventListener('click', createNewStickyNote);

        const trackModal = document.getElementById('trackModal');
        const openTrack = () => { trackModal.classList.add('active'); setTimeout(() => document.getElementById('assignTitle').focus(), 50); };
        const closeTrack = () => trackModal.classList.remove('active');
        document.getElementById('openTrackBtn').addEventListener('click', openTrack);
        // Clicking a calendar day opens the same Track form with that date pre-filled
        window.openTrackForDate = (dateKey) => {
            document.getElementById('assignDue').value = dateKey + 'T23:59';
            openTrack();
        };
        document.getElementById('closeTrackBtn').addEventListener('click', closeTrack);
        trackModal.addEventListener('click', e => { if (e.target === trackModal) closeTrack(); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape') closeTrack(); });
        document.getElementById('assignmentForm').addEventListener('submit', () => setTimeout(closeTrack, 0));

        document.addEventListener('DOMContentLoaded', () => {
            syncHeaderAvatar();
            renderStickyNotes();

            window.addEventListener('storage', (e) => {
                if (e.key === 'is_guest' || e.key === 'profile_name') {
                    syncHeaderAvatar();
                }
            });
        });
    
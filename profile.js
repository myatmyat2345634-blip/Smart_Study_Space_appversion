
        function isGuest() {
            return localStorage.getItem('is_guest') === 'true';
        }

        function getStudyHistory() {
            return JSON.parse(localStorage.getItem('study_focus_history')) || [];
        }

        function loadUserData() {
            const profileName = document.getElementById('profileName');
            const profileEmail = document.getElementById('profileEmail');
            const profileAvatar = document.getElementById('profileAvatar');
            const headerAvatarIcon = document.getElementById('userAvatar');
            const singleAuthButton = document.getElementById('singleAuthButton');

            if (isGuest()) {
                profileName.textContent = 'Guest User';
                profileEmail.textContent = 'Sign in to access your data';
                profileAvatar.textContent = 'G';
                headerAvatarIcon.textContent = 'G';
                
                singleAuthButton.textContent = 'Sign In';
                singleAuthButton.className = 'profile-btn btn-signin';
                refreshProfileExtras();
                return;
            }

            const savedName = localStorage.getItem('profile_name') || 'Student Account';
            const savedEmail = localStorage.getItem('profile_email') || 'user@smartstudy.space';

            profileName.textContent = savedName;
            profileEmail.textContent = savedEmail;
            
            const firstLetter = savedName.charAt(0).toUpperCase();
            profileAvatar.textContent = firstLetter;
            headerAvatarIcon.textContent = firstLetter;
            
            singleAuthButton.textContent = 'Sign Out';
            singleAuthButton.className = 'profile-btn btn-signout';
            refreshProfileExtras();
        }

        // ---------- Edit profile (photo + name) ----------
        function paintAvatar(el, dataUrl) {
            if (dataUrl) {
                el.style.backgroundImage = `url("${dataUrl}")`;
                el.classList.add('has-img');
                el.textContent = '';
            } else {
                el.style.backgroundImage = '';
                el.classList.remove('has-img');
            }
        }

        // Shows the saved photo (if any) and the Edit button (signed-in users only)
        function refreshProfileExtras() {
            const photo = isGuest() ? '' : (localStorage.getItem('profile_avatar') || '');
            paintAvatar(document.getElementById('profileAvatar'), photo);
            paintAvatar(document.getElementById('userAvatar'), photo);
            document.getElementById('editProfileButton').style.display = isGuest() ? 'none' : '';
        }

        let editAvatarData = '';

        function openEditProfile() {
            if (isGuest()) return;
            const name = localStorage.getItem('profile_name') || '';
            editAvatarData = localStorage.getItem('profile_avatar') || '';
            document.getElementById('editNameInput').value = name;
            renderEditPreview();
            document.getElementById('editProfileModal').style.display = 'flex';
        }

        function closeEditProfile() {
            document.getElementById('editProfileModal').style.display = 'none';
            document.getElementById('avatarFileInput').value = '';
        }

        function renderEditPreview() {
            const prev = document.getElementById('editAvatarPreview');
            const name = document.getElementById('editNameInput').value.trim();
            prev.textContent = (name.charAt(0) || 'U').toUpperCase();
            paintAvatar(prev, editAvatarData);
        }

        function removeEditAvatar() {
            editAvatarData = '';
            renderEditPreview();
        }

        // Crop to a centred square and shrink, so it fits comfortably in localStorage
        function fileToAvatarData(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = reject;
                reader.onload = () => {
                    const img = new Image();
                    img.onerror = reject;
                    img.onload = () => {
                        const size = 256;
                        const side = Math.min(img.width, img.height);
                        const canvas = document.createElement('canvas');
                        canvas.width = canvas.height = size;
                        canvas.getContext('2d').drawImage(
                            img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size
                        );
                        resolve(canvas.toDataURL('image/jpeg', 0.85));
                    };
                    img.src = reader.result;
                };
                reader.readAsDataURL(file);
            });
        }

        function saveEditProfile() {
            const name = document.getElementById('editNameInput').value.trim();
            if (!name) {
                alert('Please enter a name.');
                return;
            }
            try {
                if (editAvatarData) localStorage.setItem('profile_avatar', editAvatarData);
                else localStorage.removeItem('profile_avatar');
            } catch (e) {
                alert('That photo is too large to save. Please choose a smaller one.');
                return;
            }
            localStorage.setItem('profile_name', name);
            closeEditProfile();
            updateDashboard();
        }

        // ---------- Send feedback ----------
        // Feedback goes to this address. It is set once in contact.js (window.CONTACT_EMAIL);
        // the address below is only a backup in case contact.js is missing.
        const FEEDBACK_EMAIL_BACKUP = 'myatmyat2345634@gmail.com';

        // Optional: paste a Formspree address here (e.g. 'https://formspree.io/f/abcdwxyz') and the
        // message is also delivered to your inbox silently in the background. Left empty, nothing is sent anywhere.
        const FEEDBACK_ENDPOINT = '';

        const FB_TEXT = {
            empty: { en: 'Please write a message first.', my: 'ကျေးဇူးပြု၍ စာအရင်ရေးပါ။' },
            sent:  { en: '✅ Your message is sent. Thank you for your feedback!', my: '✅ သင့်စာကို ပို့ပြီးပါပြီ။ အကြံပြုချက်အတွက် ကျေးဇူးတင်ပါသည်!' }
        };
        const fbText = k => FB_TEXT[k][isMy() ? 'my' : 'en'];
        let fbTimer = null;

        function sendFeedback() {
            const box = document.getElementById('feedbackText');
            const status = document.getElementById('feedbackStatus');
            const msg = box.value.trim();
            clearTimeout(fbTimer);
            if (!msg) { status.textContent = fbText('empty'); return; }

            if (FEEDBACK_ENDPOINT) {
                const guest = isGuest();
                fetch(FEEDBACK_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({
                        message: msg,
                        name: guest ? 'Guest' : (localStorage.getItem('profile_name') || 'User'),
                        email: guest ? '' : (localStorage.getItem('profile_email') || ''),
                        _subject: 'Smart Study Space feedback'
                    })
                }).catch(() => {});
            }

            box.value = '';
            status.textContent = fbText('sent');
            fbTimer = setTimeout(() => { status.textContent = ''; }, 6000);
        }

        document.addEventListener('DOMContentLoaded', () => {
            document.getElementById('avatarFileInput').addEventListener('change', async (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                try {
                    editAvatarData = await fileToAvatarData(file);
                    renderEditPreview();
                } catch (err) {
                    alert('Could not read that image. Please try another one.');
                }
            });
            document.getElementById('editNameInput').addEventListener('input', renderEditPreview);
        });

        function handleAuthButtonClick() {
            if (isGuest()) {
                const savedName = localStorage.getItem('profile_name') || '';
                const savedEmail = localStorage.getItem('profile_email') || '';

                document.getElementById('signInNameInput').value = savedName;
                document.getElementById('signInEmailInput').value = savedEmail;
                document.getElementById('signInModal').style.display = 'flex';
            } else {
                signOut();
            }
        }

        function closeSignInModal() {
            document.getElementById('signInModal').style.display = 'none';
        }

        function restoreAndSignIn() {
            const nameInput = document.getElementById('signInNameInput').value.trim();
            const emailInput = document.getElementById('signInEmailInput').value.trim();

            if (!nameInput || !emailInput) {
                alert("Please enter both your name and email.");
                return;
            }

            localStorage.setItem('profile_name', nameInput);
            localStorage.setItem('profile_email', emailInput);
            localStorage.setItem('is_guest', 'false');
            if (window.migrateGuestData) migrateGuestData();

            closeSignInModal();
            updateDashboard();
        }

        function signOut() {
            localStorage.setItem('is_guest', 'true');
            updateDashboard();
        }

        // ---------- Focus Forest + Study Calendar & Graph ----------
        const P = () => window.Prefs;
        const isMy = () => Boolean(P() && P().lang === 'my');
        const pad = (n) => String(n).padStart(2, '0');
        const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        const locale = () => (isMy() ? 'my-MM' : 'en-US');

        const todayDateKey = dayKey(new Date());
        let selectedKey = todayDateKey;
        let calMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        let forestScope = 'day'; // 'day' | 'total'
        let recordView = 'calendar'; // 'calendar' | 'graph'

        function formatDurationLang(totalMins) {
            if (!totalMins || totalMins <= 0) {
                return isMy() ? '၀ နာရီ ၀ မိနစ်' : '0h 0m';
            }
            const hours = Math.floor(totalMins / 60);
            const mins = totalMins % 60;
            if (isMy()) {
                return hours > 0 ? `${hours} နာရီ ${mins} မိနစ်` : `${mins} မိနစ်`;
            }
            return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
        }

        function formatSessionsCount(count) {
            if (isMy()) {
                return `session ${count} ခု`;
            }
            return `${count} session${count === 1 ? '' : 's'}`;
        }

        function formatTreesCount(count) {
            if (isMy()) {
                return `သစ်ပင် ${count} ပင်`;
            }
            return `${count} ${count === 1 ? 'tree' : 'trees'}`;
        }

        function formatMinBadge(mins) {
            const safeMins = Number(mins) || 0;
            return isMy() ? `${safeMins} မိနစ်` : `${safeMins}m`;
        }

        function applyNewFeatureLanguage() {
            const my = isMy();
            document.getElementById('tabForestDay').textContent = my ? 'နေ့အလိုက် သစ်တော' : 'Day Forest';
            document.getElementById('tabForestTotal').textContent = my ? 'စုစုပေါင်း သစ်ပင်များ' : 'All Total Trees';
            document.getElementById('btnViewCalendar').textContent = my ? 'ပြက္ခဒိန်' : 'Calendar';
            document.getElementById('btnViewGraph').textContent = my ? 'လအလိုက် ဂရပ်ဖ်' : 'Monthly Graph';
        }

        function getParsedSessions() {
            return getStudyHistory()
                .map(h => {
                    const d = new Date(h.date);
                    if (isNaN(d)) return null;
                    return {
                        ...h,
                        minutes: Number(h.minutes) || 0,
                        _d: d,
                        _key: dayKey(d)
                    };
                })
                .filter(Boolean)
                .sort((a, b) => a._d - b._d);
        }

        function sessionsByDay(parsedList = getParsedSessions()) {
            const map = {};
            parsedList.forEach(item => {
                const k = item._key;
                if (!map[k]) map[k] = { min: 0, items: [] };
                map[k].min += item.minutes;
                map[k].items.push(item);
            });
            return map;
        }

        const compact = (min) => {
            const h = Math.floor(min / 60), m = min % 60;
            return h ? (m ? `${h}h ${m}m` : `${h}h`) : `${m}m`;
        };

        function forestName() {
            const name = isGuest() ? P().t('guest') : (localStorage.getItem('profile_name') || '').trim();
            return name || P().t('you');
        }

        function setForestScope(scope) {
            forestScope = scope === 'total' ? 'total' : 'day';
            document.getElementById('tabForestDay').classList.toggle('active', forestScope === 'day');
            document.getElementById('tabForestTotal').classList.toggle('active', forestScope === 'total');
            renderProfileForest();
        }

        function setRecordView(view) {
            recordView = view === 'graph' ? 'graph' : 'calendar';
            document.getElementById('btnViewCalendar').classList.toggle('active', recordView === 'calendar');
            document.getElementById('btnViewGraph').classList.toggle('active', recordView === 'graph');
            document.getElementById('calendarViewContainer').style.display = recordView === 'calendar' ? '' : 'none';
            document.getElementById('graphViewContainer').style.display = recordView === 'graph' ? '' : 'none';
            applyNewFeatureLanguage();
            if (recordView === 'graph') {
                renderMonthGraph();
            }
        }

        function renderProfileForest() {
            const grid = document.getElementById('profileForestGrid');
            const stage = document.getElementById('forestGroundStage');
            if (!grid || !P()) return;

            document.getElementById('forestTitle').textContent = P().t('forestTitle', { name: forestName() });

            const season = P().effectiveSeason();
            if (stage) {
                stage.className = `forest-ground-stage season-${season}`;
            }

            const allSessions = getParsedSessions();
            const isTotal = forestScope === 'total';

            const [y, mo, d] = selectedKey.split('-').map(Number);
            const dayDateObj = new Date(y, mo - 1, d);
            const formattedDay = dayDateObj.toLocaleDateString(locale(), {
                weekday: 'short',
                month: 'short',
                day: 'numeric'
            });

            const dayItems = allSessions.filter(item => item._key === selectedKey);
            const activeItems = isTotal ? allSessions : dayItems;

            const totalMinutes = activeItems.reduce((sum, item) => sum + item.minutes, 0);
            const sessionCount = activeItems.length;

            document.getElementById('forestScopeFocusTime').textContent = formatDurationLang(totalMinutes);
            document.getElementById('forestScopeSessionCount').textContent = formatSessionsCount(sessionCount);
            document.getElementById('forestScopeLabel').textContent = isTotal
                ? (isMy() ? `အချိန်အားလုံး • ${formatTreesCount(sessionCount)}` : `All time • ${formatTreesCount(sessionCount)}`)
                : (selectedKey === todayDateKey
                    ? (isMy() ? `ယနေ့ (${formattedDay})` : `Today (${formattedDay})`)
                    : formattedDay);

            if (!activeItems.length) {
                const emptyText = isTotal
                    ? P().t('noTrees')
                    : `${P().t('noTrees')} (${formattedDay})`;
                grid.innerHTML = `<div class="forest-empty">🌱 ${emptyText}</div>`;
                return;
            }

            grid.innerHTML = activeItems.map((h, idx) => {
                const datePart = isTotal
                    ? `${h._d.toLocaleDateString(locale(), { month: 'short', day: 'numeric' })} • `
                    : '';
                const timePart = h._d.toLocaleTimeString(locale(), {
                    hour: 'numeric',
                    minute: '2-digit'
                });
                const tip = `${datePart}${P().t('tipFmt', { dur: P().dur(h.minutes), time: timePart })}`;
                const minLabel = formatMinBadge(h.minutes);

                return `
                    <div class="tree-plot-item"
                         tabindex="0"
                         aria-label="${tip}"
                         style="animation-delay: ${Math.min(idx * 25, 400)}ms">
                        ${Art.tree(season, 1)}
                        <span class="tree-min-badge">${minLabel}</span>
                    </div>
                `;
            }).join('');
        }

        function renderProfileCalendar() {
            const grid = document.getElementById('calGrid');
            if (!grid || !P()) return;
            const y = calMonth.getFullYear(), m = calMonth.getMonth();
            document.getElementById('calMonthLabel').textContent = calMonth.toLocaleDateString(locale(), {
                month: 'long',
                year: 'numeric'
            });
            const data = sessionsByDay();
            const first = new Date(y, m, 1).getDay(), total = new Date(y, m + 1, 0).getDate();
            let html = '';
            for (let i = 0; i < first; i++) html += '<div class="cal-cell blank"></div>';
            for (let day = 1; day <= total; day++) {
                const k = `${y}-${pad(m + 1)}-${pad(day)}`;
                const info = data[k];
                const cls = 'cal-cell' + (k === selectedKey ? ' sel' : '') + (k === todayDateKey ? ' today' : '');
                const heat = info ? Math.min(info.min / 120, 1).toFixed(2) : 0;
                const tip = info ? `${P().dur(info.min)} • ${P().t('trees', { n: info.items.length })}` : '';
                html += `<div class="${cls}" style="--heat:${heat}" data-key="${k}" role="button" tabindex="0" title="${tip}">
                    <div class="cal-top"><span class="cal-num">${day}</span></div>
                    ${info ? `<div class="cal-min">${compact(info.min)}</div>` : ''}</div>`;
            }
            grid.innerHTML = html;

            if (recordView === 'graph') {
                renderMonthGraph();
            }
        }

        function renderMonthGraph() {
            const barsEl = document.getElementById('monthGraphBars');
            const summaryEl = document.getElementById('monthGraphSummary');
            const peakEl = document.getElementById('monthGraphPeak');
            if (!barsEl) return;

            const y = calMonth.getFullYear();
            const m = calMonth.getMonth();
            const totalDays = new Date(y, m + 1, 0).getDate();
            const dayMap = sessionsByDay();

            let monthTotalMin = 0;
            let peakMin = 0;
            const dayEntries = [];

            for (let day = 1; day <= totalDays; day++) {
                const k = `${y}-${pad(m + 1)}-${pad(day)}`;
                const min = dayMap[k] ? dayMap[k].min : 0;
                monthTotalMin += min;
                if (min > peakMin) peakMin = min;
                dayEntries.push({ day, key: k, min });
            }

            const monthLabel = calMonth.toLocaleDateString(locale(), { month: 'long', year: 'numeric' });
            summaryEl.innerHTML = isMy()
                ? `${monthLabel} စုစုပေါင်း - <strong>${formatDurationLang(monthTotalMin)}</strong>`
                : `${monthLabel} total: <strong>${formatDurationLang(monthTotalMin)}</strong>`;
            peakEl.textContent = isMy()
                ? `အများဆုံးနေ့ - ${peakMin ? formatMinBadge(peakMin) : '၀ မိနစ်'}`
                : `Peak day: ${peakMin ? `${peakMin}m` : '0m'}`;

            const maxScale = Math.max(peakMin, 60);

            barsEl.innerHTML = dayEntries.map(entry => {
                const pct = entry.min > 0 ? Math.max(Math.round((entry.min / maxScale) * 100), 10) : 0;
                const isSelected = entry.key === selectedKey;
                const colClass = [
                    'month-bar-col',
                    entry.min === 0 ? 'empty' : '',
                    isSelected ? 'selected' : ''
                ].filter(Boolean).join(' ');

                return `
                    <div class="${colClass}"
                         data-key="${entry.key}"
                         role="button"
                         tabindex="0"
                         title="${monthLabel.split(' ')[0]} ${entry.day}: ${formatMinBadge(entry.min)}">
                        <span class="month-bar-val">${entry.min > 0 ? formatMinBadge(entry.min) : ''}</span>
                        <div class="month-bar-fill" style="height: ${pct}%;"></div>
                        <span class="month-bar-day">${entry.day}</span>
                    </div>
                `;
            }).join('');
        }

        function selectDay(k) {
            selectedKey = k;
            setForestScope('day');
            renderProfileCalendar();
            renderProfileForest();
            const card = document.getElementById('forestCard');
            if (card && card.getBoundingClientRect().top < 0) {
                card.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }

        function changeCalMonth(delta) {
            calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + delta, 1);
            renderProfileCalendar();
        }

        document.addEventListener('click', (e) => {
            const target = e.target.closest('#calGrid .cal-cell[data-key], #monthGraphBars .month-bar-col[data-key]');
            if (target) selectDay(target.dataset.key);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            const target = e.target.closest && e.target.closest('#calGrid .cal-cell[data-key], #monthGraphBars .month-bar-col[data-key]');
            if (target) {
                e.preventDefault();
                selectDay(target.dataset.key);
            }
        });

        function updateDashboard() {
            loadUserData();
            applyNewFeatureLanguage();
            renderProfileForest();
            renderProfileCalendar();
        }

        window.addEventListener('prefschange', updateDashboard);

        document.addEventListener('DOMContentLoaded', () => {
            updateDashboard();

            window.addEventListener('storage', (event) => {
                if (event.key === 'study_focus_history') {
                    updateDashboard();
                }
            });
        });
    
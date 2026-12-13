
    // ==========================================
    // 1. HEADER AVATAR + FILE STORAGE
    // ==========================================
    function syncShellAvatar() {
        const el = document.getElementById('userAvatar');
        if (!el) return;
        let user = null;
        try { user = JSON.parse(localStorage.getItem('currentUser')); } catch (e) { }
        const name = (user && (user.name || user.username)) || localStorage.getItem('profile_name') || '';
        el.textContent = localStorage.getItem('is_guest') === 'true' ? 'G' : (name ? name.charAt(0).toUpperCase() : 'U');
    }
    window.addEventListener('storage', (e) => { if (['currentUser', 'profile_name', 'is_guest'].includes(e.key)) syncShellAvatar(); });

    // Files are kept in IndexedDB (real file storage), so they still open after a reload.
    // localStorage only keeps a small record: id, name, type, size.
    const FileDB = (() => {
        let dbp = null;
        function open() {
            if (!dbp) dbp = new Promise((resolve, reject) => {
                const req = indexedDB.open('study_files', 1);
                req.onupgradeneeded = () => req.result.createObjectStore('files');
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            });
            return dbp;
        }
        async function run(mode, fn) {
            const db = await open();
            return new Promise((resolve, reject) => {
                const t = db.transaction('files', mode);
                const req = fn(t.objectStore('files'));
                t.oncomplete = () => resolve(req ? req.result : undefined);
                t.onerror = () => reject(t.error);
                t.onabort = () => reject(t.error);
            });
        }
        return {
            put: (id, blob) => run('readwrite', s => s.put(blob, id)),
            get: (id) => run('readonly', s => s.get(id)),
            del: (id) => run('readwrite', s => s.delete(id))
        };
    })();

    // ==========================================
    // 2. COURSE MANAGEMENT (ဘာသာရပ်များ စီမံခန့်ခွဲခြင်း)
    // ==========================================

    // LocalStorage ထဲတွင် Course Data မရှိသေးပါက အသုံးပြုရန် Default Course List[cite: 1]
    const defaultCourses = (window.isGuestMode && window.isGuestMode()) ? [] : [
        { id: 1, name: 'Computer Science', color: '#0284C7', notes: '<h3>Data Structures</h3><p>Focus on binary search trees.</p>', files: [] },
        { id: 2, name: 'Japanese', color: '#10B981', notes: '<h3>Kanji Practice</h3><p>Review N4 vocabulary.</p>', files: [] },
        { id: 3, name: 'Databases', color: '#F59E0B', notes: '<h3>Transactions</h3><p>Locking mechanisms & ACID rules.</p>', files: [] }
    ];

    // LocalStorage မှ 'study_courses' ကို ဆွဲယူပါသည်၊ Data မရှိပါက defaultCourses ကို သုံးပါမည်[cite: 1]
    let courseData = JSON.parse(localStorage.getItem('study_courses')) || defaultCourses;
    
    // လက်ရှိ ရွေးချယ်ထားသော Course ID (မရှိပါက ပထမဆုံး Course ကို Active အဖြစ် ထားပါမည်)[cite: 1]
    let activeCourseId = courseData.length > 0 ? courseData[0].id : 1;
    
    // Auto Save အတွက် ခေတ္တ စောင့်ဆိုင်းပေးမည့် Timer Variable[cite: 1]
    let autoSaveTimer = null;
    let courseSearch = '';
    let savedRange = null;     // remembers the cursor position inside the note editor
    let noteImageUrls = [];    // temporary URLs for images shown in the note


    // Course Data များကို LocalStorage ထဲသို့ Save လုပ်ပေးသည့် Helper Function[cite: 1]
    function saveCoursesToStorage() {
        try {
            localStorage.setItem('study_courses', JSON.stringify(courseData));
            return true;
        } catch (err) {
            console.error(err);
            alert('Your browser storage is full, so the latest changes could not be saved. Try removing old notes with pasted pictures.');
            return false;
        }
    }

    // Sidebar တွင် Course List များကို Render လုပ်ပြီး HTML သို့ ထည့်သွင်းပေးသည့် Function[cite: 1]
    function renderCourses(listOnly = false) {
        const list = document.getElementById('courseList');
        if (!list) return;
        list.innerHTML = ''; // အဟောင်းများကို ရှင်းထုတ်ပါသည်[cite: 1]
        
        // Course တစ်ခုချင်းစီအတွက် HTML Element ပြုလုပ်ပြီး List ထဲ ထည့်ပါသည်[cite: 1]
        const q = courseSearch.trim().toLowerCase();
        const visible = q ? courseData.filter(c => c.name.toLowerCase().includes(q)) : courseData;

        visible.forEach(c => {
            const item = document.createElement('div');
            item.className = `course-item ${c.id === activeCourseId ? 'active' : ''}`;
            item.onclick = () => selectCourse(c.id); // နှိပ်လိုက်ပါက ၎င်း Course ကို ရွေးပါမည်[cite: 1]
            item.innerHTML = `
                <span class="course-badge" style="background-color: ${c.color}"></span>
                <span class="course-name">${escapeHTML(c.name)}</span>
                <button type="button" class="course-del" title="Delete course" aria-label="Delete course" onclick="deleteCourse(event, ${c.id})">✕</button>
            `;
            list.appendChild(item);
        });

        if (courseData.length === 0) {
            list.innerHTML = '<div class="subtext" style="padding: 8px;">No courses yet. Tap “+ Add Course” to create one.</div>';
        } else if (visible.length === 0) {
            list.innerHTML = `<div class="subtext" style="padding: 8px;">No course matches “${escapeHTML(courseSearch)}”.</div>`;
        }

        const clr = document.getElementById('courseSearchClear');
        if (clr) clr.style.display = courseSearch ? 'flex' : 'none';

        if (!listOnly) loadCourseData();
    }

    // ---- Course search ----
    function onCourseSearch(value) {
        courseSearch = value;
        renderCourses(true); // only redraw the list so notes being typed are not touched
    }
    function clearCourseSearch() {
        courseSearch = '';
        const input = document.getElementById('courseSearchInput');
        if (input) { input.value = ''; input.focus(); }
        renderCourses(true);
    }
    function selectFirstMatch() {
        const q = courseSearch.trim().toLowerCase();
        const first = courseData.find(c => c.name.toLowerCase().includes(q));
        if (first) selectCourse(first.id);
    }

    // Course တစ်ခုကို Click နှိပ်လိုက်သည့်အခါ ၎င်း၏ ID ကို Active ပြောင်းပြီး Sidebar ကို ပြန်ဆွဲပေးသည်[cite: 1]
    function selectCourse(id) {
        activeCourseId = id;
        renderCourses();
    }

    // Delete a course together with its files, notes and tasks
    async function deleteCourse(e, id) {
        e.stopPropagation();
        const course = courseData.find(c => c.id === id);
        if (!course) return;
        const nFiles = (course.files || []).filter(f => f.id).length;
        if (!(await appConfirm(`Delete "${course.name}"?\n\nThis also deletes its notes, ${nFiles} uploaded file(s) and its tasks. This can't be undone.`))) return;

        for (const f of course.files || []) { if (f.id) await FileDB.del(f.id).catch(() => { }); }
        for (const m of (course.notes || '').matchAll(/data-img-id="([\w]+)"/g)) { await FileDB.del(m[1]).catch(() => { }); }

        // remove tasks tagged with this course (unless another course has the same name)
        if (!courseData.some(c => c.id !== id && c.name === course.name)) {
            try {
                const all = JSON.parse(localStorage.getItem('study_todos')) || [];
                localStorage.setItem('study_todos', JSON.stringify(all.filter(t => t.course !== course.name)));
            } catch (err) { }
        }

        courseData = courseData.filter(c => c.id !== id);
        if (activeCourseId === id) activeCourseId = courseData.length ? courseData[0].id : null;
        saveCoursesToStorage();
        renderCourses();
    }

    // Active ဖြစ်နေသော Course ၏ နာမည်၊ အရောင် နှင့် ရေးထားသော Note များကို Workspace ပေါ်တွင် ဖော်ပြပေးခြင်း[cite: 1]
    function loadCourseData() {
        const course = courseData.find(c => c.id === activeCourseId);
        if (!course) {
            // No course selected (e.g. all deleted): show an empty workspace
            const n = document.getElementById('currentCourseName'); if (n) n.textContent = 'No course yet';
            const col = document.getElementById('currentCourseColor'); if (col) col.style.backgroundColor = 'transparent';
            const ed = document.getElementById('noteEditor'); if (ed) ed.innerHTML = '<p>Add a course to start taking notes…</p>';
            const tl = document.getElementById('courseTodoList'); if (tl) tl.innerHTML = '';
            const fl = document.getElementById('courseFileList'); if (fl) fl.innerHTML = '<li class="subtext" style="padding: 6px;">Add a course to upload files.</li>';
            return;
        }

        const nameEl = document.getElementById('currentCourseName');
        const colorEl = document.getElementById('currentCourseColor');
        const editorEl = document.getElementById('noteEditor');

        if (nameEl) nameEl.textContent = course.name; // နာမည်ပြောင်းခြင်း[cite: 1]
        if (colorEl) colorEl.style.backgroundColor = course.color; // အရောင်ပြောင်းခြင်း[cite: 1]
        if (editorEl) { editorEl.innerHTML = course.notes || '<p>Start taking notes...</p>'; hydrateNoteImages(editorEl); }

        // ၎င်း Course နှင့် သက်ဆိုင်သော Todo နှင့် File များကိုပါ Render လုပ်ပါသည်[cite: 1]
        renderCourseTodos();
        renderFiles();
    }

    // Textbook & Materials Tab နှင့် Lecture Notes Tab တို့အကြား ကူးပြောင်းပေးသည့် Function[cite: 1]
    function switchTab(tabName) {
        const btnTextbook = document.getElementById('tabTextbookBtn');
        const btnNotes = document.getElementById('tabNotesBtn');
        const tabTextbook = document.getElementById('tabTextbook');
        const tabNotes = document.getElementById('tabNotes');
        const btnTodo = document.getElementById('tabTodoBtn'); const tabTodo = document.getElementById('tabTodo');
        if (btnTodo) btnTodo.classList.toggle('active', tabName === 'todo'); if (tabTodo) tabTodo.classList.toggle('active', tabName === 'todo');

        // ရွေးချယ်လိုက်သော Tab ကို active Class ပေးပြီး မလိုအပ်သော Tab မှ active Class ကို ဖြုတ်ပါသည်[cite: 1]
        if (btnTextbook) btnTextbook.classList.toggle('active', tabName === 'textbook');
        if (btnNotes) btnNotes.classList.toggle('active', tabName === 'notes');
        if (tabTextbook) tabTextbook.classList.toggle('active', tabName === 'textbook');
        if (tabNotes) tabNotes.classList.toggle('active', tabName === 'notes');
    }

    // ==========================================
    // 3. TO-DO LIST MANAGEMENT (လုပ်ဆောင်ရန် စာရင်းများ)
    // ==========================================

    // လက်ရှိ Active ဖြစ်နေသော Course နှင့် သက်ဆိုင်သည့် To-Do Task များကိုသာ စစ်ထုတ်ပြသခြင်း[cite: 1]
    function renderCourseTodos() {
        const course = courseData.find(c => c.id === activeCourseId);
        const list = document.getElementById('courseTodoList');
        if (!list || !course) return;
        list.innerHTML = '';
        
        // LocalStorage မှ All Todos ကို ယူပြီး လက်ရှိ Course နာမည်နှင့် တူသည်များကို Filter လုပ်ပါသည်[cite: 1]
        const allTodos = JSON.parse(localStorage.getItem('study_todos')) || [];
        const courseTodos = allTodos.filter(t => t.course === course.name);
        
        // စစ်ထုတ်ထားသော Todo များကို HTML List Item အဖြစ် တည်ဆောက်ပါသည်[cite: 1]
        courseTodos.forEach(t => {
            const li = document.createElement('li');
            li.className = 'todo-item';
            li.innerHTML = `
                <div style="display: flex; align-items: center; gap: 8px; width: 100%;">
                    <input type="checkbox" ${t.completed ? 'checked' : ''} onchange="toggleGlobalTodo(${t.id})">
                    <span style="${t.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${escapeHTML(t.task)}</span>
                </div>
                <button class="delete-btn" onclick="removeGlobalTodo(${t.id})">✕</button>
            `;
            list.appendChild(li);
        });
    }

    // To-Do Task သစ် ထည့်သွင်းသည့် Form Submit Listener[cite: 1]
    const courseTodoForm = document.getElementById('courseTodoForm');
    if (courseTodoForm) {
        courseTodoForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Page ကို Reload မဖြစ်အောင် တားဆီးပါသည်[cite: 1]
            const input = document.getElementById('courseTodoInput');
            const course = courseData.find(c => c.id === activeCourseId);
            
            // Input တွင် စာသားရှိပါက Data သစ်ကို Object အဖြစ် တည်ဆောက်ပြီး LocalStorage သို့ သိမ်းပါသည်[cite: 1]
            if (input && input.value.trim() && course) {
                const allTodos = JSON.parse(localStorage.getItem('study_todos')) || [];
                allTodos.push({
                    id: Date.now(), // ID ကို ချိန်ခွင်သာ အချိန် timestamp ဖြင့် သတ်မှတ်ပါသည်[cite: 1]
                    task: input.value.trim(),
                    course: course.name,
                    color: course.color,
                    completed: false
                });
                
                localStorage.setItem('study_todos', JSON.stringify(allTodos));
                input.value = ''; // Input ကွက်ကို ပြန်လည် ရှင်းထုတ်ပါသည်[cite: 1]
                renderCourseTodos(); // List ကို ပြန်ဆွဲပါသည်[cite: 1]
            }
        });
    }

    // Todo Task တစ်ခု၏ ပြီးစီးမှုအခြေအနေ (Done / Undone) Checkbox ကို ပြောင်းလဲခြင်း[cite: 1]
    function toggleGlobalTodo(id) {
        let allTodos = JSON.parse(localStorage.getItem('study_todos')) || [];
        allTodos = allTodos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
        localStorage.setItem('study_todos', JSON.stringify(allTodos));
        renderCourseTodos();
    }

    // Todo Task ကို Array ထဲမှ ဖျက်ထုတ်ခြင်း[cite: 1]
    function removeGlobalTodo(id) {
        let allTodos = JSON.parse(localStorage.getItem('study_todos')) || [];
        allTodos = allTodos.filter(t => t.id !== id);
        localStorage.setItem('study_todos', JSON.stringify(allTodos));
        renderCourseTodos();
    }

    // ==========================================
    // 4. FILE UPLOADER & VIEWER
    // ==========================================

    function fileKind(f) {
        const t = (f.type || '').toLowerCase(), n = (f.name || '').toLowerCase();
        if (n.endsWith('.docx') || t.includes('wordprocessingml')) return 'docx';
        if (n.endsWith('.html') || n.endsWith('.htm') || t === 'text/html') return 'html';
        if (t.startsWith('image/')) return 'image';
        if (t === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
        if (t.startsWith('video/')) return 'video';
        if (t.startsWith('audio/')) return 'audio';
        if (t.startsWith('text/') || /\.(txt|md|csv|json|log)$/.test(n)) return 'text';
        return 'other';
    }
    const FILE_ICONS = { html: '🌐', docx: '📘', image: '🖼️', pdf: '📕', video: '🎬', audio: '🎧', text: '📄', other: '📎' };
    const FILE_LABELS = { html: 'Web page', docx: 'Word', image: 'Image', pdf: 'PDF', video: 'Video', audio: 'Audio', text: 'Text', other: 'File' };

    function fmtSize(b) {
        if (!b && b !== 0) return '';
        if (b < 1024) return b + ' B';
        if (b < 1048576) return (b / 1024).toFixed(0) + ' KB';
        return (b / 1048576).toFixed(1) + ' MB';
    }

    function renderFiles() {
        const course = courseData.find(c => c.id === activeCourseId);
        const list = document.getElementById('courseFileList');
        if (!list || !course) return;
        list.innerHTML = '';

        if (!course.files || course.files.length === 0) {
            list.innerHTML = '<li class="subtext" style="padding: 6px;">No files uploaded yet.</li>';
            return;
        }

        course.files.forEach((fileObj, index) => {
            const li = document.createElement('li');
            li.className = 'file-item';

            // Old uploads only have a temporary link that no longer works after a reload
            if (!fileObj.id) {
                li.innerHTML = `
                    <div class="file-main legacy">
                        <span class="file-icon">⚠️</span>
                        <span class="file-text"><span class="file-name">${escapeHTML(fileObj.name)}</span>
                        <span class="file-meta">Old upload expired — please upload it again</span></span>
                    </div>
                    <div class="file-actions"><button class="icon-btn danger" title="Remove" onclick="removeFile(event, ${index})">✕</button></div>`;
                list.appendChild(li);
                return;
            }

            const kind = fileKind(fileObj);
            li.innerHTML = `
                <button type="button" class="file-main" onclick="openFilePreview(${index})">
                    <span class="file-icon">${FILE_ICONS[kind]}</span>
                    <span class="file-text">
                        <span class="file-name">${escapeHTML(fileObj.name)}</span>
                        <span class="file-meta">${FILE_LABELS[kind]}${fileObj.size ? ' · ' + fmtSize(fileObj.size) : ''} · Tap to open</span>
                    </span>
                    <span class="file-open">Open ↗</span>
                </button>
                <div class="file-actions">
                    <button type="button" class="icon-btn" title="Download" aria-label="Download" onclick="downloadFile(event, ${index})">⬇</button>
                    <button type="button" class="icon-btn danger" title="Remove" aria-label="Remove" onclick="removeFile(event, ${index})">✕</button>
                </div>`;
            list.appendChild(li);
        });
    }

    async function addFiles(fileList) {
        const course = courseData.find(c => c.id === activeCourseId);
        if (!course || !fileList || !fileList.length) return;
        if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });

        for (const file of fileList) {
            const id = 'f' + Date.now() + Math.random().toString(36).slice(2, 7);
            try {
                await FileDB.put(id, file);
                course.files.push({ id, name: file.name, type: file.type, size: file.size });
            } catch (err) {
                console.error(err);
                alert(`Could not save "${file.name}". Your browser storage may be full.`);
            }
        }
        saveCoursesToStorage();
        renderFiles();
    }

    function handleFileUpload(e) {
        addFiles(e.target.files).then(() => { e.target.value = ''; });
    }

    // Drag & drop onto the upload box
    (function initDropZone() {
        const zone = document.getElementById('dropZone');
        if (!zone) return;
        ['dragenter', 'dragover'].forEach(ev => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('dragging'); }));
        ['dragleave', 'drop'].forEach(ev => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove('dragging'); }));
        zone.addEventListener('drop', (e) => addFiles(e.dataTransfer.files));
        zone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); document.getElementById('fileUploadInput').click(); } });
    })();

    // Word (.docx) reader — loaded only when a Word file is opened (needs internet the first time)
    function loadMammoth() {
        return new Promise((resolve, reject) => {
            if (window.mammoth) return resolve();
            const s = document.createElement('script');
            s.src = 'https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js';
            s.onload = () => resolve();
            s.onerror = () => reject(new Error('Could not load the Word reader'));
            document.head.appendChild(s);
        });
    }

    // ---- In-system viewer ----
    let viewerUrl = null;

    async function openFilePreview(index) {
        const course = courseData.find(c => c.id === activeCourseId);
        const f = course && course.files[index];
        if (!f || !f.id) return;

        let blob;
        try { blob = await FileDB.get(f.id); } catch (err) { console.error(err); }
        if (!blob) { alert('This file is no longer stored in the browser. Please upload it again.'); return; }

        hideViewer();
        viewerUrl = URL.createObjectURL(blob);
        const kind = fileKind(f);
        const body = document.getElementById('viewerBody');
        body.innerHTML = '';

        document.getElementById('viewerTitle').textContent = f.name;
        const newTab = document.getElementById('viewerNewTab');
        const dl = document.getElementById('viewerDownload');
        newTab.href = viewerUrl;
        dl.href = viewerUrl;
        dl.setAttribute('download', f.name);

        if (kind === 'image') {
            const img = document.createElement('img'); img.src = viewerUrl; img.alt = f.name; body.appendChild(img);
        } else if (kind === 'pdf') {
            const fr = document.createElement('iframe'); fr.src = viewerUrl; fr.title = f.name; body.appendChild(fr);
        } else if (kind === 'html') {
            const fr = document.createElement('iframe'); fr.setAttribute('sandbox', ''); fr.src = viewerUrl; fr.title = f.name; body.appendChild(fr);
        } else if (kind === 'docx') {
            const myUrl = viewerUrl;
            body.innerHTML = '<div class="viewer-fallback"><div style="font-size:2.5rem">📘</div><p class="subtext">Opening Word document…</p></div>';
            try {
                await loadMammoth();
                const result = await window.mammoth.convertToHtml({ arrayBuffer: await blob.arrayBuffer() });
                if (viewerUrl !== myUrl) return; // closed while loading
                const page = document.createElement('div');
                page.className = 'viewer-doc';
                page.innerHTML = result.value || '<p>(This document is empty.)</p>';
                body.innerHTML = '';
                body.appendChild(page);
            } catch (err) {
                console.error(err);
                if (viewerUrl !== myUrl) return;
                body.innerHTML = `<div class="viewer-fallback"><div style="font-size:3rem">📘</div>
                    <p><strong>${escapeHTML(f.name)}</strong></p>
                    <p class="subtext">Couldn't open this Word file here (check your internet connection). Use Download to open it in Word.</p></div>`;
            }
        } else if (kind === 'video') {
            const v = document.createElement('video'); v.src = viewerUrl; v.controls = true; v.playsInline = true; body.appendChild(v);
        } else if (kind === 'audio') {
            const au = document.createElement('audio'); au.src = viewerUrl; au.controls = true; body.appendChild(au);
        } else if (kind === 'text') {
            const pre = document.createElement('pre'); pre.className = 'viewer-text';
            pre.textContent = await blob.text(); body.appendChild(pre);
        } else {
            body.innerHTML = `<div class="viewer-fallback"><div style="font-size:3rem">📎</div>
                <p><strong>${escapeHTML(f.name)}</strong></p>
                <p class="subtext">This file type can't be previewed in the browser. Use Download to open it in another app.</p></div>`;
        }

        const v = document.getElementById('fileViewer');
        v.classList.add('active');
        v.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        viewerOpen = true;
        try { history.pushState({ viewer: true }, ''); } catch (err) { }
    }

    let viewerOpen = false;

    // Closes the viewer. If it was opened with a history entry, step back so the phone's Back button stays in sync.
    function closeFileViewer() {
        if (viewerOpen && history.state && history.state.viewer) { history.back(); return; }
        hideViewer();
    }

    function hideViewer() {
        viewerOpen = false;
        const v = document.getElementById('fileViewer');
        if (v) { v.classList.remove('active'); v.setAttribute('aria-hidden', 'true'); }
        const body = document.getElementById('viewerBody');
        if (body) body.innerHTML = '';
        if (viewerUrl) { URL.revokeObjectURL(viewerUrl); viewerUrl = null; }
        document.body.style.overflow = '';
    }

    // Phone/browser Back button or swipe-back closes the viewer instead of leaving the page
    window.addEventListener('popstate', () => { if (viewerOpen) hideViewer(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && viewerOpen) closeFileViewer(); });

    async function downloadFile(e, index) {
        e.stopPropagation();
        const course = courseData.find(c => c.id === activeCourseId);
        const f = course && course.files[index];
        if (!f || !f.id) return;
        const blob = await FileDB.get(f.id).catch(() => null);
        if (!blob) { alert('This file is no longer stored in the browser. Please upload it again.'); return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = f.name;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
    }

    async function removeFile(e, index) {
        e.stopPropagation();
        const course = courseData.find(c => c.id === activeCourseId);
        if (!course) return;
        const f = course.files[index];
        if (!(await appConfirm(`Remove "${f.name}" from this course?`))) return;
        if (f.id) FileDB.del(f.id).catch(() => { });
        course.files.splice(index, 1);
        saveCoursesToStorage();
        renderFiles();
    }

    // ==========================================
    // 5. RICH TEXT EDITOR & AUTO-SAVE (စာပြင်စနစ်နှင့် အလိုအလျောက် သိမ်းဆည်းစနစ်)
    // ==========================================

    // Editor ၏ Toolbar ခလုတ်များ (Bold, Italic, Color) ကို အလုပ်လုပ်စေသည့် Function[cite: 1]
    function formatDoc(cmd, value = null) {
        const ed = document.getElementById('noteEditor');
        if (!ed) return;
        ed.focus();
        // the colour picker / size menu takes focus away, so put the selection back first
        if (savedRange && ed.contains(savedRange.commonAncestorContainer)) {
            const s = window.getSelection(); s.removeAllRanges(); s.addRange(savedRange);
        }
        try { document.execCommand('styleWithCSS', false, true); } catch (e) { }
        document.execCommand(cmd, false, value);
        triggerAutoSave();
    }

    // Save the note as a web page (.html): keeps bold, colours, lists and the pictures (embedded in the file)
    function blobToDataURL(blob) {
        return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
    }
    async function downloadNotesAsDocx() {
        const course = courseData.find(c => c.id === activeCourseId);
        const editor = document.getElementById('noteEditor');
        if (!editor) return;
        if (!(editor.innerText || '').trim() && !editor.querySelector('img')) { alert('Your notes are empty!'); return; }
        if (typeof window.buildDocxBlob !== 'function') { alert('Word export is not ready. Please refresh the page and try again.'); return; }
        const title = course ? course.name : 'Lecture';
        try {
            const blob = await window.buildDocxBlob(editor, title, async (img) => {
                const id = img.dataset && img.dataset.imgId;
                return id ? await FileDB.get(id) : null;
            });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = title.replace(/[\\/:*?"<>|]+/g, '_') + '_Notes.docx';
            document.body.appendChild(a); a.click(); document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        } catch (err) {
            console.error(err);
            alert('Could not create the Word file. Please use Save note instead.');
        }
    }

    async function downloadNotesAsHtml() {
        const course = courseData.find(c => c.id === activeCourseId);
        const editor = document.getElementById('noteEditor');
        if (!editor) return;
        if (!(editor.innerText || '').trim() && !editor.querySelector('img')) { alert('Your notes are empty!'); return; }
        const clone = editor.cloneNode(true);
        for (const img of clone.querySelectorAll('img[data-img-id]')) {
            let ok = false;
            try { const b = await FileDB.get(img.dataset.imgId); if (b) { img.src = await blobToDataURL(b); ok = true; } } catch (e) { console.error(e); }
            if (!ok) { try { img.src = await blobToDataURL(await (await fetch(img.src)).blob()); ok = true; } catch (e) { } }
            if (!ok) { const m = document.createElement('em'); m.textContent = '[picture could not be saved]'; img.replaceWith(m); continue; }
            img.removeAttribute('data-img-id');
        }
        for (const img of clone.querySelectorAll('img[src^="blob:"]')) {
            try { img.src = await blobToDataURL(await (await fetch(img.src)).blob()); } catch (e) { const m = document.createElement('em'); m.textContent = '[picture could not be saved]'; img.replaceWith(m); }
        }
        const title = course ? course.name : 'Lecture';
        const page = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
            '<title>' + escapeHTML(title) + ' - Notes<\/title><style>body{max-width:820px;margin:32px auto;padding:0 18px;font:16px/1.65 Georgia,"Times New Roman",serif;color:#0f172a;background:#fff}' +
            'img{max-width:100%;height:auto;border-radius:8px}h1,h2,h3{font-family:Arial,sans-serif;line-height:1.25}<\/style><\/head><body><h1>' + escapeHTML(title) + '<\/h1>' + clone.innerHTML + '<\/body><\/html>';
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([page], { type: 'text/html;charset=utf-8' }));
        a.download = title.replace(/[\\/:*?"<>|]+/g, '_') + '_Notes.html';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }

    // ---- Pictures in notes ----
    // Pictures are shrunk and kept in the browser's file storage (IndexedDB).
    // The note itself only keeps a small marker (data-img-id), so it never runs out of space.

    // Remember where the cursor was, because clicking the Image button makes the editor lose it
    document.addEventListener('selectionchange', () => {
        const ed = document.getElementById('noteEditor');
        const sel = window.getSelection();
        if (ed && sel.rangeCount && ed.contains(sel.getRangeAt(0).commonAncestorContainer)) savedRange = sel.getRangeAt(0).cloneRange();
    });

    function compressImage(file, maxDim = 1600, quality = 0.85) {
        return new Promise((resolve) => {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
                const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
                const c = document.createElement('canvas');
                c.width = w; c.height = h;
                const ctx = c.getContext('2d');
                ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
                ctx.drawImage(img, 0, 0, w, h);
                URL.revokeObjectURL(url);
                c.toBlob(b => resolve(b || file), 'image/jpeg', quality);
            };
            img.onerror = () => { URL.revokeObjectURL(url); resolve(file); }; // can't re-encode: keep the original
            img.src = url;
        });
    }

    async function addNoteImage(file) {
        const editor = document.getElementById('noteEditor');
        if (!editor || !file || !file.type.startsWith('image/')) return;
        const course = courseData.find(c => c.id === activeCourseId);
        if (!course) { alert('Add or select a course first.'); return; }

        try {
            const blob = file.type === 'image/svg+xml' || file.type === 'image/gif' ? file : await compressImage(file);
            const id = 'n' + Date.now() + Math.random().toString(36).slice(2, 7);
            await FileDB.put(id, blob);
            const url = URL.createObjectURL(blob);
            noteImageUrls.push(url);

            editor.focus();
            const sel = window.getSelection();
            sel.removeAllRanges();
            if (savedRange && editor.contains(savedRange.commonAncestorContainer)) {
                sel.addRange(savedRange);
            } else {
                const r = document.createRange();
                r.selectNodeContents(editor); r.collapse(false); // no cursor yet: add at the end
                sel.addRange(r);
            }
            document.execCommand('insertHTML', false, `<img data-img-id="${id}" src="${url}" alt="Note picture"><br>`);
            triggerAutoSave();
        } catch (err) {
            console.error(err);
            alert('Could not add this picture. Please try another one.');
        }
    }

    function insertEditorImage(e) {
        const files = Array.from(e.target.files || []);
        (async () => { for (const f of files) await addNoteImage(f); e.target.value = ''; })();
    }

    // Show stored pictures again when a note is opened
    function hydrateNoteImages(editor) {
        noteImageUrls.forEach(u => URL.revokeObjectURL(u));
        noteImageUrls = [];
        editor.querySelectorAll('img[data-img-id]').forEach(img => {
            FileDB.get(img.dataset.imgId).then(blob => {
                if (!blob) return;
                const u = URL.createObjectURL(blob);
                noteImageUrls.push(u);
                img.src = u;
            }).catch(() => { });
        });
    }

    // Note HTML without the temporary picture URLs
    function serializeNotes(editor) {
        const clone = editor.cloneNode(true);
        clone.querySelectorAll('img[data-img-id]').forEach(img => img.removeAttribute('src'));
        return clone.innerHTML;
    }

    // Pictures are not added to notes (existing ones still show); pasted / dropped pictures are ignored
    (function initEditorMedia() {
        const ed = document.getElementById('noteEditor');
        if (!ed) return;
        ed.addEventListener('paste', (e) => {
            const cd = e.clipboardData;
            const hasImg = cd && Array.from(cd.files || []).some(x => x.type.startsWith('image/'));
            if (hasImg && !cd.getData('text/plain')) e.preventDefault();      // picture only: ignore
            setTimeout(() => { ed.querySelectorAll('img:not([data-img-id])').forEach(i => i.remove()); }, 0);   // picture inside pasted text: drop it
        });
        ed.addEventListener('dragover', (e) => { if (e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files')) e.preventDefault(); });
        ed.addEventListener('drop', (e) => {
            if (Array.from((e.dataTransfer && e.dataTransfer.files) || []).some(x => x.type.startsWith('image/'))) e.preventDefault();
        });
    })();

    // ရေးထားသော Note များကို တိုက်ရိုက် .txt ဖိုင်အဖြစ် Download ရယူပေးသည့် Function[cite: 1]
    function downloadNotesAsTxt() {
        const course = courseData.find(c => c.id === activeCourseId);
        const editor = document.getElementById('noteEditor');
        if (!editor) return;
        
        // Editor ထဲမှ စာသား သန့်သန့် (HTML Tag များမပါသော စာသား) ကို ယူပါသည်[cite: 1]
        let plainText = editor.innerText || editor.textContent;

        if (!plainText.trim()) {
            alert("Your notes are empty!"); // စာမရှိပါက အကြောင်းကြားစာ ပြပါမည်[cite: 1]
            return;
        }

        // Text Blob ဖန်တီးပြီး Anchor tag မှတစ်ဆင့် Download ခိုင်းပါသည်[cite: 1]
        const blob = new Blob([plainText], { type: 'text/plain;charset=utf-8' });
        const downloadLink = document.createElement('a');
        const fileName = `${course ? course.name : 'Lecture'}_Notes.txt`;
        
        downloadLink.href = URL.createObjectURL(blob);
        downloadLink.download = fileName;
        
        document.body.appendChild(downloadLink);
        downloadLink.click(); // Download စတင်စေပါသည်[cite: 1]
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(downloadLink.href); // Memory ရှင်းထုတ်ပါသည်[cite: 1]
    }

    // စာရိုက်နေစဉ် နောက်ကွယ်မှ အလိုအလျောက် (0.8 စက္ကန့်ကြာလျှင်) Auto-save လုပ်ပေးသည့် Logic[cite: 1]
    function triggerAutoSave() {
        const status = document.getElementById('saveStatus');
        if (status) {
            status.textContent = 'Saving...';
            status.style.color = '#F59E0B'; // အဝါရောင် အခြေအနေ ပြပါမည်[cite: 1]
        }
        
        // စာဆက်တိုက် ရိုက်နေပါက ယခင် Timer ကို ဖျက်ပြီး 0.8 စက္ကန့် ပြန်စောင့်ပါသည် (Debounce technique)[cite: 1]
        clearTimeout(autoSaveTimer);
        autoSaveTimer = setTimeout(() => {
            const course = courseData.find(c => c.id === activeCourseId);
            const editor = document.getElementById('noteEditor');
            if (course && editor) {
                course.notes = serializeNotes(editor); // Note HTML ကို သိမ်းဆည်းပါသည်[cite: 1]
                saveCoursesToStorage();
            }
            if (status) {
                status.textContent = 'Auto-saved';
                status.style.color = 'var(--text-muted)'; // သိမ်းပြီးပါက ပုံမှန်အရောင် ပြောင်းပါမည်[cite: 1]
            }
        }, 800); // 800ms = 0.8 စက္ကန့်[cite: 1]
    }

    // ==========================================
    // 6. MODAL CONTROLS (Course သစ် ထည့်သည့် Pop-up)
    // ==========================================

    // Course အသစ်ထည့်သည့် Modal Pop-up ကို ဖွင့်ပေးခြင်း[cite: 1]
    function openCourseModal() { 
        const modal = document.getElementById('courseModal');
        if (modal) modal.classList.add('active'); 
    }
    
    // Course အသစ်ထည့်သည့် Modal Pop-up ကို ပိတ်ပေးခြင်း[cite: 1]
    function closeCourseModal() { 
        const modal = document.getElementById('courseModal');
        if (modal) modal.classList.remove('active'); 
    }

    // Course အသစ်ဖန်တီးသည့် Form ၏ Submit Event[cite: 1]
    const createCourseForm = document.getElementById('createCourseForm');
    if (createCourseForm) {
        createCourseForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('newCourseName').value;
            const color = document.getElementById('newCourseColor').value;
            
            // Course Object သစ် တည်ဆောက်ပါသည်[cite: 1]
            const newCourse = {
                id: Date.now(),
                name,
                color,
                notes: '<p>Start writing notes here...</p>',
                files: []
            };
            
            courseData.push(newCourse); // Course List ထဲ သို့ ထည့်ပါသည်[cite: 1]
            activeCourseId = newCourse.id; // ထည့်လိုက်သော Course ကို Active အဖြစ် ထားပါမည်[cite: 1]
            saveCoursesToStorage();
            closeCourseModal();
            renderCourses(); // UI ကို ရေးဆွဲ ပေးပါသည်[cite: 1]
        });
    }

    // ==========================================
    // 7. INITIAL EXECUTION (စတင် အလုပ်လုပ်စေခြင်း)
    // ==========================================
    
    // Page စတင် Load ချိန်တွင် အထက်ပါ Function များကို စတင် ခေါ်ယူ အလုပ်လုပ်စေပါသည်[cite: 1]
    syncShellAvatar();
    renderCourses();

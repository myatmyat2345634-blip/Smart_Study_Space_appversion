/* ==========================================
   1. GLOBAL UTILS & UI TOGGLES
   ========================================== */
function toggleProfileDropdown() {
    const dropdown = document.getElementById('profileDropdown');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'flex' ? 'none' : 'flex';
    }
}

// Close dropdown if user clicks anywhere outside of it
window.addEventListener('click', (e) => {
    if (!e.target.closest('#userAvatar') && !e.target.closest('#profileDropdown')) {
        const dropdown = document.getElementById('profileDropdown');
        if (dropdown) dropdown.style.display = 'none';
    }
});


/* ==========================================
   2. UNIFIED TO-DO LIST MANAGEMENT
   ========================================== */
const courses = [
    { id: 'c1', name: 'Computer Science', color: '#0284C7' },
    { id: 'c2', name: 'Mathematics', color: '#E67E22' },
    { id: 'c3', name: 'Physics', color: '#2ECC71' },
    { id: 'c4', name: 'History', color: '#9B59B6' }
];

let defaultTodos = (window.isGuestMode && window.isGuestMode()) ? [] : [
    { id: 1, task: 'Buy notebook for semester', courseId: null, completed: false },
    { id: 2, task: 'Complete Chapter 4 exercise', courseId: 'c2', completed: false }
];

let todos = JSON.parse(localStorage.getItem('study_todos')) || defaultTodos;

function renderTodos() {
    const list = document.getElementById('todoList');
    if (!list) return;

    const storedTodos = localStorage.getItem('study_todos');
    if (storedTodos) {
        todos = JSON.parse(storedTodos);
    }

    list.innerHTML = '';
    todos.forEach(item => {
        let course = null;
        if (item.courseId) {
            course = courses.find(c => c.id === item.courseId);
        } else if (item.course) {
            course = courses.find(c => c.name === item.course) || { name: item.course, color: item.color || '#ccc' };
        }

        const li = document.createElement('li');
        li.className = 'todo-item';
        li.innerHTML = `
            <div class="todo-left">
                <input type="checkbox" ${item.completed ? 'checked' : ''} onchange="toggleTodo(${item.id})">
                ${course ? `<span class="course-badge" style="background-color: ${course.color}">${course.name}</span>` : ''}
                <span class="todo-text ${item.completed ? 'completed' : ''}">${item.task}</span>
            </div>
            <button class="delete-btn" onclick="deleteTodo(${item.id})">✕</button>
        `;
        list.appendChild(li);
    });

    localStorage.setItem('study_todos', JSON.stringify(todos));
}

function initTodoForm() {
    const todoForm = document.getElementById('todoForm');
    if (todoForm) {
        todoForm.replaceWith(todoForm.cloneNode(true));
        const newTodoForm = document.getElementById('todoForm');

        newTodoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const taskInput = document.getElementById('todoTask');
            if (!taskInput || !taskInput.value.trim()) return;

            todos.push({
                id: Date.now(),
                task: taskInput.value.trim(),
                courseId: null,
                completed: false
            });

            localStorage.setItem('study_todos', JSON.stringify(todos));
            taskInput.value = '';
            renderTodos();
        });
    }
}

function toggleTodo(id) {
    todos = todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    localStorage.setItem('study_todos', JSON.stringify(todos));
    renderTodos();
}

function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    localStorage.setItem('study_todos', JSON.stringify(todos));
    renderTodos();
}

window.addEventListener('storage', (e) => {
    if (e.key === 'study_todos') {
        renderTodos();
    }
});


/* ==========================================
   3. ASSIGNMENT DUE DATE TRACKER (2-WAY SYNC)
   ========================================== */
const PRIORITY_COLORS = {
    'High Priority': '#ef4444',
    'Medium Priority': '#f59e0b',
    'Normal': '#10b981'
};

let assignments = JSON.parse(localStorage.getItem('study_assignments')) || ((window.isGuestMode && window.isGuestMode()) ? [] : [
    { id: 1, title: 'Database Midterm Exam', due: '2026-09-01T10:00', priority: 'High Priority', color: '#ef4444' },
    { id: 2, title: 'Algorithm Analysis Paper', due: '2026-08-28T23:59', priority: 'Medium Priority', color: '#f59e0b' }
]);

function hexToRgba(hex, a) {
    const clean = /^#[0-9a-f]{6}$/i.test(hex || '') ? hex : '#7cc4ff';
    const r = parseInt(clean.slice(1, 3), 16);
    const g = parseInt(clean.slice(3, 5), 16);
    const b = parseInt(clean.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function formatDateKeyFromDate(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function buildDueISO(dateKey, timeStr = '23:59') {
    const safeTime = /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : '23:59';
    return `${dateKey}T${safeTime}`;
}

function syncAssignmentToCalendar(assignment) {
    const dueDate = new Date(assignment.due);
    if (Number.isNaN(dueDate.getTime())) return;

    const dateKey = formatDateKeyFromDate(dueDate);
    const color = /^#[0-9a-f]{6}$/i.test(assignment.color || '') ? assignment.color : '#7cc4ff';
    const priority = assignment.priority || 'Normal';
    const isImportant = priority !== 'Normal';

    const existingIndex = calendarEvents.findIndex(ev => ev.assignId === assignment.id);
    const calEntry = {
        id: existingIndex !== -1 ? calendarEvents[existingIndex].id : ('a' + assignment.id),
        assignId: assignment.id,
        dayKey: dateKey,
        title: assignment.title,
        tag: priority,
        tagClass: priority.includes('High')
            ? 'tag-urgent'
            : (priority.includes('Medium') ? 'tag-important' : 'tag-normal'),
        highlight: isImportant,
        color: hexToRgba(color, 0.25),
        hex: color
    };

    if (existingIndex !== -1) {
        calendarEvents[existingIndex] = calEntry;
    } else {
        calendarEvents.push(calEntry);
    }
    localStorage.setItem('study_cal_events', JSON.stringify(calendarEvents));
}

function renderAssignments() {
    const tbody = document.getElementById('assignmentTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const now = new Date();
    const sorted = [...assignments].sort((a, b) => new Date(a.due) - new Date(b.due));

    sorted.forEach(a => {
        const dueDate = new Date(a.due);
        const diffMs = dueDate - now;
        const MYL = window.Prefs && window.Prefs.lang === 'my';
        let timeLeftStr = '';
        let badgeClass = 'time-normal';

        if (Number.isNaN(dueDate.getTime())) {
            timeLeftStr = 'No due time';
        } else if (diffMs <= 0) {
            timeLeftStr = 'Overdue';
            badgeClass = 'time-urgent';
        } else {
            const hoursLeft = Math.floor(diffMs / (1000 * 60 * 60));
            const daysLeft = Math.floor(hoursLeft / 24);
            if (daysLeft > 0) {
                timeLeftStr = MYL ? `${daysLeft} ရက် ${hoursLeft % 24} နာရီ ကျန်` : `${daysLeft}d ${hoursLeft % 24}h left`;
            } else {
                timeLeftStr = MYL ? `${hoursLeft} နာရီ ကျန်` : `${hoursLeft}h left`;
                badgeClass = 'time-urgent';
            }
        }

        const color = /^#[0-9a-f]{6}$/i.test(a.color || '') ? a.color : '#7cc4ff';
        const star = (a.priority && a.priority !== 'Normal') ? ' ⭐' : '';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><span class="a-dot" style="--c:${color}"></span><strong>${escapeHTML(a.title)}</strong>${star}</td>
            <td>${Number.isNaN(dueDate.getTime()) ? '-' : dueDate.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
            <td><span class="time-left-badge ${badgeClass}">${timeLeftStr}</span></td>
            <td><button class="delete-btn" onclick="deleteAssignment(${a.id})" title="Delete">✕</button></td>
        `;
        tbody.appendChild(tr);
    });

    localStorage.setItem('study_assignments', JSON.stringify(assignments));
}

function initAssignmentForm() {
    const assignmentForm = document.getElementById('assignmentForm');
    if (!assignmentForm) return;

    assignmentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const titleInput = document.getElementById('assignTitle');
        const dueInput = document.getElementById('assignDue');
        const priority = document.getElementById('assignPriority').value;
        const color = document.getElementById('assignColor').value;
        if (!titleInput || !dueInput || !titleInput.value.trim() || !dueInput.value) return;

        const id = Date.now();
        const newAssignment = {
            id,
            title: titleInput.value.trim(),
            due: dueInput.value,
            priority,
            color
        };

        assignments.push(newAssignment);
        syncAssignmentToCalendar(newAssignment);

        const dueDate = new Date(dueInput.value);
        if (!Number.isNaN(dueDate.getTime())) {
            currentCalDate = new Date(dueDate.getFullYear(), dueDate.getMonth(), 1);
        }

        titleInput.value = '';
        dueInput.value = '';
        document.getElementById('assignPriority').value = 'Normal';

        renderAssignments();
        renderCalendar();
    });
}

window.deleteAssignment = function(id) {
    assignments = assignments.filter(a => a.id !== id);
    calendarEvents = calendarEvents.filter(e => e.assignId !== id);
    localStorage.setItem('study_assignments', JSON.stringify(assignments));
    localStorage.setItem('study_cal_events', JSON.stringify(calendarEvents));
    renderAssignments();
    renderCalendar();
};


/* ==========================================
   4. WEEKLY TIMETABLE
   ========================================== */
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TT_HOUR_PX = 56;
const TT_COLORS = ['#38bdf8', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#f472b6', '#fb923c'];
const TT_DEFAULT_COLOR = TT_COLORS[0];

let scheduleData = JSON.parse(localStorage.getItem('study_weekly_schedule')) || ((window.isGuestMode && window.isGuestMode()) ? { monday: [], tuesday: [], wednesday: [], thursday: [], friday: [], saturday: [], sunday: [] } : {
    monday: [{ startTime: '10:00', endTime: '11:30', detail: 'Lecture', color: '#38bdf8' }],
    tuesday: [{ startTime: '10:00', endTime: '11:30', detail: 'Lecture', color: '#38bdf8' }],
    wednesday: [{ startTime: '10:00', endTime: '11:30', detail: 'Lecture', color: '#38bdf8' }],
    thursday: [{ startTime: '10:00', endTime: '11:30', detail: 'Lecture', color: '#38bdf8' }],
    friday: [{ startTime: '10:00', endTime: '11:30', detail: 'Lecture', color: '#38bdf8' }],
    saturday: [],
    sunday: []
});

let editingContext = null;

function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

function timeToMinutes(t) {
    if (!t) return 0;
    const [h, m] = t.split(':').map(Number);
    return h * 60 + (m || 0);
}

function setSelectedColor(color) {
    const input = document.getElementById('modalColor');
    if (input) input.value = color;
    document.querySelectorAll('#ttSwatches .tt-swatch').forEach(sw => {
        sw.classList.toggle('selected', sw.dataset.color.toLowerCase() === color.toLowerCase());
    });
    const custom = document.getElementById('ttCustomColor');
    if (custom && /^#[0-9a-f]{6}$/i.test(color)) custom.value = color;
}

function buildColorSwatches() {
    const box = document.getElementById('ttSwatches');
    if (!box || box.children.length) return;
    TT_COLORS.forEach(color => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'tt-swatch';
        b.dataset.color = color;
        b.style.background = color;
        b.title = color;
        b.addEventListener('click', () => setSelectedColor(color));
        box.appendChild(b);
    });
    const custom = document.createElement('input');
    custom.type = 'color';
    custom.id = 'ttCustomColor';
    custom.className = 'tt-custom';
    custom.value = TT_DEFAULT_COLOR;
    custom.title = 'Custom color';
    custom.addEventListener('input', () => setSelectedColor(custom.value));
    box.appendChild(custom);
}

function fmtRange(t) { return String(t || '').replace(/^0/, ''); }

function renderSchedule() {
    const scheduleGrid = document.getElementById('scheduleGrid');
    if (!scheduleGrid) return;

    const todayIdx = (new Date().getDay() + 6) % 7;
    let html = '<div class="tt-wrap">';
    days.forEach((day, di) => {
        const dayKey = day.toLowerCase();
        const entries = (scheduleData[dayKey] || [])
            .map((entry, index) => ({ entry, index }))
            .sort((a, b) => timeToMinutes(a.entry.startTime) - timeToMinutes(b.entry.startTime));

        let blocks = entries.map(({ entry, index }) => {
            const color = /^#[0-9a-f]{6}$/i.test(entry.color || '') ? entry.color : TT_DEFAULT_COLOR;
            const range = entry.startTime && entry.endTime ? `${fmtRange(entry.startTime)} – ${fmtRange(entry.endTime)}` : '';
            return `<div class="tt-block schedule-entry schedule-item-clickable" tabindex="0" role="button"
                        data-day="${dayKey}" data-index="${index}" title="Click to edit or delete" style="--c:${color}">
                        <span class="tt-name">${escapeHTML(entry.detail)}</span>
                        ${range ? `<span class="tt-time">${range}</span>` : ''}
                    </div>`;
        }).join('');
        if (!blocks) blocks = '<div class="tt-empty">Free day ✨</div>';

        html += `<div class="tt-day ${todayIdx === di ? 'today' : ''}" id="schedule-${dayKey}"><div class="tt-head"><span class="d-full">${day}</span><span class="d-short">${day.slice(0, 3)}</span></div>${blocks}</div>`;
    });
    html += '</div>';

    scheduleGrid.innerHTML = html;
    localStorage.setItem('study_weekly_schedule', JSON.stringify(scheduleData));
}

function initScheduleEvents() {
    const modal = document.getElementById('scheduleModal');
    const addScheduleBtn = document.getElementById('addScheduleBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const scheduleForm = document.getElementById('scheduleForm');
    const deleteScheduleBtn = document.getElementById('deleteScheduleBtn');

    buildColorSwatches();
    setSelectedColor(TT_DEFAULT_COLOR);

    if (addScheduleBtn && modal) {
        addScheduleBtn.addEventListener('click', () => {
            editingContext = null;
            if (deleteScheduleBtn) deleteScheduleBtn.style.display = 'none';
            scheduleForm.reset();
            setSelectedColor(TT_DEFAULT_COLOR);
            modal.style.display = 'flex';
        });
    }

    if (closeModalBtn && modal) {
        closeModalBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    if (deleteScheduleBtn) {
        deleteScheduleBtn.addEventListener('click', () => {
            if (editingContext) {
                scheduleData[editingContext.dayKey].splice(editingContext.index, 1);
                renderSchedule();
                modal.style.display = 'none';
                scheduleForm.reset();
            }
        });
    }

    if (scheduleForm) {
        scheduleForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const dayName = document.getElementById('modalDay').value;
            const startTime = document.getElementById('startTime').value;
            const endTime = document.getElementById('endTime').value;
            const detail = document.getElementById('modalDetail').value.trim();
            const color = document.getElementById('modalColor').value || TT_DEFAULT_COLOR;

            if (!detail) return;

            if (editingContext) {
                scheduleData[editingContext.dayKey].splice(editingContext.index, 1);
            }
            if (!scheduleData[dayName]) scheduleData[dayName] = [];
            scheduleData[dayName].push({ startTime, endTime, detail, color });

            renderSchedule();
            scheduleForm.reset();
            setSelectedColor(TT_DEFAULT_COLOR);
            modal.style.display = 'none';
        });
    }
}

function openScheduleItem(item) {
    const modal = document.getElementById('scheduleModal');
    const deleteScheduleBtn = document.getElementById('deleteScheduleBtn');
    const dayKey = item.getAttribute('data-day');
    const index = parseInt(item.getAttribute('data-index'), 10);
    const entry = scheduleData[dayKey][index];

    document.getElementById('modalDay').value = dayKey;
    document.getElementById('startTime').value = entry.startTime || '';
    document.getElementById('endTime').value = entry.endTime || '';
    document.getElementById('modalDetail').value = entry.detail || '';
    setSelectedColor(entry.color || TT_DEFAULT_COLOR);

    editingContext = { dayKey, index };
    if (deleteScheduleBtn) deleteScheduleBtn.style.display = 'block';
    if (modal) modal.style.display = 'flex';
}

document.addEventListener('click', (e) => {
    const item = e.target.closest('.schedule-item-clickable');
    if (item) openScheduleItem(item);
});

document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const item = e.target.closest && e.target.closest('.schedule-item-clickable');
    if (item) { e.preventDefault(); openScheduleItem(item); }
});


/* ==========================================
   5. INTERACTIVE CALENDAR (2-WAY SYNC)
   ========================================== */
let currentCalDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let calendarEvents = JSON.parse(localStorage.getItem('study_cal_events')) || ((window.isGuestMode && window.isGuestMode()) ? [] : [
    { id: '1', dayKey: '2026-08-30', title: 'Quiz', tag: 'High Priority', tagClass: 'tag-urgent', highlight: true, color: 'rgba(239, 68, 68, 0.25)', hex: '#ef4444' },
    { id: '2', dayKey: '2026-08-30', title: 'English Literature', tag: 'Medium Priority', tagClass: 'tag-important', color: 'rgba(2, 132, 199, 0.25)', hex: '#0284c7' }
]);

function eventColor(e) {
    return e.hex || PRIORITY_COLORS[e.tag] || (String(e.tag).includes('High') ? '#ef4444' : String(e.tag).includes('Medium') ? '#f59e0b' : '#10b981');
}

function renderCalendar() { if (window.renderPlanner) window.renderPlanner();
    const grid = document.getElementById('calendarDaysGrid');
    if (!grid) return;

    grid.innerHTML = '';

    const year = currentCalDate.getFullYear();
    const month = currentCalDate.getMonth();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const titleEl = document.getElementById('calMonthYearTitle');
    if (titleEl) titleEl.textContent = `${monthNames[month]} ${year}`;

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const t = new Date();
    const todayKey = formatDateKeyFromDate(t);

    for (let i = firstDayIndex - 1; i >= 0; i--) {
        const cell = document.createElement('div');
        cell.className = 'cal-cell other';
        cell.innerHTML = `<div class="cal-top"><span>${prevMonthDays - i}</span></div>`;
        grid.appendChild(cell);
    }

    for (let d = 1; d <= totalDays; d++) {
        const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const cell = document.createElement('div');
        cell.className = 'cal-cell' + (dateKey === todayKey ? ' today' : '');

        const dayEvents = calendarEvents.filter(e => e.dayKey === dateKey);
        const tinted = dayEvents.find(e => e.color);
        if (tinted) cell.style.backgroundColor = tinted.color;

        const bars = dayEvents.map(e => `<span class="cal-ev" style="--c:${eventColor(e)}">${escapeHTML(e.title)}</span>`).join('');
        const dots = dayEvents.length ? `<div class="cal-dots">${dayEvents.map(e => `<i style="--c:${eventColor(e)}"></i>`).join('')}</div>` : '';
        const star = dayEvents.some(e => e.highlight) ? '⭐' : '';

        cell.innerHTML = `<div class="cal-top"><span class="cal-num">${d}</span><span>${star}</span></div>${bars}${dots}`;
        cell.addEventListener('click', () => {
            if (window.openTrackForDate) window.openTrackForDate(dateKey);
        });
        grid.appendChild(cell);
    }

    localStorage.setItem('study_cal_events', JSON.stringify(calendarEvents));
}

function initCalendarEvents() {
    const calPrevBtn = document.getElementById('calPrevBtn');
    const calNextBtn = document.getElementById('calNextBtn');

    if (calPrevBtn) calPrevBtn.addEventListener('click', () => { currentCalDate.setMonth(currentCalDate.getMonth() - 1); renderCalendar(); });
    if (calNextBtn) calNextBtn.addEventListener('click', () => { currentCalDate.setMonth(currentCalDate.getMonth() + 1); renderCalendar(); });
}


/* ==========================================
   6. POMODORO & FOCUS ANALYTICS
   ========================================== */
let audioCtx = null;

function initAudioContext() {
    if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
            audioCtx = new AudioContext();
        }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function playCompletionSound() {
    try {
        initAudioContext();
        if (!audioCtx) return;

        const notes = [
            { freq: 659.25, time: 0, duration: 0.25 },
            { freq: 880.00, time: 0.2, duration: 0.3 },
            { freq: 1318.5, time: 0.45, duration: 0.8 }
        ];

        notes.forEach(note => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(note.freq, audioCtx.currentTime + note.time);

            gain.gain.setValueAtTime(0.01, audioCtx.currentTime + note.time);
            gain.gain.exponentialRampToValueAtTime(0.3, audioCtx.currentTime + note.time + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + note.time + note.duration);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start(audioCtx.currentTime + note.time);
            osc.stop(audioCtx.currentTime + note.time + note.duration);
        });
    } catch (e) {
        console.warn('Audio play error:', e);
    }
}

let timerEndTime = parseInt(localStorage.getItem('pomo_end_time')) || 0;
let totalSeconds = parseInt(localStorage.getItem('pomo_total_seconds')) || (25 * 60);
let isRunning = (localStorage.getItem('pomo_is_running') === 'true');
let selectedStudyMins = parseInt(localStorage.getItem('pomo_study_mins')) || 25;
let persistentTimerInterval = null;

let pomoMode = localStorage.getItem('pomo_mode') === 'stopwatch' ? 'stopwatch' : 'timer';
let swRunning = localStorage.getItem('sw_running') === 'true';
let swStart = parseInt(localStorage.getItem('sw_start')) || 0;
let swElapsed = parseInt(localStorage.getItem('sw_elapsed')) || 0;

function swNow() { return swElapsed + (swRunning ? Date.now() - swStart : 0); }
function fmtClock(sec) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const mm = String(m).padStart(2, '0'), ss = String(s).padStart(2, '0');
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
function fmtDuration(min) {
    const h = Math.floor(min / 60), m = min % 60;
    return h ? `${h}h ${m}m` : `${m}m`;
}
function curSeason() { return (window.Prefs && Prefs.effectiveSeason()) || 'default'; }
function emitFocus(type, extra) {
    try { window.dispatchEvent(new CustomEvent('buddy:focus', { detail: Object.assign({ type }, extra || {}) })); } catch (e) { }
}
let lastStudyEmit = -1;

function treeSVG() { return window.Art ? Art.tree(curSeason(), 1) : '🌳'; }

let lastTreeKey = '';
function pomoGrowth() {
    if (pomoMode === 'stopwatch') {
        const mins = swNow() / 60000;
        return mins <= 0 ? 0.04 : 0.1 + 0.8 * Math.min(mins / 60, 1);
    }
    const full = selectedStudyMins * 60;
    const done = full ? Math.min(Math.max((full - totalSeconds) / full, 0), 1) : 0;
    return done <= 0 ? 0.04 : 0.1 + 0.82 * done;
}
function renderPomoTree(force) {
    const el = document.getElementById('pomoTree');
    if (!el || !window.Art) return;
    const p = pomoGrowth();
    const key = curSeason() + ':' + Math.round(p * 50);
    if (!force && key === lastTreeKey && el.firstChild) return;
    lastTreeKey = key;
    el.innerHTML = Art.tree(curSeason(), p);
}
window.addEventListener('prefschange', () => { renderPomoTree(true); });

function updateTimerUI() {
    const display = document.getElementById('modalTimerDisplay');
    const badge = document.getElementById('headerTimerBadge');
    let text, mins;
    if (pomoMode === 'stopwatch') {
        const sec = Math.floor(swNow() / 1000);
        text = fmtClock(sec);
        mins = Math.floor(sec / 60);
    } else {
        text = `${Math.floor(totalSeconds / 60).toString().padStart(2, '0')}:${(totalSeconds % 60).toString().padStart(2, '0')}`;
        const full = selectedStudyMins * 60;
        mins = Math.floor((full - totalSeconds) / 60);
    }
    if (display) display.textContent = text;
    if (badge) badge.textContent = text;
    renderPomoTree(false);
    const running = pomoMode === 'stopwatch' ? swRunning : isRunning;
    if (running && mins !== lastStudyEmit) { lastStudyEmit = mins; emitFocus('progress', { minutes: mins }); }
    if (!running) lastStudyEmit = -1;
}

function applyModeUI() {
    const sw = pomoMode === 'stopwatch';
    renderPomoTree(true);
    document.getElementById('modeTimerBtn')?.classList.toggle('on', !sw);
    document.getElementById('modeSwBtn')?.classList.toggle('on', sw);
    document.querySelectorAll('.timer-only').forEach(el => el.classList.toggle('hide', sw));
    document.getElementById('plantTreeBtn')?.classList.toggle('hide', !sw);
    const start = document.getElementById('startTimerBtn');
    if (start) start.textContent = sw ? 'Start Stopwatch' : 'Start Focus Session';
    updateTimerUI();
}

function recordFocus(minutes, mode) {
    try {
        const history = JSON.parse(localStorage.getItem('study_focus_history')) || [];
        history.push({ date: new Date().toISOString(), minutes, mode });
        localStorage.setItem('study_focus_history', JSON.stringify(history));
    } catch (e) { console.error('Failed to save focus history:', e); }
    renderForest();
}

function renderForest(gridId = 'forestGrid', sumId = 'forestSummary') {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    let history = [];
    try { history = JSON.parse(localStorage.getItem('study_focus_history')) || []; } catch (e) { }
    const now = new Date();
    const mine = history.filter(h => { const d = new Date(h.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
    const total = mine.reduce((s, h) => s + (h.minutes || 0), 0);

    grid.innerHTML = mine.length ? mine.map(h => {
        const d = new Date(h.date);
        const tip = `${fmtDuration(h.minutes)} • ${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}`;
        return `<div class="tree" tabindex="0" data-tip="${tip}" aria-label="${tip}">${treeSVG(h.minutes)}</div>`;
    }).join('') : '<div class="forest-empty">No trees yet — finish a focus session to plant your first one 🌱</div>';

    const sum = document.getElementById(sumId);
    if (sum) sum.textContent = mine.length ? `${mine.length} trees • ${fmtDuration(total)} focused` : '';
}
window.renderForest = renderForest;

function showDoneModal(minutes, mode) {
    const modal = document.getElementById('doneModal');
    if (!modal) return;
    const dt = document.getElementById('doneTree'); dt.innerHTML = treeSVG(minutes); dt.style.animation = 'none'; void dt.offsetWidth; dt.style.animation = '';
    document.getElementById('doneTitle').textContent = mode === 'stopwatch' ? 'Nice work! Your tree is planted' : 'Your timer is done!';
    document.getElementById('doneMsg').textContent = mode === 'stopwatch'
        ? `You focused for ${fmtDuration(minutes)}. A new tree joined your forest.`
        : `Your tree is fully grown 🌳 — ${fmtDuration(minutes)} of focus added to your forest.`;
    modal.classList.add('active');
    playCompletionSound();
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}

function handleSessionCompletion() {
    isRunning = false;
    timerEndTime = 0;
    localStorage.setItem('pomo_is_running', 'false');

    recordFocus(selectedStudyMins, 'timer');
    showDoneModal(selectedStudyMins, 'timer');
    emitFocus('done', { minutes: selectedStudyMins });

    totalSeconds = selectedStudyMins * 60;
    localStorage.setItem('pomo_total_seconds', totalSeconds);
    updateTimerUI();
}

function syncTimerState() {
    if (isRunning && timerEndTime > 0) {
        const remainderSecs = Math.round((timerEndTime - Date.now()) / 1000);
        if (remainderSecs > 0) totalSeconds = remainderSecs;
        else { handleSessionCompletion(); return; }
    }
    updateTimerUI();
}

function startIntervalLoop() {
    if (persistentTimerInterval) clearInterval(persistentTimerInterval);
    persistentTimerInterval = setInterval(() => {
        if (isRunning) {
            totalSeconds = Math.round((timerEndTime - Date.now()) / 1000);
            if (totalSeconds <= 0) { handleSessionCompletion(); return; }
        }
        updateTimerUI();
    }, 500);
}

window.setPreset = function (mins) {
    if (isRunning || swRunning) return;
    selectedStudyMins = mins;
    totalSeconds = mins * 60;
    localStorage.setItem('pomo_study_mins', mins);
    localStorage.setItem('pomo_total_seconds', totalSeconds);
    const input = document.getElementById('studyTimeInput');
    if (input) input.value = mins;
    updateTimerUI();
};

function saveSw() {
    localStorage.setItem('sw_running', swRunning);
    localStorage.setItem('sw_start', swStart);
    localStorage.setItem('sw_elapsed', swElapsed);
}

function initPomodoroEvents() {
    const pomoModal = document.getElementById('pomoModal');
    const openPomoBtn = document.getElementById('openPomoBtn');
    const pomoCloseBtn = document.getElementById('pomoCloseBtn');
    const pomoMinimizeBtn = document.getElementById('pomoMinimizeBtn');
    const studyTimeInput = document.getElementById('studyTimeInput');

    if (studyTimeInput) studyTimeInput.value = selectedStudyMins;

    syncTimerState();
    applyModeUI();
    startIntervalLoop();

    if (openPomoBtn && pomoModal) openPomoBtn.addEventListener('click', () => pomoModal.classList.add('active'));
    if (pomoCloseBtn && pomoModal) pomoCloseBtn.addEventListener('click', () => pomoModal.classList.remove('active'));
    if (pomoMinimizeBtn && pomoModal) pomoMinimizeBtn.addEventListener('click', () => pomoModal.classList.remove('active'));
    document.getElementById('doneCloseBtn')?.addEventListener('click', () => document.getElementById('doneModal').classList.remove('active'));

    const setMode = (m) => {
        if (isRunning || swRunning) return;
        pomoMode = m;
        localStorage.setItem('pomo_mode', m);
        applyModeUI();
    };
    document.getElementById('modeTimerBtn')?.addEventListener('click', () => setMode('timer'));
    document.getElementById('modeSwBtn')?.addEventListener('click', () => setMode('stopwatch'));

    if (studyTimeInput) {
        studyTimeInput.addEventListener('change', () => {
            if (isRunning) return;
            selectedStudyMins = Math.max(1, parseInt(studyTimeInput.value || 25));
            totalSeconds = selectedStudyMins * 60;
            localStorage.setItem('pomo_study_mins', selectedStudyMins);
            localStorage.setItem('pomo_total_seconds', totalSeconds);
            updateTimerUI();
        });
    }

    const startTimerBtn = document.getElementById('startTimerBtn');
    const pauseTimerBtn = document.getElementById('pauseTimerBtn');
    const resetTimerBtn = document.getElementById('resetTimerBtn');
    const plantTreeBtn = document.getElementById('plantTreeBtn');

    if (startTimerBtn) {
        startTimerBtn.addEventListener('click', () => {
            initAudioContext();
            if (pomoMode === 'stopwatch') {
                if (swRunning) return;
                swRunning = true; swStart = Date.now(); saveSw();
                emitFocus('start');
                return;
            }
            if (isRunning) return;
            isRunning = true;
            timerEndTime = Date.now() + (totalSeconds * 1000);
            localStorage.setItem('pomo_is_running', 'true');
            localStorage.setItem('pomo_end_time', timerEndTime);
            emitFocus('start');
        });
    }

    if (pauseTimerBtn) {
        pauseTimerBtn.addEventListener('click', () => {
            if (pomoMode === 'stopwatch') {
                if (!swRunning) return;
                swElapsed = swNow(); swRunning = false; saveSw();
                emitFocus('stop');
                return;
            }
            isRunning = false;
            emitFocus('stop');
            localStorage.setItem('pomo_is_running', 'false');
            localStorage.setItem('pomo_total_seconds', totalSeconds);
        });
    }

    if (resetTimerBtn) {
        resetTimerBtn.addEventListener('click', () => {
            if (pomoMode === 'stopwatch') {
                swRunning = false; swElapsed = 0; swStart = 0; saveSw(); updateTimerUI();
                emitFocus('stop');
                return;
            }
            isRunning = false;
            emitFocus('stop');
            totalSeconds = selectedStudyMins * 60;
            localStorage.setItem('pomo_is_running', 'false');
            localStorage.setItem('pomo_end_time', 0);
            localStorage.setItem('pomo_total_seconds', totalSeconds);
            updateTimerUI();
        });
    }

    if (plantTreeBtn) {
        plantTreeBtn.addEventListener('click', () => {
            initAudioContext();
            const minutes = Math.floor(swNow() / 60000);
            swRunning = false; swElapsed = 0; swStart = 0; saveSw(); updateTimerUI();
            if (minutes < 1) { alert('Study for at least 1 minute to grow a tree 🌱'); return; }
            recordFocus(minutes, 'stopwatch');
            showDoneModal(minutes, 'stopwatch');
            emitFocus('done', { minutes });
        });
    }
}


/* ==========================================
   7. DOM READY INITIALIZATION
   ========================================== */
document.addEventListener('DOMContentLoaded', () => {
    renderTodos();
    initTodoForm();

    renderAssignments();
    initAssignmentForm();

    renderSchedule();
    initScheduleEvents();

    renderCalendar();
    initCalendarEvents();

    initPomodoroEvents();
    renderForest();
    window.addEventListener('storage', (e) => { if (e.key === 'study_focus_history') renderForest(); });

    setInterval(renderAssignments, 60000);
});

/* To-Do card grows with its tasks, but never taller than the Weekly Timetable card.
   Past that height the task list scrolls instead. */
(function () {
    const tt = document.querySelector('.home-top > .timetable-card');
    const top = document.querySelector('.home-top');
    if (!tt || !top || !('ResizeObserver' in window)) return;
    const sync = () => top.style.setProperty('--tt-h', tt.offsetHeight + 'px');
    new ResizeObserver(sync).observe(tt);
    sync();
})();

// Redraw text built by script when the language is switched
window.addEventListener('prefschange', (e) => { if (e.detail && e.detail.key === 'lang' && typeof renderAssignments === 'function') { try { renderAssignments(); } catch (err) { } } });
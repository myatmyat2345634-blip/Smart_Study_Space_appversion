/* Planner (home page): "Week" hour-grid + "Calendar" month view, with plans you can add, edit and delete.
   Plans are saved under the key "study_plans" (guests: this tab only; signed in: kept). Assignment deadlines
   from the Assignment tracker also show up here automatically (dashed blocks). */
(function () {
    'use strict';
    var KEY = 'study_plans';
    var COLORS = ['#ef4444', '#f59e0b', '#22c55e', '#38bdf8', '#8b5cf6', '#ec4899', '#14b8a6', '#a8785b'];
    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var HP = 28;                                   // pixels per hour in the Week view
    var plans = [], view = 'week', month, sel, editId = null, color = COLORS[3], ready = false, needScroll = true;

    var $ = function (id) { return document.getElementById(id); };
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var dkey = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    var pkey = function (k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
    var mins = function (t) { var p = String(t || '0:0').split(':'); return (+p[0]) * 60 + (+p[1] || 0); };
    var hhmm = function (m) { m = Math.max(0, Math.min(1439, m)); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
    var isMy = function () { return !!(window.Prefs && window.Prefs.lang === 'my'); };
    var period = function (h) { return isMy() ? (h < 12 ? 'နံနက်' : h < 16 ? 'နေ့လည်' : h < 19 ? 'ညနေ' : 'ည') : (h < 12 ? 'am' : 'pm'); };
    var clock = function (h, mm) { return ((h % 12) || 12) + (mm ? ':' + pad(mm) : ''); };
    var fmt12 = function (t) { var m = mins(t), h = Math.floor(m / 60), mm = m % 60; return isMy() ? period(h) + ' ' + clock(h, mm) : clock(h, mm) + ' ' + period(h); };
    var L = function (k) { return isMy() && { 'Deadline': 'နောက်ဆုံးရက်', 'due': 'ကုန်ဆုံးချိန်' }[k] || k; };
    var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };

    function load() { try { var a = JSON.parse(localStorage.getItem(KEY)); plans = Array.isArray(a) ? a : []; } catch (e) { plans = []; } }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(plans)); } catch (e) { } }
    function findPlan(id) { return plans.filter(function (p) { return String(p.id) === String(id); })[0] || null; }

    /* assignment deadlines (from main.js) shown as read-only 30-minute blocks */
    function dueItems() {
        var list = (typeof assignments !== 'undefined' && Array.isArray(assignments)) ? assignments : [];
        return list.map(function (a) {
            var d = new Date(a.due); if (isNaN(d.getTime())) return null;
            var s = d.getHours() * 60 + d.getMinutes();
            return { type: 'due', id: a.id, title: a.title, date: dkey(d), start: hhmm(Math.min(s, 1409)), end: hhmm(Math.min(s + 30, 1439)),
                     color: /^#[0-9a-f]{6}$/i.test(a.color || '') ? a.color : '#7cc4ff', at: d };
        }).filter(Boolean);
    }
    function allItems() {
        return plans.map(function (p) { return { type: 'plan', id: p.id, title: p.title, date: p.date, start: p.start, end: p.end, color: p.color || COLORS[3] }; }).concat(dueItems());
    }
    function itemsOn(k) { return allItems().filter(function (i) { return i.date === k; }).sort(function (a, b) { return mins(a.start) - mins(b.start); }); }
    function pendingCount() {
        var now = new Date();
        return plans.filter(function (p) { return new Date(p.date + 'T' + p.end) >= now; }).length +
               dueItems().filter(function (i) { return i.at >= now; }).length;
    }

    /* side-by-side lanes for overlapping blocks */
    function layout(list) {
        list = list.slice().sort(function (a, b) { return mins(a.start) - mins(b.start) || mins(b.end) - mins(a.end); });
        var out = [], group = [], lanes = [], gEnd = -1;
        function flush() { group.forEach(function (g) { g.n = lanes.length; }); out = out.concat(group); group = []; lanes = []; gEnd = -1; }
        list.forEach(function (it) {
            var s = mins(it.start), e = Math.max(mins(it.end), s + 30);
            if (group.length && s >= gEnd) flush();
            var l = 0; while (l < lanes.length && lanes[l] > s) l++;
            lanes[l] = e; group.push({ it: it, lane: l }); gEnd = Math.max(gEnd, e);
        });
        flush(); return out;
    }

    /* ---------- Week view ---------- */
    function renderWeek() {
        var days = [], i, total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
        for (i = 1; i <= total; i++) days.push(new Date(month.getFullYear(), month.getMonth(), i));
        var keys = days.map(dkey), today = dkey(new Date());
        var items = allItems().filter(function (x) { return keys.indexOf(x.date) > -1; });
        var lo = 7 * 60, hi = 21 * 60;
        items.forEach(function (x) { lo = Math.min(lo, Math.floor(mins(x.start) / 60) * 60); hi = Math.max(hi, Math.ceil(mins(x.end) / 60) * 60); });
        var rows = (hi - lo) / 60;

        var h = '<div class="pl-wgrid" style="--hp:' + HP + 'px;--rows:' + rows + ';--n:' + days.length + '"><div class="pl-corner"></div>';
        days.forEach(function (d, n) { h += '<div class="pl-dh' + (keys[n] === today ? ' today' : '') + (keys[n] === sel ? ' sel' : '') + '" data-date="' + keys[n] + '" role="button"><small>' + DAYN[d.getDay()] + '</small><b>' + d.getDate() + '</b></div>'; });
        h += '<div class="pl-times">';
        for (i = 0; i < rows; i++) { var hh = lo / 60 + i; h += '<span style="top:' + (i * HP) + 'px">' + (isMy() ? period(hh) + ' ' + clock(hh, 0) : clock(hh, 0) + ' ' + period(hh)) + '</span>'; }
        h += '</div>';
        days.forEach(function (d, n) {
            var k = keys[n];
            h += '<div class="pl-col' + (k === today ? ' today' : '') + '" data-date="' + k + '" data-lo="' + lo + '">';
            layout(items.filter(function (x) { return x.date === k; })).forEach(function (b) {
                var it = b.it, top = (mins(it.start) - lo) / 60 * HP, ht = Math.max(20, (mins(it.end) - mins(it.start)) / 60 * HP - 2);
                var tip = it.type === 'due' ? L('Deadline') + ': ' + it.title + ' (' + L('due') + ' ' + fmt12(hhmm(it.at.getHours() * 60 + it.at.getMinutes())) + ')' : it.title + ' · ' + fmt12(it.start) + ' – ' + fmt12(it.end);
                h += '<button type="button" class="pl-ev' + (it.type === 'due' ? ' due' : '') + '"' + (it.type === 'plan' ? ' data-id="' + esc(it.id) + '"' : ' tabindex="-1"') +
                     ' style="top:' + top + 'px;height:' + ht + 'px;left:calc(' + (b.lane / b.n * 100) + '% + 1px);width:calc(' + (100 / b.n) + '% - 3px);--c:' + esc(it.color) + '" title="' + esc(tip) + '">' +
                     '<span>' + (it.type === 'due' ? '⏳ ' : '') + esc(it.title) + '</span>' + (ht >= 38 ? '<small>' + fmt12(it.start) + ' – ' + fmt12(it.end) + '</small>' : '') + '</button>';
            });
            if (k === today) {
                var nw = new Date(), ny = (nw.getHours() * 60 + nw.getMinutes() - lo) / 60 * HP;
                if (ny >= 0 && ny <= rows * HP) h += '<i class="pl-now" style="top:' + ny + 'px"></i>';
            }
            h += '</div>';
        });
        var box = $('plWeek'), keep = box.scrollLeft;
        box.innerHTML = h + '</div>';
        if (needScroll) {                                  // jump to the selected day (or today)
            needScroll = false;
            var want = keys.indexOf(sel) > -1 ? sel : (keys.indexOf(today) > -1 ? today : keys[0]);
            var tgt = box.querySelector('.pl-dh[data-date="' + want + '"]');
            box.scrollLeft = tgt ? Math.max(0, tgt.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft - 62) : 0;
        } else box.scrollLeft = keep;
    }

    /* ---------- Calendar (month) view ---------- */
    function renderMonth() {
        var y = month.getFullYear(), m = month.getMonth(), first = new Date(y, m, 1).getDay();
        var total = new Date(y, m + 1, 0).getDate(), prev = new Date(y, m, 0).getDate(), today = dkey(new Date()), h = '', i, d;
        for (i = first - 1; i >= 0; i--) h += '<div class="cal-cell other"><div class="cal-top"><span>' + (prev - i) + '</span></div></div>';
        for (d = 1; d <= total; d++) {
            var k = y + '-' + pad(m + 1) + '-' + pad(d), it = itemsOn(k);
            var bars = it.map(function (x) { return '<span class="cal-ev" style="--c:' + esc(x.color) + '">' + (x.type === 'due' ? '⏳ ' : '') + esc(x.title) + '</span>'; }).join('');
            var dots = it.length ? '<div class="cal-dots">' + it.map(function (x) { return '<i style="--c:' + esc(x.color) + '"></i>'; }).join('') + '</div>' : '';
            h += '<div class="cal-cell' + (k === today ? ' today' : '') + (k === sel ? ' sel' : '') + '" data-date="' + k + '" tabindex="0" role="button"><div class="cal-top"><span class="cal-num">' + d + '</span></div>' + bars + dots + '</div>';
        }
        $('plCalGrid').innerHTML = h;
        renderAgenda();
    }
    function renderAgenda() {
        var d = pkey(sel), it = itemsOn(sel);
        var h = '<div class="pl-ag-head"><strong><span>' + DAYN[d.getDay()] + '</span>, ' + d.getDate() + ' <span>' + MONTHS[d.getMonth()] + '</span></strong><button type="button" class="btn" id="plAgAdd">+ Add plan</button></div>';
        if (!it.length) h += '<div class="pl-empty">No plans for this day yet.</div>';
        else h += it.map(function (x) {
            var t = x.type === 'due' ? 'Deadline' : fmt12(x.start) + ' – ' + fmt12(x.end);
            return '<' + (x.type === 'plan' ? 'button type="button" data-id="' + esc(x.id) + '"' : 'div') + ' class="pl-row' + (x.type === 'due' ? ' due' : '') + '" style="--c:' + esc(x.color) + '"><i></i><span class="pl-r-t">' + esc(x.title) + '</span><span class="pl-r-m">' + t + '</span></' + (x.type === 'plan' ? 'button' : 'div') + '>';
        }).join('');
        $('plAgenda').innerHTML = h;
    }

    /* ---------- Header, tabs, navigation ---------- */
    function fillPickers() {
        $('plMonth').innerHTML = MONTHS.map(function (n, i) { return '<option value="' + i + '">' + n + '</option>'; }).join('');
        var y0 = new Date().getFullYear(), o = '';
        for (var y = y0 - 3; y <= y0 + 5; y++) o += '<option value="' + y + '">' + y + '</option>';
        $('plYear').innerHTML = o;
    }
    function syncPickers() {
        var y = month.getFullYear(), ys = $('plYear');
        if (!ys.querySelector('option[value="' + y + '"]')) { var op = document.createElement('option'); op.value = y; op.textContent = y; ys.appendChild(op); }
        ys.value = y; $('plMonth').value = month.getMonth();
    }
    function selForMonth() { var t = new Date(); sel = (t.getFullYear() === month.getFullYear() && t.getMonth() === month.getMonth()) ? dkey(t) : dkey(month); }
    function render() {
        if (!ready) return;
        document.querySelectorAll('.pl-tab').forEach(function (b) { var on = b.dataset.view === view; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); });
        $('plWeek').hidden = view !== 'week'; $('plCal').hidden = view !== 'calendar';
        syncPickers();
        var n = pendingCount(); $('plPending').innerHTML = '<b>' + n + '</b> <span>pending event' + (n === 1 ? '' : 's') + '</span>';
        if (view === 'week') renderWeek(); else renderMonth();
    }
    function goTo(dateKey) {
        var d = pkey(dateKey); month = new Date(d.getFullYear(), d.getMonth(), 1); sel = dateKey; needScroll = true;
    }
    function step(dir) {
        month = new Date(month.getFullYear(), month.getMonth() + dir, 1);
        selForMonth(); needScroll = true; render();
    }

    /* ---------- Add / edit window ---------- */
    function buildModal() {
        var m = document.createElement('div');
        m.className = 'modal-overlay'; m.id = 'plModal';
        m.innerHTML = '<div class="track-box pl-box" role="dialog" aria-modal="true" aria-labelledby="plMTitle">' +
            '<div class="pl-mh"><h3 id="plMTitle">Add plan</h3><button type="button" id="plMClose" class="pl-x" aria-label="Close">&times;</button></div>' +
            '<form id="plForm" class="pl-form">' +
            '<input type="text" id="plName" placeholder="Plan name (e.g. Study maths)" maxlength="80" required>' +
            '<label>Date<input type="date" id="plDate" required></label>' +
            '<div class="pl-times2"><label>Start<input type="time" id="plStart" required></label><label>End<input type="time" id="plEnd" required></label></div>' +
            '<div class="pl-sw" id="plSw" role="group" aria-label="Colour"></div>' +
            '<div class="pl-err" id="plErr" role="alert"></div>' +
            '<div class="pl-actions"><button type="button" class="btn pl-del" id="plDel" hidden>Delete</button><button type="submit" class="btn btn-primary">Save plan</button></div>' +
            '</form></div>';
        document.getElementById('phone').appendChild(m);
        $('plSw').innerHTML = COLORS.map(function (c) { return '<button type="button" data-c="' + c + '" style="--c:' + c + '" aria-label="Colour"></button>'; }).join('');
    }
    function setColor(c) { color = c; document.querySelectorAll('#plSw button').forEach(function (b) { b.classList.toggle('on', b.dataset.c === c); }); }
    function closeModal() { $('plModal').classList.remove('active'); }
    function openModal(plan, preset) {
        editId = plan ? plan.id : null;
        var p = plan || preset || {};
        $('plMTitle').textContent = plan ? 'Edit plan' : 'Add plan';
        $('plName').value = plan ? plan.title : '';
        $('plDate').value = p.date || sel || dkey(new Date());
        $('plStart').value = p.start || '09:00';
        $('plEnd').value = p.end || '10:00';
        setColor(plan && plan.color ? plan.color : COLORS[3]);
        $('plErr').textContent = ''; $('plDel').hidden = !plan;
        $('plModal').classList.add('active');
        setTimeout(function () { $('plName').focus(); }, 50);
    }

    function init() {
        if (!$('plannerCard')) return;
        load();
        var t = new Date(); month = new Date(t.getFullYear(), t.getMonth(), 1); sel = dkey(t);
        buildModal(); fillPickers();

        document.querySelectorAll('.pl-tab').forEach(function (b) { b.addEventListener('click', function () { view = b.dataset.view; needScroll = true; render(); }); });
        $('plPrev').addEventListener('click', function () { step(-1); });
        $('plNext').addEventListener('click', function () { step(1); });
        $('plToday').addEventListener('click', function () { goTo(dkey(new Date())); render(); });
        $('plAddBtn').addEventListener('click', function () { openModal(null, { date: sel }); });
        function pickMonth() { month = new Date(+$('plYear').value, +$('plMonth').value, 1); selForMonth(); needScroll = true; render(); }
        $('plMonth').addEventListener('change', pickMonth);
        $('plYear').addEventListener('change', pickMonth);

        $('plWeek').addEventListener('click', function (e) {
            var dh = e.target.closest('.pl-dh');
            if (dh) { sel = dh.dataset.date; renderWeek(); return; }
            var b = e.target.closest('.pl-ev');
            if (b) { if (b.dataset.id) openModal(findPlan(b.dataset.id)); return; }
            var col = e.target.closest('.pl-col'); if (!col) return;
            sel = col.dataset.date;
            var m = (+col.dataset.lo) + Math.floor((e.clientY - col.getBoundingClientRect().top) / HP * 2) * 30;
            openModal(null, { date: col.dataset.date, start: hhmm(m), end: hhmm(Math.min(m + 60, 1439)) });
        });
        var pick = function (cell) { if (cell && cell.dataset.date) { sel = cell.dataset.date; renderMonth(); } };
        $('plCalGrid').addEventListener('click', function (e) { pick(e.target.closest('.cal-cell')); });
        $('plCalGrid').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e.target.closest('.cal-cell')); } });
        $('plAgenda').addEventListener('click', function (e) {
            if (e.target.closest('#plAgAdd')) { openModal(null, { date: sel, start: '09:00', end: '10:00' }); return; }
            var r = e.target.closest('.pl-row[data-id]'); if (r) openModal(findPlan(r.dataset.id));
        });

        $('plSw').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setColor(b.dataset.c); });
        $('plMClose').addEventListener('click', closeModal);
        $('plModal').addEventListener('click', function (e) { if (e.target === $('plModal')) closeModal(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
        $('plDel').addEventListener('click', function () {
            if (editId == null) return;
            plans = plans.filter(function (p) { return String(p.id) !== String(editId); });
            save(); closeModal(); render();
        });
        $('plForm').addEventListener('submit', function (e) {
            e.preventDefault();
            var title = $('plName').value.trim(), date = $('plDate').value, s = $('plStart').value, en = $('plEnd').value;
            if (!title || !date || !s || !en) return;
            if (mins(en) <= mins(s)) { $('plErr').textContent = 'The end time must be after the start time.'; return; }
            if (editId != null) {
                var p = findPlan(editId);
                if (p) { p.title = title; p.date = date; p.start = s; p.end = en; p.color = color; }
            } else {
                plans.push({ id: Date.now(), title: title, date: date, start: s, end: en, color: color });
            }
            save(); goTo(date); closeModal(); render();
        });

        window.addEventListener('prefschange', function (e) { if (e.detail && e.detail.key === 'lang') render(); });
        window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); render(); } });
        setInterval(render, 60000);
        ready = true; render();
    }

    window.renderPlanner = render;       // main.js calls this when an assignment is added or deleted
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
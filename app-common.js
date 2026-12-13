
/* ===== app helpers: confirm sheet, robot navigation, settings ===== */
(function () {
  const g = id => document.getElementById(id);
  window.appConfirm = function (msg) {
    return new Promise(res => {
      const o = document.createElement('div'); o.className = 'modal-overlay active'; o.style.zIndex = 700;
      o.innerHTML = '<div class="cfm"><p></p><div class="two"><button type="button" class="btn" data-v="0">Cancel</button><button type="button" class="btn btn-primary" data-v="1">OK</button></div></div>';
      o.querySelector('p').textContent = String(msg);
      o.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b || e.target === o) { o.remove(); res(!!b && b.dataset.v === '1'); } });
      g('phone').appendChild(o);
    });
  };
  window.appGo = function (id) {
    const m = { home: 'home', courses: 'course', quiz: 'quiz' };
    if (m[id]) { const t = document.querySelector('.tab[data-v="' + m[id] + '"]'); if (t) t.click(); return true; }
    if (id === 'pomodoro') { const b = g('openPomoBtn'); if (b) b.click(); return true; }
    return false;
  };
  if (g('openSettings')) {
    g('openSettings').onclick = () => g('settings').classList.add('on');
    g('closeSettings').onclick = () => g('settings').classList.remove('on');
    if (location.hash === '#settings') g('settings').classList.add('on');
  }
})();
window.toggleCS = function () {
  const box = document.getElementById('csBox'), inp = document.getElementById('courseSearchInput');
  const open = box.classList.toggle('open');
  if (open) inp.focus(); else if (window.clearCourseSearch) clearCourseSearch();
};

/* ===== robot: draggable, tap opens Settings ===== */
(function () {
  const phone = document.getElementById('phone'); let drag = null, lastDrag = 0, mo;
  const KEY = 'app_robot_pos';
  function put(w, x, y) {
    const r = phone.getBoundingClientRect(), bw = w.offsetWidth || 36, bh = w.offsetHeight || 36;
    x = Math.max(4, Math.min(r.width - bw - 4, x)); y = Math.max(4, Math.min(r.height - bh - 4, y));
    ['left', 'top'].forEach((k, i) => w.style.setProperty(k, (i ? y : x) + 'px', 'important'));
    w.style.setProperty('right', 'auto', 'important'); w.style.setProperty('bottom', 'auto', 'important');
    w.dataset.side = x + bw / 2 < r.width / 2 ? 'left' : 'right';
    w.dataset.top = y < r.height / 2 ? '1' : '';
    return [x, y];
  }
  function restore() {
    const w = document.getElementById('robotCompanion'); if (!w || w.dataset.placed) return;
    w.dataset.placed = '1';
    try { const p = JSON.parse(localStorage.getItem(KEY) || 'null'); if (p) put(w, p[0], p[1]); } catch (e) { }
  }
  mo = new MutationObserver(restore); mo.observe(phone, { childList: true }); restore();
  phone.addEventListener('pointerdown', e => {
    const w = e.target.closest && e.target.closest('#robotCompanion'); if (!w) return;
    const wr = w.getBoundingClientRect(); drag = { w, sx: e.clientX, sy: e.clientY, ox: wr.left, oy: wr.top, moved: false };
  });
  window.addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) < 7) return; drag.moved = true;
    const r = phone.getBoundingClientRect(); drag.pos = put(drag.w, drag.ox + dx - r.left, drag.oy + dy - r.top);
  });
  function end() {
    if (!drag) return;
    if (drag.moved) { lastDrag = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(drag.pos)); } catch (e) { } }
    drag = null;
  }
  window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  window.appRobotClamp = function () { const w = document.getElementById('robotCompanion'); if (w && w.style.left) put(w, parseFloat(w.style.left), parseFloat(w.style.top)); };
  window.appRobotTap = function () {
    if (Date.now() - lastDrag < 450) return;
    const s = document.getElementById('settings'); if (s) s.classList.add('on'); else location.href = 'profile.html#settings';
  };
})();

/* ===== robot size setting (slider) ===== */
(function () {
  const KEY = 'app_robot_size', ph = document.getElementById('phone'), r = document.getElementById('robotSizeRange'), v = document.getElementById('robotSizeVal');
  let n = 36; try { n = parseInt(localStorage.getItem(KEY), 10); } catch (e) { }
  if (!(n >= 24 && n <= 64)) n = 36;
  function apply(x, save) {
    n = x; ph.style.setProperty('--rb', n + 'px'); if (r) { r.value = n; v.textContent = n; }
    if (save) { try { localStorage.setItem(KEY, String(n)); } catch (e) { } }
    window.appRobotClamp && appRobotClamp();
  }
  if (r) r.addEventListener('input', () => apply(+r.value, true));
  apply(n, false);
})();

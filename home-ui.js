(function () {
  const $ = id => document.getElementById(id);
  const pill = () => { const g = $('guestPill'); if (g) g.hidden = localStorage.getItem('is_guest') === 'false'; };
/* ---- Home: Today / Planner sections (tap or swipe) ---- */
  const segs = [...document.querySelectorAll('.hseg button')]; let cur = 0;
  function pane(n) { cur = n; $('panes').style.transform = 'translateX(' + (-100 * n) + '%)'; segs.forEach((s, i) => s.classList.toggle('on', i === n)); }
  segs.forEach((s, i) => s.addEventListener('click', () => pane(i)));
  let sx = 0, sy = 0, skip = false;
  const clip = document.querySelector('.panes-clip');
  clip.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; skip = !!e.target.closest('#plWeek,.tt-wrap,input,select,textarea'); }, { passive: true });
  clip.addEventListener('touchend', e => {
    if (skip) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dy) < 45) pane(dx < 0 ? 1 : 0);
  }, { passive: true });

  /* ---- timetable: start on today's card ---- */
  setTimeout(() => { const w = document.querySelector('#scheduleGrid .tt-wrap'), t = w && w.querySelector('.tt-day.today'); if (t) w.scrollLeft = t.offsetLeft - w.offsetLeft - 2; }, 400);

    pill();
})();

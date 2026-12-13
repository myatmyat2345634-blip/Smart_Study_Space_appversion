/* ===== App shell logic: opening screen, sign in, tabs, Home sections ===== */
(function () {
  const $ = id => document.getElementById(id), ls = localStorage;
  const N = (t) => { try { return window.Prefs && Prefs.lang === 'my' ? t : t; } catch (e) { return t; } };
  const pill = () => {};

  /* ---- opening screen ---- */
  const name = ls.getItem('profile_name') || '';
  if (ls.getItem('is_guest') === 'false') {
    $('line1').textContent = name ? 'Welcome back, ' + name : 'Welcome back';
    $('signedNote').innerHTML = 'Not you? <button class="not-you" id="notYou" type="button">Sign out</button>';
    $('notYou').onclick = e => { e.stopPropagation(); ls.setItem('is_guest', 'true'); $('line1').textContent = 'All your courses in one place'; $('signedNote').textContent = ''; pill(); };
  }
  [['title', 1000], ['line1', 2100], ['line2', 2100], ['line3', 2100], ['tapHint', 3400], ['signedNote', 3600]].forEach(a => setTimeout(() => $(a[0]).classList.add('in'), a[1]));
  const pc = $('particles');
  for (let i = 0; i < 18; i++) { const p = document.createElement('div'); p.className = 'particle'; const s = Math.random() * 8 + 4; p.style.cssText = `width:${s}px;height:${s}px;left:${Math.random() * 100}%;animation-duration:${Math.random() * 8 + 6}s;animation-delay:${Math.random() * 5}s`; pc.appendChild(p); }

  let left = false;
  function enter() { if (left) return; left = true; $('splash').classList.add('leaving'); setTimeout(() => { location.href = 'home.html'; }, 380); }
  function guestEnter() { if (ls.getItem('is_guest') !== 'false') ls.setItem('is_guest', 'true'); closeAuth(); enter(); }
  $('splash').addEventListener('click', () => { if (!$('auth').classList.contains('show')) guestEnter(); });
  $('splash').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); guestEnter(); } });

  /* ---- log in / sign up sheet ---- */
  let isSignUp = false;
  const f = { n: $('nameInput'), e: $('emailInput'), p: $('passwordInput'), c: $('confirmPasswordInput') };
  const er = { n: $('nameError'), e: $('emailError'), p: $('passwordError'), c: $('confirmError') };
  const clear = () => { for (const k in f) { f[k].classList.remove('error'); er[k].classList.remove('visible'); } };
  function setMode(s) {
    isSignUp = s; clear();
    $('modalTitle').textContent = s ? 'Create Account' : 'Log in';
    $('modalSubtitle').textContent = s ? 'Sign up to start saving your data on this device.' : 'Log in to save all your data on this device.';
    $('submitBtnText').textContent = s ? 'Sign up' : 'Log in';
    $('nameFieldGroup').hidden = !s; $('confirmFieldGroup').hidden = !s;
    f.p.autocomplete = s ? 'new-password' : 'current-password';
    $('authSwitchText').innerHTML = s ? 'Already have an account? <a href="#" data-switch>Log in</a>' : 'Don’t have an account? <a href="#" data-switch>Sign up</a>';
  }
  function openAuth(s) { setMode(!!s); $('auth').classList.add('show'); }
  function closeAuth() { $('auth').classList.remove('show'); }
  window.openAuth = openAuth;
  $('closeLoginBtn').onclick = closeAuth; $('guestBtn').onclick = guestEnter;
  $('auth').addEventListener('click', e => { if (e.target === $('auth')) closeAuth(); });
  $('authSwitchText').addEventListener('click', e => { if (e.target.closest('[data-switch]')) { e.preventDefault(); setMode(!isSignUp); } });
  $('splashLogin').addEventListener('click', e => { e.stopPropagation(); openAuth(false); });
  $('authForm').addEventListener('submit', e => {
    e.preventDefault(); clear(); let ok = true;
    const bad = k => { f[k].classList.add('error'); er[k].classList.add('visible'); ok = false; };
    if (isSignUp && !f.n.value.trim()) bad('n');
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(f.e.value.trim())) bad('e');
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(f.p.value)) bad('p');
    if (isSignUp && f.p.value !== f.c.value) bad('c');
    if (!ok) return;
    const email = f.e.value.trim(); let nm;
    if (isSignUp) nm = f.n.value.trim();
    else if (ls.getItem('profile_email') === email && ls.getItem('profile_name')) nm = ls.getItem('profile_name');
    else { nm = email.split('@')[0]; nm = nm.charAt(0).toUpperCase() + nm.slice(1); }
    ls.setItem('profile_name', nm); ls.setItem('profile_email', email); ls.setItem('is_guest', 'false');
    if (window.migrateGuestData) migrateGuestData();
    closeAuth(); pill();
    enter();
  });

  })();

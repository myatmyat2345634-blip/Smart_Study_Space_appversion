/* ==========================================================
   Guest mode storage — load this FIRST on every page.
   - Not signed in (guest): study data goes to sessionStorage,
     so it is forgotten as soon as the tab/browser is closed.
   - Signed in: data is saved in localStorage like normal.
   Login info and preferences always stay in localStorage.
   ========================================================== */
(function () {
    if (window.__guestStorageReady) return;
    window.__guestStorageReady = true;

    let ls, ss;
    try { ls = window.localStorage; ss = window.sessionStorage; } catch (e) { return; }

    // keys that are never treated as "study records"
    const KEEP = /^(is_guest|profile_|currentUser|pref_|app_)/;

    const P = Storage.prototype;
    const rawGet = P.getItem, rawSet = P.setItem, rawRemove = P.removeItem;

    // first visit: nobody has signed in yet, so they are a guest
    if (rawGet.call(ls, 'is_guest') === null) rawSet.call(ls, 'is_guest', 'true');

    const isGuest = () => rawGet.call(ls, 'is_guest') !== 'false';
    const toSession = (self, key) => self === ls && isGuest() && !KEEP.test(String(key));

    P.getItem = function (k) { return toSession(this, k) ? rawGet.call(ss, k) : rawGet.call(this, k); };
    P.setItem = function (k, v) { return toSession(this, k) ? rawSet.call(ss, k, v) : rawSet.call(this, k, v); };
    P.removeItem = function (k) { return toSession(this, k) ? rawRemove.call(ss, k) : rawRemove.call(this, k); };

    window.isGuestMode = isGuest;

    // When a guest signs up / logs in, keep what they just did.
    // Call this AFTER is_guest has been set to 'false'.
    window.migrateGuestData = function () {
        const keys = [];
        for (let i = 0; i < ss.length; i++) keys.push(ss.key(i));
        keys.forEach(k => {
            if (KEEP.test(k) || /^(guest_|pomo_|sw_)/.test(k)) return;
            const val = rawGet.call(ss, k);
            const existing = rawGet.call(ls, k);
            if (existing === null) {
                rawSet.call(ls, k, val);
            } else if (k === 'study_focus_history') {
                try { rawSet.call(ls, k, JSON.stringify([].concat(JSON.parse(existing), JSON.parse(val)))); } catch (e) { }
            }
            rawRemove.call(ss, k);
        });
    };

    // Small reminder bar for guests
    function showBanner() {
        if (!isGuest() || document.body.hasAttribute('data-no-guest-banner')) return;
        if (rawGet.call(ss, 'guest_banner_off')) return;

        const style = document.createElement('style');
        style.textContent = '#guestBanner{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 12px;padding:8px 44px 8px 14px;position:relative;text-align:center;font:500 .82rem Inter,system-ui,sans-serif;color:#e0f2fe;background:linear-gradient(90deg,#0c2a4a,#0b3a63);border-bottom:1px solid rgba(56,189,248,.35)}#guestBanner a{color:#fff;font-weight:700;text-decoration:underline}#guestBanner button{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:30px;height:30px;border:0;border-radius:50%;background:none;color:#bae6fd;cursor:pointer;font-size:1rem}#guestBanner button:hover{background:rgba(255,255,255,.12)}';
        document.head.appendChild(style);

        const bar = document.createElement('div');
        bar.id = 'guestBanner';
        bar.innerHTML = '<span>👤 Guest mode — your work is not saved when you leave.</span><a href="index.html?auth=signup">Sign up to keep it</a><button type="button" aria-label="Dismiss">✕</button>';
        bar.querySelector('button').onclick = () => { rawSet.call(ss, 'guest_banner_off', '1'); bar.remove(); };
        document.body.insertBefore(bar, document.body.firstChild);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showBanner);
    else showBanner();
})();
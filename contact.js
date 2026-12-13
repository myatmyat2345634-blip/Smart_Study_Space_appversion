/* ==========================================================================
   CONTACT LINKS  —  the ONLY place you need to edit.
   Paste your link between the quotes. Leave '' (empty) if you don't have one yet:
   that icon stays greyed out and is not clickable until you add a link.

   Example:  tiktok: 'https://www.tiktok.com/@yourname',
   ========================================================================== */
window.CONTACT_LINKS = {
    tiktok:   '',   // TikTok   — e.g. https://www.tiktok.com/@yourname
    facebook: '',   // Facebook — e.g. https://www.facebook.com/yourpage
    twitter:  '',   // Twitter / X — e.g. https://x.com/yourname
    telegram: ''    // Telegram — e.g. https://t.me/yourname
};
window.CONTACT_EMAIL = 'myatmyat2345634@gmail.com';   // Gmail: used by the Gmail icon AND the Feedback box on the profile page
window.CONTACT_TITLE = 'Contact us';   // the small label next to the icons

/* ----------------------------------------------------------------------------
   Below this line: the code that shows the icons in the footer of every page.
   You do not need to change anything below.
   ---------------------------------------------------------------------------- */
(function () {
    var ICONS = {
        tiktok:   '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>',
        facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14.2 22v-8.2h2.8l.5-3.4h-3.3V8.3c0-1 .4-1.7 1.8-1.7h1.6V3.5c-.3 0-1.3-.2-2.4-.2-2.6 0-4.3 1.6-4.3 4.4v2.7H8v3.4h2.9V22h3.3z"/></svg>',
        twitter:  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>',
        telegram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="M21 4 3 11l6 2.4L11 20l3.2-3.7L19 19.8 21 4z"/><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="M9 13.4 21 4"/></svg>'
    };
    ICONS.gmail = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M4 7.5l8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function isMobile() {
        return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
               (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));      // iPad
    }
    function enc(t) { return encodeURIComponent(t || ''); }
    // Builds the "write an email to the developer" link (optionally with subject + message already filled in)
    window.contactMailUrl = function (subject, body) {
        var to = (window.CONTACT_EMAIL || '').trim();
        if (isMobile()) {                                                             // phone / tablet: open the Gmail / Mail app
            var q = [];
            if (subject) q.push('subject=' + enc(subject));
            if (body) q.push('body=' + enc(body));
            return 'mailto:' + to + (q.length ? '?' + q.join('&') : '');
        }
        return 'https://mail.google.com/mail/?view=cm&fs=1&to=' + enc(to) +          // computer: Gmail website, new tab
               (subject ? '&su=' + enc(subject) : '') + (body ? '&body=' + enc(body) : '');
    };
    window.contactMailIsWeb = function () { return !isMobile(); };
    var NAMES = { tiktok: 'TikTok', facebook: 'Facebook', twitter: 'Twitter', telegram: 'Telegram', gmail: 'Gmail' };
    var ORDER = ['tiktok', 'facebook', 'twitter', 'telegram', 'gmail'];

    var CSS = '.contact-us{flex:0 0 100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 12px;margin:0 0 10px}' +
        '.contact-us .cu-label{font-size:.82rem;font-weight:600;color:var(--mut,#94a3b8);margin-right:2px}' +
        '.contact-us .cu-btn{width:40px;height:40px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;' +
        'background:var(--in,#0b111d);border:1px solid var(--line,#2a3650);color:var(--tx,#e8edf6);text-decoration:none;' +
        'transition:transform .2s,border-color .2s,color .2s,box-shadow .2s}' +
        '.contact-us .cu-btn svg{width:19px;height:19px;display:block}' +
        '.contact-us a.cu-btn:hover,.contact-us a.cu-btn:focus-visible{transform:translateY(-2px);border-color:var(--acc,#38bdf8);color:var(--acc,#38bdf8);box-shadow:0 8px 18px -8px var(--acc,#38bdf8);outline:0}' +
        '.contact-us span.cu-btn{opacity:.45;cursor:not-allowed}' +
        '@media(max-width:480px){.contact-us{gap:8px 10px}.contact-us .cu-label{flex:0 0 100%;text-align:center;margin:0}.contact-us .cu-btn{width:38px;height:38px}}' +
        '.contact-us .cu-note{flex:0 0 100%;text-align:center;font-size:.78rem;line-height:1.5;color:var(--mut,#94a3b8)}.contact-us .cu-note b{color:var(--tx,#e8edf6);font-weight:600;user-select:all;-webkit-user-select:all;overflow-wrap:anywhere}' +
        '.contact-standalone{position:fixed;left:0;right:0;bottom:12px;z-index:5;margin:0;pointer-events:none}' +
        '.contact-standalone>*{pointer-events:auto}';

    var noteTimer;
    function showMailNote() {
        var box = document.querySelector('.contact-us'); if (!box) return;
        var addr = (window.CONTACT_EMAIL || '').trim();
        var note = box.querySelector('.cu-note');
        if (!note) { note = document.createElement('div'); note.className = 'cu-note'; box.appendChild(note); }
        note.textContent = '';
        note.appendChild(document.createTextNode((window.contactMailIsWeb() ? 'Opening Gmail in a new tab… ' : 'Opening your email app… ') +
            'If it does not open, write to: '));
        var b = document.createElement('b'); b.textContent = addr; note.appendChild(b);
        try {   // also copy the address, when the browser allows it (silently ignored if not)
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(addr).then(function () {
                    if (note.parentNode) note.appendChild(document.createTextNode(' (copied)'));
                }, function () { });
            }
        } catch (e) { }
        clearTimeout(noteTimer); noteTimer = setTimeout(function () { if (note.parentNode) note.remove(); }, 12000);
    }

    function build() {
        if (document.querySelector('.contact-us')) return;
        var links = window.CONTACT_LINKS || {};
        var box = document.createElement('div');
        box.className = 'contact-us';
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', window.CONTACT_TITLE || 'Contact us');

        var label = document.createElement('span');
        label.className = 'cu-label';
        label.textContent = window.CONTACT_TITLE || 'Contact us';
        box.appendChild(label);

        ORDER.forEach(function (key) {
            var url = key === 'gmail' ? (window.CONTACT_EMAIL ? window.contactMailUrl() : '') : (links[key] || '').trim();
            var el;
            if (url) {
                el = document.createElement('a');
                el.href = url;
                if (key !== 'gmail' || window.contactMailIsWeb()) { el.target = '_blank'; el.rel = 'noopener noreferrer'; }   // mailto: (phones) must not open a new tab
                if (key === 'gmail') { el.title = 'Email: ' + window.CONTACT_EMAIL; el.addEventListener('click', showMailNote); }
                el.title = NAMES[key];
                el.setAttribute('aria-label', NAMES[key]);
            } else {
                el = document.createElement('span');          // no link yet → greyed out, not clickable
                el.title = NAMES[key] + ' — link coming soon';
                el.setAttribute('aria-label', NAMES[key] + ' (coming soon)');
                el.setAttribute('aria-disabled', 'true');
            }
            el.className = 'cu-btn cu-' + key;
            el.innerHTML = ICONS[key];
            box.appendChild(el);
        });

        var style = document.createElement('style');
        style.textContent = CSS;
        document.head.appendChild(style);

        var footer = document.querySelector('.site-footer');
        if (footer) footer.insertBefore(box, footer.firstChild);      // top of the footer, above the © line
        else { box.classList.add('contact-standalone'); document.body.appendChild(box); }   // pages without a footer (login)
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
    else build();
})();
/* Smart Study Space icon set: one consistent line-icon style, uses currentColor.
   Usage in HTML:  <svg class="ic"><use href="#i-calendar"/></svg>
   Usage in JS:    `${I('calendar')}`   or   I('heart','ic-fill')                  */
(function () {
  var P = {
    logo: '<path d="M12 2.5 2.5 7.5 12 12.5l9.5-5L12 2.5z"/><path d="M2.5 12 12 17l9.5-5"/><path d="M2.5 16.5 12 21.5l9.5-5"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.2 2.2"/><path d="M9.5 2.5h5"/><path d="M12 2.5v3.5"/>',
    stopwatch: '<circle cx="12" cy="14" r="7.5"/><path d="M12 14l2.8-3.2"/><path d="M9.5 2.5h5"/><path d="M12 2.5v4"/><path d="M19 6.5l1.4-1.4"/>',
    hourglass: '<path d="M6 2.5h12"/><path d="M6 21.5h12"/><path d="M7.5 2.5v3.8a5 5 0 002.2 4.1L12 12l-2.3 1.6a5 5 0 00-2.2 4.1v3.8"/><path d="M16.5 2.5v3.8a5 5 0 01-2.2 4.1L12 12l2.3 1.6a5 5 0 012.2 4.1v3.8"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="3.5"/><path d="M3 10h18"/><path d="M8 2.5v4"/><path d="M16 2.5v4"/>',
    'calendar-days': '<rect x="3" y="4.5" width="18" height="16.5" rx="3.5"/><path d="M3 10h18"/><path d="M8 2.5v4"/><path d="M16 2.5v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/>',
    'list-check': '<path d="M10.5 6h10.5"/><path d="M10.5 12h10.5"/><path d="M10.5 18h10.5"/><path d="M3 6l1.5 1.5L7 4.8"/><path d="M3 12l1.5 1.5L7 10.8"/><path d="M3 18l1.5 1.5L7 16.8"/>',
    link: '<path d="M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1-1"/>',
    'chevron-left': '<path d="M15 5l-7 7 7 7"/>',
    'chevron-right': '<path d="M9 5l7 7-7 7"/>',
    'arrow-left': '<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>',
    x: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v4a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h4"/>',
    download: '<path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/>',
    tray: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    books: '<rect x="3" y="3.5" width="5" height="17" rx="1.5"/><rect x="10" y="3.5" width="5" height="17" rx="1.5"/><path d="M17 5.6l3.9.9-3.6 14.3-3.9-.9z"/>',
    pencil: '<path d="M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
    folder: '<path d="M3 7a2 2 0 012-2h4l2 2.5h8a2 2 0 012 2V18a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="3.5"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
    save: '<path d="M4 6a3 3 0 013-3h9l4 4v11a3 3 0 01-3 3H7a3 3 0 01-3-3V6z"/><path d="M8 3v5h7V3"/><path d="M8 21v-6h8v6"/>',
    book: '<path d="M5 4.5A2.5 2.5 0 017.5 2H19v15H7.5A2.5 2.5 0 005 19.5v-15z"/><path d="M5 19.5A2.5 2.5 0 007.5 22H19v-5"/>',
    'file-text': '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/>',
    'file-pdf': '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z"/><path d="M14 3v5h5"/><path d="M9 18v-5h1.8a1.5 1.5 0 010 3H9"/>',
    video: '<rect x="3" y="5.5" width="13.5" height="13" rx="3.5"/><path d="M16.5 10.5l4.5-2.7v8.4l-4.5-2.7"/>',
    headphones: '<path d="M4 15v-3a8 8 0 0116 0v3"/><rect x="3" y="14" width="4" height="7" rx="2"/><rect x="17" y="14" width="4" height="7" rx="2"/>',
    paperclip: '<path d="M20 11.5l-8.2 8.2a5 5 0 01-7-7l8.5-8.5a3.3 3.3 0 014.7 4.7l-8.5 8.5a1.7 1.7 0 01-2.4-2.4l7.8-7.8"/>',
    alert: '<path d="M12 3.5l9.5 16.5h-19L12 3.5z"/><path d="M12 10v4.5"/><path d="M12 17.6v.01"/>',
    'check-square': '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M8 12.5l3 3 5-6"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    play: '<path d="M7.5 4.5v15L19.5 12z"/>',
    heart: '<path d="M12 20s-7.5-4.6-9-9.3A4.8 4.8 0 0112 6.6a4.8 4.8 0 019 4.1C19.5 15.4 12 20 12 20z"/>',
    move: '<path d="M15 4l5 5-5 5"/><path d="M4 20v-7a4 4 0 014-4h12"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5h6V3.5a1 1 0 00-1-1h-4a1 1 0 00-1 1z"/><path d="M9 12h6M9 16h4"/>',
    keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="3.5"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01"/><path d="M7.5 14h9"/>',
    shuffle: '<path d="M3 7h3c4 0 5 10 9 10h6"/><path d="M3 17h3c1.8 0 2.9-1.6 4-3.5"/><path d="M15 7h6"/><path d="M18 4l3 3-3 3"/><path d="M18 14l3 3-3 3"/>',
    sliders: '<path d="M4 7h9"/><path d="M17 7h3"/><path d="M4 17h3"/><path d="M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8L12 3.5z"/>',
    sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M19 16v4M17 18h4"/>',
    tree: '<path d="M12 21v-6"/><path d="M12 15c-4 0-6.5-2.5-6.5-5.5 0-2 1.2-3.4 2.8-4C9 3.4 10.4 2.5 12 2.5s3 .9 3.7 3c1.6.6 2.8 2 2.8 4 0 3-2.5 5.5-6.5 5.5z"/>',
    sprout: '<path d="M12 21v-9"/><path d="M12 12c0-4-3-6.5-7.5-6.5C4.5 10 7.5 12 12 12z"/><path d="M12 14c0-3 2.2-5 7-5 0 4-2.7 5-7 5z"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.2 4"/><path d="M6.5 6.6C3.7 8.3 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.4 4.5-1"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.2 9.3a2.9 2.9 0 015.6 1c0 1.9-2.8 2.4-2.8 4"/><path d="M12 17.6v.01"/>'
  };
  window.ICONS = P;
  window.I = function (name, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  };
  function mount() {
    if (document.getElementById('icon-sprite')) return;
    var s = '<svg id="icon-sprite" xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">';
    for (var k in P) s += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + P[k] + '</symbol>';
    document.body.insertAdjacentHTML('afterbegin', s + '</svg>');
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
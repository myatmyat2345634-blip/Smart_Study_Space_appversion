/* ==========================================================
   theme.js — load in <head> AFTER storage.js and art.js.
   - Dark / light mode
   - Season mode (whole system colors + trees + Pomodoro tree + robot outfit)
   - English / Myanmar language
   - Floating robot companion
   Preferences are saved in localStorage (pref_*), also for guests.
   ========================================================== */
(function () {
    'use strict';
    if (window.Prefs) return;

    const html = document.documentElement;
    const KEY = { theme: 'pref_theme', season: 'pref_season', lang: 'pref_lang', robot: 'pref_robot' };
    const rd = (k, d) => { try { return localStorage.getItem(KEY[k]) || d; } catch (e) { return d; } };
    const wr = (k, v) => { try { localStorage.setItem(KEY[k], v); } catch (e) { } };
    const state = { theme: rd('theme', 'dark'), season: rd('season', 'default'), lang: rd('lang', 'en'), robot: rd('robot', 'on') };

    const autoSeason = () => { const m = new Date().getMonth(); return m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'autumn' : 'winter'; };
    const effSeason = () => (state.season === 'auto' ? autoSeason() : state.season);

    function applyAttrs() {
        html.dataset.theme = state.theme;
        html.dataset.season = effSeason();
        html.dataset.lang = state.lang;
        html.lang = state.lang === 'my' ? 'my' : 'en';
    }
    applyAttrs();

    /* ---------------------------------------------------------- CSS */
    const CSS = `
:root{--bg:#0a0e16;--in:#0b111d;--p1:#141b2b;--p2:#101624;--p3:#1d2740;--line:#2a3650;--hover:#121b2f;
 --danger-txt:#fca5a5;--warn-txt:#fde047;--info-txt:#7dd3fc;--ok-txt:#4ade80}
html[data-theme=light]{color-scheme:light;--bg:#e9eff8;--in:#f1f5fb;--p1:#ffffff;--p2:#f7f9fd;--p3:#e3ebf6;--line:#d2dcec;--hover:#e7effb;
 --text-main:#0f172a;--text-muted:#56667f;--tx:#0f172a;--mut:#56667f;--bg-primary:#e9eff8;--bg-secondary:#f4f7fb;--bg-card:#ffffff;--border-color:#d2dcec;
 --bg-dark:#e9eff8;--card-bg:#ffffff;--card-inner:#f1f5fb;--card-border:#d2dcec;--bg-color:#e9eff8;--glow:#0284c7;--acc:#0369a1;--accent-sky:#0284c7;
 --success-bg:rgba(34,197,94,.14);--danger-bg:rgba(239,68,68,.1);
 --danger-txt:#b91c1c;--warn-txt:#a16207;--info-txt:#0369a1;--ok-txt:#15803d}
html[data-theme=light] body{background:radial-gradient(1000px 520px at 85% -8%,#d6e6fb 0%,transparent 60%),radial-gradient(800px 420px at -10% 10%,#e2f1fb 0%,transparent 55%),var(--bg)}
html[data-theme=light] header{background:rgba(255,255,255,.82)}
html[data-theme=light] .card,html[data-theme=light] .sidebar-card,html[data-theme=light] .workspace-card,html[data-theme=light] .set-card,html[data-theme=light] .forest-card,html[data-theme=light] .metric-card{box-shadow:0 18px 40px -26px rgba(30,64,130,.35)}
html[data-theme=light] .modal-overlay{background:rgba(15,23,42,.42)}
html[data-theme=light] div[style*="rgba(15, 23, 42, 0.6)"]{background:rgba(255,255,255,.75)!important;border-top-color:var(--line)!important}
html[data-theme=light] .tree{background:rgba(2,132,199,.06);border-color:rgba(2,132,199,.2)}
.viewer-overlay,.done-box{color:#F8FAFC;--text-main:#F8FAFC;--text-muted:#94A3B8;--p1:#141b2b;--p3:#1d2740;--in:#0b111d;--line:#2a3650}

/* ================= SEASONAL SYSTEM PALETTES ================= */

/* 🌸 SPRING — Sakura Pink & Soft Mint */
html[data-season="spring"]{
 --bg:#130d14;--in:#1a111c;--p1:#211624;--p2:#1b121e;--p3:#2d1e31;--line:#442d4a;--hover:#2a1b2e;
 --card-bg:#211624;--card-inner:#1a111c;--card-border:#442d4a;--bg-dark:#130d14;--bg-color:#130d14;
 --accent:#f472b6;--acc:#f472b6;--accent-sky:#f472b6;--glow:#ec4899;
}
html[data-season="spring"] body{
 background:radial-gradient(950px 500px at 85% -8%,rgba(244,114,182,.22) 0%,transparent 60%),
            radial-gradient(750px 420px at -10% 10%,rgba(52,211,153,.14) 0%,transparent 55%),var(--bg);
}
html[data-theme="light"][data-season="spring"]{
 --bg:#fdf2f7;--in:#fce7f1;--p1:#ffffff;--p2:#fff8fb;--p3:#f9d8e7;--line:#f1c4d8;--hover:#fce7f1;
 --card-bg:#ffffff;--card-inner:#fce7f1;--card-border:#f1c4d8;--bg-dark:#fdf2f7;--bg-color:#fdf2f7;
 --accent:#db2777;--acc:#be185d;--accent-sky:#db2777;--glow:#ec4899;
}
html[data-theme="light"][data-season="spring"] body{
 background:radial-gradient(950px 500px at 85% -8%,#fbcfe8 0%,transparent 60%),
            radial-gradient(750px 420px at -10% 10%,#d1fae5 0%,transparent 55%),var(--bg);
}

/* ☀️ SUMMER — Ocean Teal & Warm Sun Gold */
html[data-season="summer"]{
 --bg:#081418;--in:#0c1d22;--p1:#10262d;--p2:#0d2026;--p3:#16343d;--line:#214a56;--hover:#142f38;
 --card-bg:#10262d;--card-inner:#0c1d22;--card-border:#214a56;--bg-dark:#081418;--bg-color:#081418;
 --accent:#2dd4bf;--acc:#2dd4bf;--accent-sky:#2dd4bf;--glow:#14b8a6;
}
html[data-season="summer"] body{
 background:radial-gradient(950px 500px at 85% -8%,rgba(45,212,191,.22) 0%,transparent 60%),
            radial-gradient(750px 420px at -10% 10%,rgba(250,204,21,.14) 0%,transparent 55%),var(--bg);
}
html[data-theme="light"][data-season="summer"]{
 --bg:#ecfdf9;--in:#dffaf3;--p1:#ffffff;--p2:#f4fefb;--p3:#ccf5ea;--line:#b2e8da;--hover:#dffaf3;
 --card-bg:#ffffff;--card-inner:#dffaf3;--card-border:#b2e8da;--bg-dark:#ecfdf9;--bg-color:#ecfdf9;
 --accent:#0d9488;--acc:#0f766e;--accent-sky:#0d9488;--glow:#14b8a6;
}
html[data-theme="light"][data-season="summer"] body{
 background:radial-gradient(950px 500px at 85% -8%,#99f6e4 0%,transparent 60%),
            radial-gradient(750px 420px at -10% 10%,#fef08a 0%,transparent 55%),var(--bg);
}

/* 🍁 AUTUMN — Cozy Amber, Maple & Espresso */
html[data-season="autumn"]{
 --bg:#16100b;--in:#1f160f;--p1:#271c13;--p2:#211710;--p3:#35261a;--line:#4d3726;--hover:#312318;
 --card-bg:#271c13;--card-inner:#1f160f;--card-border:#4d3726;--bg-dark:#16100b;--bg-color:#16100b;
 --accent:#f59e0b;--acc:#f59e0b;--accent-sky:#f59e0b;--glow:#d97706;
}
html[data-season="autumn"] body{
 background:radial-gradient(950px 500px at 85% -8%,rgba(245,158,11,.22) 0%,transparent 60%),
            radial-gradient(750px 420px at -10% 10%,rgba(239,68,68,.14) 0%,transparent 55%),var(--bg);
}
html[data-theme="light"][data-season="autumn"]{
 --bg:#fdf6ee;--in:#faebd9;--p1:#ffffff;--p2:#fffaf4;--p3:#f5dec2;--line:#ebd0b0;--hover:#faebd9;
 --card-bg:#ffffff;--card-inner:#faebd9;--card-border:#ebd0b0;--bg-dark:#fdf6ee;--bg-color:#fdf6ee;
 --accent:#d97706;--acc:#b45309;--accent-sky:#d97706;--glow:#f59e0b;
}
html[data-theme="light"][data-season="autumn"] body{
 background:radial-gradient(950px 500px at 85% -8%,#fde68a 0%,transparent 60%),
            radial-gradient(750px 420px at -10% 10%,#fed7aa 0%,transparent 55%),var(--bg);
}

/* ❄️ WINTER — Frost Ice Blue & Slate */
html[data-season="winter"]{
 --bg:#09101c;--in:#0e1829;--p1:#132036;--p2:#101b2e;--p3:#1b2d4a;--line:#2a436b;--hover:#182842;
 --card-bg:#132036;--card-inner:#0e1829;--card-border:#2a436b;--bg-dark:#09101c;--bg-color:#09101c;
 --accent:#7dd3fc;--acc:#7dd3fc;--accent-sky:#7dd3fc;--glow:#38bdf8;
}
html[data-season="winter"] body{
 background:radial-gradient(950px 500px at 85% -8%,rgba(125,211,252,.24) 0%,transparent 60%),
            radial-gradient(750px 420px at -10% 10%,rgba(165,180,252,.16) 0%,transparent 55%),var(--bg);
}
html[data-theme="light"][data-season="winter"]{
 --bg:#eef5fc;--in:#e1ecf8;--p1:#ffffff;--p2:#f6faff;--p3:#d3e4f6;--line:#bfd6ee;--hover:#e1ecf8;
 --card-bg:#ffffff;--card-inner:#e1ecf8;--card-border:#bfd6ee;--bg-dark:#eef5fc;--bg-color:#eef5fc;
 --accent:#0284c7;--acc:#0369a1;--accent-sky:#0284c7;--glow:#38bdf8;
}
html[data-theme="light"][data-season="winter"] body{
 background:radial-gradient(950px 500px at 85% -8%,#bae6fd 0%,transparent 60%),
            radial-gradient(750px 420px at -10% 10%,#c7d2fe 0%,transparent 55%),var(--bg);
}

/* Primary button & active segmented pills adapt to season accent */
html[data-season="spring"] .btn-primary,
html[data-season="spring"] .seg button.on{
 background:linear-gradient(135deg,#db2777,#f472b6);border-color:transparent;color:#fff;
}
html[data-season="summer"] .btn-primary,
html[data-season="summer"] .seg button.on{
 background:linear-gradient(135deg,#0d9488,#2dd4bf);border-color:transparent;color:#042f2e;
}
html[data-season="autumn"] .btn-primary,
html[data-season="autumn"] .seg button.on{
 background:linear-gradient(135deg,#d97706,#f59e0b);border-color:transparent;color:#fff;
}
html[data-season="winter"] .btn-primary,
html[data-season="winter"] .seg button.on{
 background:linear-gradient(135deg,#0284c7,#7dd3fc);border-color:transparent;color:#082f49;
}

body,header,.card,.sidebar-card,.workspace-card,.set-card,.forest-card,.metric-card,.btn{
 transition:background-color .25s ease,border-color .25s ease,color .2s ease;
}

html[data-lang=my],html[data-lang=my] *{font-family:'Noto Sans Myanmar','Myanmar Text','Padauk',Inter,sans-serif!important}
html[data-lang=my] body{line-height:1.7}

/* segmented switch (profile settings) */
.seg{display:flex;flex-wrap:wrap;gap:6px}
.seg button{border:1px solid var(--line);background:var(--in);color:var(--text-main);padding:9px 14px;min-height:40px;border-radius:999px;cursor:pointer;font-weight:600;font-size:.85rem;transition:.2s}
.seg button:hover{border-color:var(--accent,#38bdf8)}
.seg button.on{background:linear-gradient(135deg,#0284c7,#38bdf8);border-color:transparent;color:#fff}
.set-row{display:flex;flex-direction:column;gap:8px;padding:14px 0;border-top:1px solid var(--line)}
.set-row:first-of-type{border-top:0}
.set-row>label{font-size:.8rem;color:var(--text-muted);font-weight:600;letter-spacing:.03em}


/* profile photo in the header avatar (all pages) */
.user-avatar.has-img{background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;color:transparent!important}
`;
    const styleEl = document.createElement('style');
    styleEl.id = 'themeStyles';
    styleEl.textContent = CSS;
    document.head.appendChild(styleEl);

    /* ---------------------------------------------------------- Language */
    const MY_FONT = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Myanmar:wght@400;500;600;700&display=swap';
    function ensureMyFont() {
        if (state.lang !== 'my' || document.getElementById('myFont')) return;
        const l = document.createElement('link'); l.id = 'myFont'; l.rel = 'stylesheet'; l.href = MY_FONT; document.head.appendChild(l);
    }

    const DICT = {
        'Edit': 'ပြင်ဆင်မည်', '✏️ Edit': '✏️ ပြင်ဆင်မည်', 'Edit Profile': 'ကိုယ်ရေးအချက်အလက် ပြင်ဆင်မည်', 'Change photo': 'ဓာတ်ပုံ ပြောင်းမည်', 'Remove photo': 'ဓာတ်ပုံ ဖယ်ရှားမည်',
        'Display name': 'အမည်', '💬 Send Feedback': '💬 အကြံပြုချက် ပို့မည်', 'Send': 'ပို့မည်', 'Write your message here...': 'သင့်စာကို ဤနေရာတွင် ရေးပါ...',
        'If there are any problems or bugs, you can message the developer here.': 'ပြဿနာ သို့မဟုတ် bug တစ်ခုခု တွေ့ပါက ဤနေရာတွင် developer ထံ စာပို့နိုင်ပါသည်။',
        'Homepage': 'ပင်မစာမျက်နှာ', 'Courses': 'ဘာသာရပ်များ', 'Quiz': 'ဉာဏ်စမ်းမေးခွန်း', 'Profile': 'ကိုယ်ရေးအကျဉ်း',
        '⏱️ Pomodoro': '⏱️ ပိုမိုဒိုရို', 'Pomodoro': 'ပိုမိုဒိုရို', '⏱️ Pomodoro Space': '⏱️ ပိုမိုဒိုရို နေရာ', '⏳ Timer': '⏳ အချိန်မှတ်', '⏱️ Stopwatch': '⏱️ စက္ကန့်နာရီ',
        'Study Time (Mins)': 'လေ့လာချိန် (မိနစ်)', 'Reset': 'ပြန်စမည်', 'Pause': 'ခဏရပ်မည်', 'Start Focus Session': 'အာရုံစူးစိုက်ချိန် စတင်မည်', 'Start Stopwatch': 'စက္ကန့်နာရီ စတင်မည်',
        '🌳 Stop & Plant Tree': '🌳 ရပ်၍ သစ်ပင်စိုက်မည်', 'Your timer is done!': 'သင့်အချိန်မှတ် ပြီးဆုံးပါပြီ!', 'Your tree is fully grown.': 'သင့်သစ်ပင် အပြည့်အဝ ကြီးထွားပါပြီ။', 'Add to my forest': 'ကျွန်ုပ်၏ တောအုပ်သို့ ထည့်မည်',
        'Cancel': 'ပယ်ဖျက်မည်', 'Close': 'ပိတ်မည်', 'Delete': 'ဖျက်မည်', 'Download': 'ဒေါင်းလုဒ်', 'Save Changes': 'ပြောင်းလဲမှုများ သိမ်းမည်', 'Save Event': 'ပွဲစဉ် သိမ်းမည်', 'Save Entry': 'သိမ်းမည်', 'Track': 'ခြေရာခံမည်', 'Add Task': 'လုပ်ငန်း ထည့်မည်', 'Minimize': 'ချုံ့မည်', 'File': 'ဖိုင်',
        'Log in': 'ဝင်ရောက်မည်', 'Sign up': 'စာရင်းသွင်းမည်', 'Sign In': 'ဝင်ရောက်မည်', 'Continue as guest': 'ဧည့်သည်အဖြစ် ဆက်သွားမည်', 'Tap to continue': 'ဆက်သွားရန် ထိပါ', 'Click to continue': 'ဆက်သွားရန် နှိပ်ပါ',
        '👤 Guest mode — your work is not saved when you leave.': '👤 ဧည့်သည်မုဒ် — ထွက်သွားပါက သင့်လုပ်ငန်းများ မသိမ်းဆည်းပါ။', 'Sign up to keep it': 'သိမ်းဆည်းရန် စာရင်းသွင်းပါ',
        'All your courses in one place': 'သင့်ဘာသာရပ်အားလုံး တစ်နေရာတည်းတွင်', 'Deadlines, quizzes and focus timers': 'နောက်ဆုံးရက်များ၊ မေးခွန်းများနှင့် အာရုံစူးစိုက်အချိန်မှတ်များ', 'Study well and grow your forest 🌳': 'ကောင်းစွာလေ့လာပြီး သင့်တောအုပ်ကို ကြီးထွားစေပါ 🌳',
        'Monday': 'တနင်္လာ', 'Tuesday': 'အင်္ဂါ', 'Wednesday': 'ဗုဒ္ဓဟူး', 'Thursday': 'ကြာသပတေး', 'Friday': 'သောကြာ', 'Saturday': 'စနေ', 'Sunday': 'တနင်္ဂနွေ',
        'Mon': 'တနင်္လာ', 'Tue': 'အင်္ဂါ', 'Wed': 'ဗုဒ္ဓဟူး', 'Thu': 'ကြာသ', 'Fri': 'သောကြာ', 'Sat': 'စနေ', 'Sun': 'တနင်္ဂနွေ',
        '📅 Weekly Timetable': '📅 အပတ်စဉ် အချိန်ဇယား', '📌 Master To-Do List': '📌 အဓိက လုပ်ဆောင်ရန်စာရင်း', '📌 Course To-Do List': '📌 ဘာသာရပ် လုပ်ဆောင်ရန်စာရင်း', '⏳ Assignment & Exam Reminders': '⏳ အလုပ်များနှင့် စာမေးပွဲ သတိပေးချက်များ',
        '🗓️ Calendar View': '🗓️ ပြက္ခဒိန်', '💡 Quick-Link Sticky Notes Board': '💡 အမြန်လင့်ခ် မှတ်စုဘုတ်', '🌳 My Focus Forest': '🌳 ကျွန်ုပ်၏ အာရုံစူးစိုက်တောအုပ်',
        'Add a task...': 'လုပ်ငန်းတစ်ခု ထည့်ပါ...', 'Task or Exam Name': 'လုပ်ငန်း သို့မဟုတ် စာမေးပွဲအမည်', 'Importance': 'အရေးကြီးမှု', '🔴 High Priority / Urgent': '🔴 အလွန်အရေးကြီး / အရေးပေါ်', '🟡 Medium Priority': '🟡 အလယ်အလတ်', '🟢 Normal': '🟢 ပုံမှန်',
        'Time Left': 'ကျန်ချိန်', 'Due Date': 'နောက်ဆုံးရက်', 'Action': 'လုပ်ဆောင်ချက်', 'Studied Today': 'ယနေ့ လေ့လာချိန်', 'Total Focus Time': 'စုစုပေါင်း အာရုံစူးစိုက်ချိန်', 'Student Account': 'ကျောင်းသားအကောင့်', 'Your Name': 'သင့်အမည်', 'Sign In & Restore Data': 'ဝင်ရောက်၍ ဒေတာ ပြန်ယူမည်',
        '+ Add Class / Event': '+ အတန်း / ပွဲစဉ် ထည့်မည်', 'Add Class or Event': 'အတန်း သို့မဟုတ် ပွဲစဉ် ထည့်မည်', 'Day of the Week:': 'ပတ်ရက်:', 'Time Range:': 'အချိန်အပိုင်းအခြား:', 'Event / Class Name:': 'ပွဲစဉ် / အတန်းအမည်:', 'Color:': 'အရောင်:', 'Free day ✨': 'အားလပ်ရက် ✨',
        'Manage Date': 'ရက်စွဲ စီမံမည်', 'Events on this day:': 'ဤနေ့ ပွဲစဉ်များ:', 'No events scheduled for this day yet.': 'ဤနေ့တွင် ပွဲစဉ် မရှိသေးပါ။', 'Add Quick-Link Note': 'အမြန်လင့်ခ်မှတ်စု ထည့်မည်', 'Pin school portals & notes • Auto-saves': 'ကျောင်းဝက်ဘ်ဆိုက်များနှင့် မှတ်စုများ ချိတ်ထားပါ • အလိုအလျောက်သိမ်း',
        'Previous month': 'ယခင်လ', 'Next month': 'နောက်လ', 'Description': 'ဖော်ပြချက်', 'Importance Level': 'အရေးကြီးမှုအဆင့်',
        '+ Add Course': '+ ဘာသာရပ် ထည့်မည်', 'Add New Course': 'ဘာသာရပ်အသစ် ထည့်မည်', 'Course Name': 'ဘာသာရပ်အမည်', 'Course Theme Color': 'ဘာသာရပ် အရောင်', 'Create Course': 'ဘာသာရပ် ဖန်တီးမည်', 'Search courses…': 'ဘာသာရပ်များ ရှာရန်…', 'Search courses': 'ဘာသာရပ်များ ရှာရန်', 'Select a Course': 'ဘာသာရပ်တစ်ခု ရွေးပါ',
        '📝 Lecture Notes': '📝 သင်ခန်းစာမှတ်စု', '📚 Textbook & Materials': '📚 ဖတ်စာအုပ်နှင့် ပစ္စည်းများ', '📁 Textbooks, Slides & Media': '📁 ဖတ်စာအုပ်၊ စလိုက်နှင့် မီဒီယာ', 'Tap to browse': 'ရှာဖွေရန် ထိပါ', 'or drag & drop files here': 'သို့မဟုတ် ဖိုင်များကို ဤနေရာသို့ ဆွဲချပါ', 'Auto-saved': 'အလိုအလျောက် သိမ်းပြီး',
        '💾 Save as TXT': '💾 TXT အဖြစ် သိမ်းမည်', '🖼️ Image': '🖼️ ပုံ', 'Bold': 'စာလုံးမည်း', 'Italic': 'စာလုံးစောင်း', 'Underline': 'မျဉ်းတားစာ', 'Heading': 'ခေါင်းစဉ်', 'Normal Size': 'ပုံမှန်အရွယ်', 'Small': 'သေး', 'Large': 'ကြီး', 'Text Color': 'စာအရောင်', 'Highlight Color': 'အရောင်မြှင့်', '• List': '• စာရင်း', 'Bullet List': 'ကျည်ဆန်စာရင်း',
        'Type your lecture notes here...': 'သင်ခန်းစာမှတ်စုကို ဤနေရာတွင် ရေးပါ...', 'Add task for this course...': 'ဤဘာသာရပ်အတွက် လုပ်ငန်းထည့်ပါ...', 'Open in new tab': 'တဘ်အသစ်တွင် ဖွင့်မည်', '← Back': '← နောက်သို့', 'Clear search': 'ရှာဖွေမှု ဖျက်မည်', 'Free day': 'အားလပ်ရက်',
        'Upload PDFs, Slides, Images, or Videos. Tap any file to open it right here in the system.': 'PDF၊ စလိုက်၊ ပုံ သို့မဟုတ် ဗီဒီယိုများ တင်ပါ။ ဖိုင်ကို ထိ၍ ဤစနစ်အတွင်းတွင် တိုက်ရိုက်ဖွင့်ပါ။', 'Syncs to main homepage to-do list with course color badge': 'ပင်မစာမျက်နှာ လုပ်ဆောင်ရန်စာရင်းနှင့် ဘာသာရပ်အရောင်ဖြင့် ချိတ်ဆက်ထားသည်',
        '+ Create Set': '+ အစု ဖန်တီးမည်', 'Create New Set': 'အစုအသစ် ဖန်တီးမည်', 'Create Set': 'အစု ဖန်တီးမည်', 'Set Title': 'အစုအမည်', '← Back to Sets': '← အစုများသို့ ပြန်မည်', 'Study': 'လေ့လာမည်', 'Add/Edit Cards': 'ကတ်များ ထည့်/ပြင်မည်', 'All (': 'အားလုံး (', 'Memorized (': 'ကျက်မှတ်ပြီး (', 'Not Memorized (': 'မကျက်ရသေး (',
        'Select Study Mode': 'လေ့လာမည့်ပုံစံ ရွေးပါ', 'Choose how you want to practice this set': 'ဤအစုကို မည်သို့ လေ့ကျင့်လိုသည်ကို ရွေးပါ', 'Flashcards': 'ကတ်များ', 'Multiple Choice': 'ရွေးချယ်စရာမေးခွန်း', 'Type Answer': 'အဖြေရိုက်ရန်', 'Matching': 'တွဲဖက်ဖြေရန်', 'Good': 'ကောင်း', 'Bad': 'မကောင်း', 'Correct': 'မှန်ပါသည်', 'Incorrect': 'မှားပါသည်',
        '← Exit Quiz': '← ထွက်မည်', 'Finish': 'ပြီးဆုံးမည်', 'Submit Answer': 'အဖြေတင်မည်', 'Click card to flip': 'ကတ်ကို နှိပ်၍ လှန်ပါ', 'Front (Term)': 'ရှေ့ (စကားလုံး)', 'Back (Answer)': 'နောက် (အဖြေ)', 'Repeat Cards': 'ကတ်များ ထပ်လေ့လာမည်', 'You completed your review session.': 'သင့်ပြန်လည်လေ့လာမှု ပြီးဆုံးပါပြီ။', 'Good Effort!': 'ကြိုးစားမှု ကောင်းပါသည်!',
        'Terms': 'စကားလုံးများ', 'Definitions': 'အဓိပ္ပာယ်များ', 'Match Terms and Definitions': 'စကားလုံးနှင့် အဓိပ္ပာယ် တွဲပါ', 'Click a term, then click its matching definition.': 'စကားလုံးတစ်ခုကို နှိပ်ပြီး ၎င်း၏ အဓိပ္ပာယ်ကို နှိပ်ပါ။', 'Type your answer here...': 'အဖြေကို ဤနေရာတွင် ရိုက်ပါ...', '← Cancel': '← ပယ်ဖျက်မည်', 'Edit Cards': 'ကတ်များ ပြင်ဆင်မည်', '+ Add Another Card': '+ ကတ်ထပ်ထည့်မည်', 'No cards found in this section.': 'ဤအပိုင်းတွင် ကတ်မရှိပါ။',
        'Review with Good & Bad buttons to track memorization.': 'ကျက်မှတ်မှုကို မှတ်သားရန် ကောင်း/မကောင်း ခလုတ်များဖြင့် ပြန်လည်လေ့လာပါ။', 'Test your recognition with 4 randomized choices.': 'ရွေးချယ်စရာ ၄ ခုဖြင့် သင့်မှတ်ဉာဏ်ကို စမ်းသပ်ပါ။', 'Type the correct term or answer from memory.': 'မှတ်ဉာဏ်ဖြင့် မှန်ကန်သော စကားလုံး သို့မဟုတ် အဖြေကို ရိုက်ပါ။', 'Mix answers and match terms together.': 'အဖြေများကို ရောနှောပြီး စကားလုံးများနှင့် တွဲပါ။',

        /* New Quiz / Set / Selection / Study Pool strings */
        '🔍 Type to search terms or definitions...': '🔍 စကားလုံး သို့မဟုတ် အဓိပ္ပာယ် ရှာရန် ရိုက်ပါ...',
        '☑ Select': '☑ ရွေးချယ်မည်',
        '✕ Cancel Selection': '✕ ရွေးချယ်မှု ပယ်ဖျက်မည်',
        'Select All': 'အားလုံး ရွေးမည်',
        'Unselect All': 'ရွေးထားသည်များ ဖြုတ်မည်',
        '0 selected': '၀ ခု ရွေးထားသည်',
        '▶ Study (0)': '▶ လေ့လာမည် (၀)',
        '♥ Favorite': '♥ အကြိုက်ဆုံး',
        '♡ Unfavorite': '♡ အကြိုက်ဆုံးမှ ဖြုတ်မည်',
        '↪ Move': '↪ ရွှေ့မည်',
        '🗑 Delete': '🗑 ဖျက်မည်',
        'Done': 'ပြီးပါပြီ',
        'Move Selected Cards': 'ရွေးထားသော ကတ်များ ရွှေ့မည်',
        'Choose a destination set': 'ပြောင်းရွှေ့မည့် အစုကို ရွေးပါ',
        'Destination Set': 'ပြောင်းရွှေ့မည့် အစု',
        'Move Cards': 'ကတ်များ ရွှေ့မည်',
        'Choose which cards to study and how you want to practice': 'မည်သည့်ကတ်များကို လေ့လာလိုပြီး မည်သို့ လေ့ကျင့်လိုသည်ကို ရွေးပါ',
        'Which cards do you want to study?': 'မည်သည့်ကတ်များကို လေ့လာလိုပါသလဲ?',
        'All Cards': 'ကတ်အားလုံး',
        'Not Memorized': 'မကျက်ရသေးသော ကတ်များ',
        'Memorized': 'ကျက်မှတ်ပြီး ကတ်များ',
        '♥ Favorites': '♥ အကြိုက်ဆုံးများ',
        'Studying selected cards': 'ရွေးထားသော ကတ်များကို လေ့လာနေသည်',
        'Add to favorites': 'အကြိုက်ဆုံးသို့ ထည့်မည်',
        'Remove from favorites': 'အကြိုက်ဆုံးမှ ဖြုတ်မည်',

        'Email': 'အီးမေးလ်', 'Email Address': 'အီးမေးလ်လိပ်စာ', 'Password': 'စကားဝှက်', 'Full Name': 'အမည်အပြည့်အစုံ', 'Confirm Password': 'စကားဝှက် အတည်ပြုပါ', "Don't have an account?": 'အကောင့်မရှိဘူးလား?', 'Show password': 'စကားဝှက် ပြမည်', 'Passwords do not match.': 'စကားဝှက်များ မတူညီပါ။', 'Please enter your full name.': 'သင့်အမည်အပြည့်အစုံ ထည့်ပါ။',
        'Log in to save all your data on this device.': 'ဤစက်ပေါ်တွင် ဒေတာအားလုံး သိမ်းရန် ဝင်ရောက်ပါ။', 'As a guest you can use everything, but nothing is saved when you leave.': 'ဧည့်သည်အဖြစ် အားလုံးကို အသုံးပြုနိုင်သော်လည်း ထွက်သွားပါက ဘာမျှ မသိမ်းဆည်းပါ။',
        'Calendar highlight colour': 'ပြက္ခဒိန်တွင် အရောင်မြှင့်ရန်', 'Courses Workspace - Smart Study Space': 'ဘာသာရပ် လုပ်ငန်းခွင် - Smart Study Space', 'Delete this entry': 'ဤအချက်အလက်ကို ဖျက်မည်', 'Description goes here': 'ဖော်ပြချက်ကို ဤနေရာတွင်', 'Download notes as .txt file': 'မှတ်စုများကို .txt ဖိုင်အဖြစ် ဒေါင်းလုဒ်လုပ်မည်',
        'Event / Exam Name': 'ပွဲစဉ် / စာမေးပွဲအမည်', 'Highlight Color (Transparent Tint)': 'အရောင်မြှင့် (ဖောက်ထွင်းမြင်ရသော အရောင်)', 'Insert Image': 'ပုံထည့်မည်', 'Priority Level': 'ဦးစားပေးအဆင့်', 'Profile & Study Analytics - Smart Study Space': 'ကိုယ်ရေးအကျဉ်းနှင့် လေ့လာမှုစာရင်းအင်း - Smart Study Space', 'Quiz - Smart Study Space': 'ဉာဏ်စမ်းမေးခွန်း - Smart Study Space',
        'Task': 'လုပ်ငန်း', 'This set has no cards to study!': 'ဤအစုတွင် လေ့လာရန် ကတ်မရှိပါ!', 'Type the answer for:': 'ဤအတွက် အဖြေကို ရိုက်ပါ:', 'What is the definition of:': 'ဤအရာ၏ အဓိပ္ပာယ်မှာ ဘာလဲ:',
        /* profile + settings */
        'Study Calendar': 'လေ့လာမှု ပြက္ခဒိန်', '⚙️ Appearance & Language': '⚙️ အသွင်အပြင်နှင့် ဘာသာစကား', 'Theme': 'အသွင်', 'Season': 'ရာသီ', 'Language': 'ဘာသာစကား', 'Robot companion': 'စက်ရုပ်အဖော်', 'Dark': 'အမှောင်', 'Light': 'အလင်း', 'Auto (by month)': 'အလိုအလျောက် (လအလိုက်)', 'Default': 'ပုံမှန်', 'Spring': 'နွေဦး', 'Summer': 'နွေ', 'Autumn': 'ဆောင်းဦး', 'Winter': 'ဆောင်း', 'On': 'ဖွင့်', 'Off': 'ပိတ်',
        'Season only changes your forest trees, the Pomodoro tree and the robot.': 'ရာသီသည် စနစ်အရောင်များ၊ တောအုပ်သစ်ပင်များ၊ ပိုမိုဒိုရိုသစ်ပင်နှင့် စက်ရုပ်ကို ပြောင်းလဲစေပါသည်။',
        'Season changes your system colors, forest trees, Pomodoro tree and robot.': 'ရာသီသည် စနစ်အရောင်များ၊ တောအုပ်သစ်ပင်များ၊ ပိုမိုဒိုရိုသစ်ပင်နှင့် စက်ရုပ်ကို ပြောင်းလဲစေပါသည်။',
        /* ===== Added: planner, quick links, notes save, contact icons, alerts, login ===== */
        '🔗 Quick Links': '🔗 အမြန်လင့်ခ်များ', '+ Add Link': '+ လင့်ခ် ထည့်မည်', '+ Track': '+ ခြေရာခံမည်', 'Track Assignment / Exam': 'အလုပ် / စာမေးပွဲ ခြေရာခံမည်',
        '🔴 High': '🔴 မြင့်မား', '🟡 Medium': '🟡 အလယ်အလတ်', 'Overdue': 'ကျော်လွန်နေသည်', 'No due time': 'အချိန် မသတ်မှတ်ထားပါ',
        '🗓️ Planner': '🗓️ အစီအစဉ်ဇယား', '+ Add Plan': '+ အစီအစဉ် ထည့်မည်', '+ Add plan': '+ အစီအစဉ် ထည့်မည်', 'Add plan': 'အစီအစဉ် ထည့်မည်', 'Edit plan': 'အစီအစဉ် ပြင်မည်', 'Save plan': 'အစီအစဉ် သိမ်းမည်',
        'Week': 'အပတ်', 'Calendar': 'ပြက္ခဒိန်', 'Today': 'ယနေ့', 'pending event': 'ကျန်ရှိနေသော အစီအစဉ်', 'pending events': 'ကျန်ရှိနေသော အစီအစဉ်များ',
        'No plans for this day yet.': 'ဤနေ့အတွက် အစီအစဉ် မရှိသေးပါ။', 'Deadline': 'နောက်ဆုံးရက်',
        'Date': 'ရက်စွဲ', 'Start': 'စတင်ချိန်', 'End': 'ပြီးဆုံးချိန်', 'to': 'မှ', 'Month': 'လ', 'Year': 'နှစ်', 'Previous': 'ယခင်', 'Next': 'နောက်',
        'The end time must be after the start time.': 'ပြီးဆုံးချိန်သည် စတင်ချိန်ထက် နောက်ကျရပါမည်။',
        'Plan name (e.g. Study maths)': 'အစီအစဉ်အမည် (ဥပမာ - သင်္ချာ လေ့လာမည်)', 'Colour': 'အရောင်', 'Change colour': 'အရောင် ပြောင်းမည်', 'Custom color': 'စိတ်ကြိုက်အရောင်',
        'Click to edit or delete': 'ပြင်ရန် သို့မဟုတ် ဖျက်ရန် နှိပ်ပါ', 'Open link': 'လင့်ခ် ဖွင့်မည်', 'Paste URL...': 'လင့်ခ်ကို ဤနေရာတွင် ကူးထည့်ပါ...',
        'Task or exam name...': 'လုပ်ငန်း သို့မဟုတ် စာမေးပွဲအမည်...', 'Title': 'ခေါင်းစဉ်', 'e.g., Lecture, Lab, Meeting': 'ဥပမာ - သင်ခန်းစာ၊ ဓာတ်ခွဲခန်း၊ အစည်းအဝေး',
        'January': 'ဇန်နဝါရီ', 'February': 'ဖေဖော်ဝါရီ', 'March': 'မတ်', 'April': 'ဧပြီ', 'May': 'မေ', 'June': 'ဇွန်', 'July': 'ဇူလိုင်', 'August': 'ဩဂုတ်', 'September': 'စက်တင်ဘာ', 'October': 'အောက်တိုဘာ', 'November': 'နိုဝင်ဘာ', 'December': 'ဒီဇင်ဘာ',
        'Dismiss': 'ပိတ်မည်', 'Contact us': 'ဆက်သွယ်ရန်',
        'TikTok — link coming soon': 'TikTok — လင့်ခ် မကြာမီ ထည့်ပါမည်', 'Facebook — link coming soon': 'Facebook — လင့်ခ် မကြာမီ ထည့်ပါမည်', 'Twitter — link coming soon': 'Twitter — လင့်ခ် မကြာမီ ထည့်ပါမည်', 'Telegram — link coming soon': 'Telegram — လင့်ခ် မကြာမီ ထည့်ပါမည်',
        'TikTok (coming soon)': 'TikTok (မကြာမီ လာမည်)', 'Facebook (coming soon)': 'Facebook (မကြာမီ လာမည်)', 'Twitter (coming soon)': 'Twitter (မကြာမီ လာမည်)', 'Telegram (coming soon)': 'Telegram (မကြာမီ လာမည်)',
        'Opening Gmail in a new tab… If it does not open, write to:': 'Gmail ကို တဘ်အသစ်တွင် ဖွင့်နေသည်… မဖွင့်ပါက ဤလိပ်စာသို့ စာပို့ပါ -',
        'Opening your email app… If it does not open, write to:': 'အီးမေးလ် app ကို ဖွင့်နေသည်… မဖွင့်ပါက ဤလိပ်စာသို့ စာပို့ပါ -', '(copied)': '(ကူးယူပြီး)',
        '© 2026 Smart Study Space · Original coded by': '© 2026 Smart Study Space · မူရင်းကုဒ်ရေးသူ',
        '💾 Save note': '💾 မှတ်စု သိမ်းမည်', '📄 Text only': '📄 စာသားသာ',
        'Keeps bold, colours and pictures. Opens in any browser.': 'စာလုံးမည်း၊ အရောင်၊ ပုံများ ပါဝင်ပါသည်။ မည်သည့် ဘရောက်ဆာတွင်မဆို ဖွင့်နိုင်သည်။', 'Text only: NO bold, colours or pictures. Use Save note to keep them.': 'စာသားသာ - စာလုံးမည်း၊ အရောင်၊ ပုံ မပါပါ။ ၎င်းတို့ကို ထိန်းထားလိုပါက မှတ်စု သိမ်းမည် ကို သုံးပါ။',
        '📝 Word (.docx)': '📝 Word ဖိုင် (.docx)',
        'Word file: keeps bold, colours and pictures. Opens in Word, Google Docs or the phone Word app.': 'Word ဖိုင် - စာလုံးမည်း၊ အရောင်၊ ပုံများ ပါဝင်သည်။ Word၊ Google Docs သို့မဟုတ် ဖုန်း Word app တွင် ဖွင့်နိုင်သည်။',
        'Word export is not ready. Please refresh the page and try again.': 'Word ဖိုင် မပြင်ဆင်ရသေးပါ။ စာမျက်နှာကို refresh လုပ်ပြီး ပြန်ကြိုးစားပါ။',
        'Could not create the Word file. Please use Save note instead.': 'Word ဖိုင် ဖန်တီး၍ မရပါ။ မှတ်စု သိမ်းမည် ကို အစားသုံးပါ။',
        'No sets yet. Tap the Create Set button to make one.': 'အစု မရှိသေးပါ။ အစုအသစ် ဖန်တီးရန် Create Set ခလုတ်ကို နှိပ်ပါ။',
        'Delete course': 'ဘာသာရပ် ဖျက်မည်', 'Delete set': 'အစု ဖျက်မည်', 'Remove': 'ဖယ်ရှားမည်', 'No files uploaded yet.': 'ဖိုင် မတင်ရသေးပါ။', 'Saving...': 'သိမ်းနေသည်...',
        'e.g. Computer Science, Japanese': 'ဥပမာ - ကွန်ပျူတာသိပ္ပံ၊ ဂျပန်စာ', 'e.g., Basic vocabulary notes': 'ဥပမာ - အခြေခံ ဝေါဟာရမှတ်စု', 'e.g., Japanese Kanji, Biology Chapter 1': 'ဥပမာ - ဂျပန် ကန်ဂျီ၊ ဇီဝဗေဒ အခန်း ၁',
        'e.g. Aung Aung': 'ဥပမာ - အောင်အောင်', 'e.g. name@example.com': 'ဥပမာ - name@example.com',
        'Guest User': 'ဧည့်သည်', 'Sign in to access your data': 'သင့်ဒေတာများ ကြည့်ရန် ဝင်ရောက်ပါ', 'Sign Out': 'ထွက်မည်', 'Monthly study minutes': 'လစဉ် လေ့လာချိန် (မိနစ်)',
        'Forest session scope': 'တောအုပ် လေ့လာချိန် အပိုင်းအခြား', 'Time recording view': 'အချိန်မှတ်တမ်း ကြည့်ပုံ',
        'Your notes are empty!': 'သင့်မှတ်စု ဗလာဖြစ်နေသည်!', 'Add or select a course first.': 'ဘာသာရပ်တစ်ခု အရင်ထည့်ပါ သို့မဟုတ် ရွေးပါ။',
        'Could not add this picture. Please try another one.': 'ဤပုံကို ထည့်၍ မရပါ။ အခြားပုံ ရွေးကြည့်ပါ။',
        'This file is no longer stored in the browser. Please upload it again.': 'ဤဖိုင်သည် ဘရောက်ဆာတွင် မရှိတော့ပါ။ ပြန်တင်ပေးပါ။',
        'Your browser storage is full, so the latest changes could not be saved. Try removing old notes with pasted pictures.': 'ဘရောက်ဆာ သိမ်းဆည်းနေရာ ပြည့်နေသောကြောင့် နောက်ဆုံးပြောင်းလဲမှုများကို မသိမ်းနိုင်ပါ။ ပုံများပါသော မှတ်စုဟောင်းများကို ဖျက်ကြည့်ပါ။',
        'Study for at least 1 minute to grow a tree 🌱': 'သစ်ပင် ကြီးထွားရန် အနည်းဆုံး ၁ မိနစ် လေ့လာပါ 🌱',
        'Are you sure you want to delete this set?': 'ဤအစုကို ဖျက်ရန် သေချာပါသလား?', 'Please enter a set title': 'အစုအမည် ရိုက်ထည့်ပါ',
        'Please enter a name.': 'အမည် ရိုက်ထည့်ပါ။', 'Please enter both your name and email.': 'အမည်နှင့် အီးမေးလ် နှစ်ခုလုံး ရိုက်ထည့်ပါ။',
        'That photo is too large to save. Please choose a smaller one.': 'ဓာတ်ပုံ ကြီးလွန်းသဖြင့် မသိမ်းနိုင်ပါ။ ပိုသေးသော ပုံကို ရွေးပါ။',
        'Could not read that image. Please try another one.': 'ဤပုံကို ဖတ်၍ မရပါ။ အခြားပုံ ရွေးကြည့်ပါ။',
        'Password must be at least 8 characters and include uppercase, lowercase, and a number.': 'စကားဝှက်သည် အနည်းဆုံး ၈ လုံးရှိပြီး စာလုံးကြီး၊ စာလုံးသေးနှင့် ဂဏန်း ပါရပါမည်။',
        'Passwords do not match.': 'စကားဝှက်နှစ်ခု မတူပါ။', 'Please enter your full name.': 'အမည်အပြည့်အစုံ ရိုက်ထည့်ပါ။',
        'Please enter a valid email address (e.g., name@example.com).': 'မှန်ကန်သော အီးမေးလ်လိပ်စာ ရိုက်ထည့်ပါ (ဥပမာ - name@example.com)။'
    };

    const MSG = {
        en: {
            forestTitle: "🌳 {name}'s Focus Forest", guest: 'Guest', you: 'Your',
            trees: '{n} tree(s)', noTrees: 'No trees on this day yet.', pickDay: 'Tap a day on the calendar to see its trees.',
            h: 'h', m: 'm', tipFmt: '{dur} • {time}', treesLabel: '{n} tree(s) • {dur}',
            tips: ['Hi! Ready to grow a tree today? 🌱', 'Small steps every day grow big forests 🌳', 'Take a sip of water, then focus again 💧', 'Your plant is waiting for you ⏱️', "One more session? You've got this! 💪"],
            season: { spring: 'Spring is here — let’s bloom! 🌸', summer: 'Sunny day for studying! ☀️', autumn: 'Cozy autumn study time 🍁', winter: 'Stay warm and keep learning ❄️' },
            hide: 'Hide robot',
            buddyTitle: 'Your Study Buddy', online: 'Online', hello: 'Hi! What would you like to do today?',
            goSchedule: '📅 Check my schedule', goPomodoro: '⏱️ Start a Pomodoro', goAssign: '📌 View my assignments',
            hiFirst: "Hi! I'm your study buddy 👋", welcomeBack: 'Welcome back! Ready to study?', ten: "You've already studied for 10 minutes!",
            pomoDone: 'Wonderful! You did it!', taskDone: 'Yay! Another task completed!', three: 'Look at you being productive!', startSmall: 'Shall we start with something small?', back: 'Welcome back!'
        },
        my: {
            forestTitle: '🌳 {name} ၏ အာရုံစူးစိုက်တောအုပ်', guest: 'ဧည့်သည်', you: 'သင့်',
            trees: 'သစ်ပင် {n} ပင်', noTrees: 'ဤနေ့တွင် သစ်ပင် မရှိသေးပါ။', pickDay: 'ပြက္ခဒိန်ပေါ်ရှိ ရက်တစ်ရက်ကို နှိပ်၍ ၎င်း၏သစ်ပင်များကို ကြည့်ပါ။',
            h: ' နာရီ', m: ' မိနစ်', tipFmt: '{dur} • {time}', treesLabel: 'သစ်ပင် {n} ပင် • {dur}',
            tips: ['မင်္ဂလာပါ! ဒီနေ့ သစ်ပင်တစ်ပင် စိုက်ဖို့ အဆင်သင့်လား? 🌱', 'နေ့စဉ် ခြေလှမ်းသေးသေးတွေက တောကြီးတစ်ခု ဖြစ်လာစေတယ် 🌳', 'ရေတစ်ခွက်သောက်ပြီး ပြန်လည် အာရုံစူးစိုက်ပါ 💧', 'သင့်အပင်က သင့်ကို စောင့်နေပါတယ် ⏱️', 'နောက်ထပ်တစ်ကြိမ် လုပ်ကြည့်မလား? သင်လုပ်နိုင်ပါတယ်! 💪'],
            season: { spring: 'နွေဦးရောက်ပါပြီ — အတူတူ ပွင့်လန်းကြစို့! 🌸', summer: 'နေသာတဲ့ နေ့လေးမှာ စာကျက်ရအောင်! ☀️', autumn: 'ဆောင်းဦးရဲ့ နွေးထွေးတဲ့ စာကျက်ချိန် 🍁', winter: 'နွေးနွေးထွေးထွေးနဲ့ ဆက်လေ့လာပါ ❄️' },
            hide: 'စက်ရုပ်ကို ဖျောက်မည်',
            buddyTitle: 'သင့်စာလေ့လာဖော်', online: 'အွန်လိုင်း', hello: 'မင်္ဂလာပါ! ဒီနေ့ ဘာလုပ်ချင်လဲ?',
            goSchedule: '📅 ကျွန်ုပ်၏အချိန်ဇယား ကြည့်မည်', goPomodoro: '⏱️ ပိုမိုဒိုရို စတင်မည်', goAssign: '📌 ကျွန်ုပ်၏ အလုပ်များ ကြည့်မည်',
            hiFirst: 'မင်္ဂလာပါ! ကျွန်တော်က သင့်စာလေ့လာဖော်ပါ 👋', welcomeBack: 'ပြန်လည်ကြိုဆိုပါတယ်! စာလေ့လာဖို့ အဆင်သင့်လား?', ten: 'သင် ၁၀ မိနစ် လေ့လာပြီးပါပြီ!',
            pomoDone: 'အရမ်းကောင်းတယ်! သင်လုပ်နိုင်ခဲ့ပြီ!', taskDone: 'ဝိုး! နောက်ထပ်လုပ်ငန်းတစ်ခု ပြီးသွားပြီ!', three: 'ကြည့်စမ်း၊ သင် ထိရောက်စွာ လုပ်ဆောင်နေပါလား!', startSmall: 'အသေးလေးတစ်ခုနဲ့ စကြည့်ရအောင်လား?', back: 'ပြန်လည်ကြိုဆိုပါတယ်!'
        }
    };
    const t = (key, vars) => {
        let s = (MSG[state.lang] || MSG.en)[key]; if (s === undefined) s = MSG.en[key];
        if (typeof s === 'string' && vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));
        return s;
    };

    const dur = (min) => {
        min = Math.round(min || 0);
        const h = Math.floor(min / 60), m = min % 60;
        const H = t('h'), M = t('m');
        return h ? (m ? `${h}${H} ${m}${M}` : `${h}${H}`) : `${m}${M}`;
    };

    const tracked = new Map();
    const SKIP = 'script,style,textarea,[contenteditable="true"],.no-i18n';

    function trText(n) {
        const cur = tracked.get(n);
        if (cur && cur.tr === n.nodeValue) return;
        const raw = n.nodeValue, key = raw.trim();
        if (!key || state.lang !== 'my') return;
        const v = DICT[key];
        if (!v) return;
        const out = raw.replace(key, v);
        tracked.set(n, { orig: raw, tr: out });
        n.nodeValue = out;
    }
    function trAttrs(el) {
        ['placeholder', 'title', 'aria-label'].forEach(a => {
            if (!el.hasAttribute || !el.hasAttribute(a)) return;
            const store = 'i18nOrig' + a.replace(/-./g, c => c[1].toUpperCase());
            const cur = el.getAttribute(a);
            if (state.lang === 'my') {
                const base = el.dataset[store] !== undefined && el.dataset[store + 'Tr'] === cur ? el.dataset[store] : cur;
                const v = DICT[base.trim()];
                if (v) { el.dataset[store] = base; el.dataset[store + 'Tr'] = v; el.setAttribute(a, v); }
            } else if (el.dataset[store] !== undefined) {
                el.setAttribute(a, el.dataset[store]); delete el.dataset[store]; delete el.dataset[store + 'Tr'];
            }
        });
    }
    function walk(root) {
        if (!root) return;
        if (root.nodeType === 3) { if (!root.parentElement || !root.parentElement.closest(SKIP)) trText(root); return; }
        if (root.nodeType !== 1 || root.matches(SKIP)) return;
        trAttrs(root);
        root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(trAttrs);
        const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let n; while ((n = tw.nextNode())) { if (!n.parentElement.closest(SKIP)) trText(n); }
    }
    function restoreEnglish() {
        tracked.forEach((v, n) => { if (n.nodeValue === v.tr) n.nodeValue = v.orig; });
        tracked.clear();
        document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(trAttrs);
    }
    function translateAll() {
        if (state.lang === 'my') { ensureMyFont(); walk(document.body); if (DICT[document.title]) document.title = DICT[document.title]; }
        else restoreEnglish();
    }
    let observer = null;
    function observe() {
        if (observer || !document.body) return;
        observer = new MutationObserver(muts => {
            if (state.lang !== 'my') return;
            for (const m of muts) {
                if (m.type === 'characterData') walk(m.target);
                else m.addedNodes.forEach(walk);
            }
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }

    /* ---------------------------------------------------------- Header buttons + settings */
    function refreshControls() {
        document.querySelectorAll('[data-pref]').forEach(b => b.classList.toggle('on', state[b.dataset.pref] === b.dataset.val));
    }

    function setPref(k, v) {
        if (state[k] === v) return;
        state[k] = v; wr(k, v);
        applyAttrs();
        if (k === 'lang') translateAll();
        refreshControls();
        window.dispatchEvent(new CustomEvent('prefschange', { detail: { key: k, value: v } }));
    }

    document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-pref]');
        if (b) setPref(b.dataset.pref, b.dataset.val);
    });


    // the study buddy lives in robot.js (same folder as this file)
    const BASE = (document.currentScript && document.currentScript.src ? document.currentScript.src : '').replace(/[^/]*$/, '');
    function loadRobot() {
        if (window.Buddy || document.getElementById('robotScript') || document.body.hasAttribute('data-no-robot')) return;
        const s = document.createElement('script');
        s.id = 'robotScript'; s.src = BASE + 'robot.js';
        document.head.appendChild(s);
    }

    /* ---------------------------------------------------------- Profile photo (header avatar on every page) */
    function syncAvatarPhoto() {
        let photo = '', guest = false;
        try {
            guest = localStorage.getItem('is_guest') === 'true';
            photo = guest ? '' : (localStorage.getItem('profile_avatar') || '');
        } catch (e) { }
        document.querySelectorAll('#userAvatar, .user-avatar').forEach(el => {
            if (photo) {
                el.style.backgroundImage = 'url("' + photo + '")';
                el.classList.add('has-img');
            } else {
                el.style.backgroundImage = '';
                el.classList.remove('has-img');
            }
        });
    }
    window.addEventListener('storage', e => { if (!e.key || e.key === 'profile_avatar' || e.key === 'is_guest') syncAvatarPhoto(); });
    window.addEventListener('pageshow', syncAvatarPhoto);   // back/forward navigation

    function init() {
        refreshControls(); translateAll(); observe(); loadRobot(); syncAvatarPhoto();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();


    /* alert()/confirm() messages: translated when the language is Myanmar */
    const PATTERNS = [
        [/^Delete "([\s\S]*)"\?\s+This also deletes its notes, (\d+) uploaded file\(s\) and its tasks\. This can't be undone\.$/, (n, f) => '"' + n + '" ကို ဖျက်မလား?\n\nမှတ်စုများ၊ တင်ထားသောဖိုင် ' + f + ' ခုနှင့် လုပ်ငန်းများပါ ဖျက်ပါမည်။ ပြန်ယူ၍ မရပါ။'],
        [/^Remove "([\s\S]*)" from this course\?$/, n => '"' + n + '" ကို ဤဘာသာရပ်မှ ဖယ်ရှားမလား?'],
        [/^Could not save "([\s\S]*)"\. Your browser storage may be full\.$/, n => '"' + n + '" ကို သိမ်း၍ မရပါ။ ဘရောက်ဆာ သိမ်းဆည်းနေရာ ပြည့်နေနိုင်ပါသည်။']
    ];
    function trMsg(m) {
        if (state.lang !== 'my' || typeof m !== 'string') return m;
        const k = m.trim();
        if (DICT[k]) return DICT[k];
        for (const [re, fn] of PATTERNS) { const x = re.exec(k); if (x) return fn.apply(null, x.slice(1)); }
        return m;
    }
    const _alert = window.alert.bind(window), _confirm = window.confirm.bind(window);
    window.alert = m => _alert(trMsg(m));
    window.confirm = m => _confirm(trMsg(m));

    window.Prefs = {
        get theme() { return state.theme; }, get season() { return state.season; }, get lang() { return state.lang; },
        effectiveSeason: effSeason, syncAvatar: syncAvatarPhoto, set: setPref, t, dur, translate: translateAll,
        SEASONS: ['auto', 'default', 'spring', 'summer', 'autumn', 'winter']
    };
})();
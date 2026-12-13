/* Burmese (Myanmar) text for the login page. Reads the language chosen in Profile > Appearance & Language.
   This page has its own design, so it uses this small file instead of theme.js. */
(function () {
    var lang = '';
    try { lang = localStorage.getItem('pref_lang') || ''; } catch (e) { }
    if (lang !== 'my') return;
    var MAP = {
    "Close": "ပိတ်မည်",
    "Confirm Password": "စကားဝှက် အတည်ပြုပါ",
    "Email": "အီးမေးလ်",
    "Full Name": "အမည်အပြည့်အစုံ",
    "Password": "စကားဝှက်",
    "Show password": "စကားဝှက် ပြမည်",
    "Tap to continue": "ဆက်သွားရန် ထိပါ",
    "All your courses in one place": "သင့်ဘာသာရပ်အားလုံး တစ်နေရာတည်းတွင်",
    "As a guest you can use everything, but nothing is saved when you leave.": "ဧည့်သည်အဖြစ် အားလုံးကို အသုံးပြုနိုင်သော်လည်း ထွက်သွားပါက ဘာမျှ မသိမ်းဆည်းပါ။",
    "Click to continue": "ဆက်သွားရန် နှိပ်ပါ",
    "Continue as guest": "ဧည့်သည်အဖြစ် ဆက်သွားမည်",
    "Deadlines, quizzes and focus timers": "နောက်ဆုံးရက်များ၊ မေးခွန်းများနှင့် အာရုံစူးစိုက်အချိန်မှတ်များ",
    "Don't have an account?": "အကောင့်မရှိဘူးလား?",
    "Log in": "ဝင်ရောက်မည်",
    "Log in to save all your data on this device.": "ဤစက်ပေါ်တွင် ဒေတာအားလုံး သိမ်းရန် ဝင်ရောက်ပါ။",
    "Password must be at least 8 characters and include uppercase, lowercase, and a number.": "စကားဝှက်သည် အနည်းဆုံး ၈ လုံးရှိပြီး စာလုံးကြီး၊ စာလုံးသေးနှင့် ဂဏန်း ပါရပါမည်။",
    "Passwords do not match.": "စကားဝှက်နှစ်ခု မတူပါ။",
    "Please enter a valid email address (e.g., name@example.com).": "မှန်ကန်သော အီးမေးလ်လိပ်စာ ရိုက်ထည့်ပါ (ဥပမာ - name@example.com)။",
    "Please enter your full name.": "အမည်အပြည့်အစုံ ရိုက်ထည့်ပါ။",
    "Sign up": "စာရင်းသွင်းမည်",
    "Study well and grow your forest 🌳": "ကောင်းစွာလေ့လာပြီး သင့်တောအုပ်ကို ကြီးထွားစေပါ 🌳",
    "Sign In": "ဝင်ရောက်မည်",
    "Email Address": "အီးမေးလ်လိပ်စာ"
};
    var html = document.documentElement;
    html.lang = 'my'; html.setAttribute('data-lang', 'my');
    var font = document.createElement('link'); font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Myanmar:wght@400;500;600;700&display=swap';
    document.head.appendChild(font);
    var st = document.createElement('style');
    st.textContent = "html[data-lang=my],html[data-lang=my] *{font-family:'Noto Sans Myanmar','Myanmar Text','Padauk',Inter,sans-serif!important}";
    document.head.appendChild(st);

    function text(n) {
        var raw = n.nodeValue, key = raw.trim();
        if (key && MAP[key]) n.nodeValue = raw.replace(key, MAP[key]);
    }
    function attrs(el) {
        ['placeholder', 'title', 'aria-label'].forEach(function (a) {
            var v = el.getAttribute && el.getAttribute(a);
            if (v && MAP[v.trim()]) el.setAttribute(a, MAP[v.trim()]);
        });
    }
    function walk(root) {
        if (root.nodeType === 3) { if (!root.parentElement || !root.parentElement.closest('script,style')) text(root); return; }
        if (root.nodeType !== 1) return;
        attrs(root);
        root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(attrs);
        var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
        while ((n = tw.nextNode())) { if (!n.parentElement.closest('script,style')) text(n); }
    }
    function start() {
        walk(document.body);
        new MutationObserver(function (muts) {
            muts.forEach(function (m) { if (m.type === 'characterData') walk(m.target); else m.addedNodes.forEach(walk); });
        }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
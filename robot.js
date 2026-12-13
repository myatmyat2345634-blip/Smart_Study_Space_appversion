/* ==========================================================
   robot.js — your study buddy. Loaded by theme.js.
   - Sits quietly in the corner. It does not follow you or move around.
   - Blinks naturally, moves its mouth when speaking, and shows cute seasonal effects & reactions.
   - Tap it: quick access to Home, Courses, Quiz and Pomodoro.
   - Rub it: ticklish giggle + hearts.
   - Reacts to real events: studying, finishing, tasks, idle, coming back, season / theme changes.
   ========================================================== */
(function () {
    'use strict';
    if (window.Buddy) return;

    const SSget = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
    const SSset = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { } };
    const P = () => window.Prefs || null;
    const lang = () => (P() ? P().lang : 'en');
    const season = () => (P() ? P().effectiveSeason() : 'default');
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const robotOn = () => { try { return localStorage.getItem('pref_robot') !== 'off'; } catch (e) { return true; } };

    /* ---------------------------------------------------------- what the buddy says */
    const MSG = {
        en: {
            hiFirst: "Hi! I'm your study buddy 👋", welcomeBack: 'Welcome back! Ready to study?', back: 'Welcome back!',
            ten: "You've already studied for 10 minutes!", pomoDone: 'Wonderful! You did it!', taskDone: 'Yay! Another task completed!', three: 'Look at you being productive!',
            startSmall: 'Shall we start with something small?',
            tickle: ["Hehe! It's ticklish! 😆", 'Hahaha, stop~ that tickles! 🤭', 'Hihi~ ticklish, ticklish! 💕', 'Eeek! That tickles! 😂'],
            season: {
                default: ['Back to my classic look! 🤖', "Simple and shiny — that's me! ✨"],
                spring: ['I love spring — flowers everywhere! 🌸', 'Spring is so pretty! I feel like blooming 🌷', 'Look at my flower crown! 🌼'],
                summer: ["I love summer, it's so pretty! ☀️", "Sunglasses on — let's study in the sun! 😎", "Summer vibes! Don't forget your water 🍉"],
                autumn: ['Autumn leaves are so cozy! 🍁', 'I love autumn — warm and pretty 🍂', 'New beret, do you like it? 🧡'],
                winter: ["Brrr! I love winter, it's so sparkly ❄️", 'My scarf keeps me warm ⛄', "Snow day! Let's study with hot cocoa ☕"]
            },
            themeLight: ['So bright and fresh! ☀️', "Lights on! Let's do this ✨"], themeDark: ['Cozy dark mode 🌙', 'Shhh... night owl mode 🦉'],
            quick: 'Quick access', home: 'Home', courses: 'Courses', quiz: 'Quiz', pomodoro: 'Pomodoro'
        },
        my: {
            hiFirst: 'မင်္ဂလာပါ! ကျွန်တော်က သင့်စာလေ့လာဖော်ပါ 👋', welcomeBack: 'ပြန်လည်ကြိုဆိုပါတယ်! စာလေ့လာဖို့ အဆင်သင့်လား?', back: 'ပြန်လည်ကြိုဆိုပါတယ်!',
            ten: 'သင် ၁၀ မိနစ် လေ့လာပြီးပါပြီ!', pomoDone: 'အရမ်းကောင်းတယ်! သင်လုပ်နိုင်ခဲ့ပြီ!', taskDone: 'ဝိုး! နောက်ထပ်လုပ်ငန်းတစ်ခု ပြီးသွားပြီ!', three: 'ကြည့်စမ်း၊ သင် ထိရောက်စွာ လုပ်ဆောင်နေပါလား!',
            startSmall: 'အသေးလေးတစ်ခုနဲ့ စကြည့်ရအောင်လား?',
            tickle: ['ဟီးဟီး! ယားတယ်! 😆', 'ဟားဟား၊ ရပ်ပါ~ ယားတယ်! 🤭', 'ဟီးဟီး~ ယားတယ်၊ ယားတယ်! 💕', 'အိုး! ယားတယ်နော်! 😂'],
            season: {
                default: ['ပုံမှန်ပုံစံလေးကို ပြန်ရောက်ပြီ! 🤖', 'ရိုးရိုးလေးနဲ့ တောက်ပတယ် — ကျွန်ုပ်ပါ! ✨'],
                spring: ['နွေဦးကို ချစ်တယ် — နေရာတိုင်းမှာ ပန်းတွေ! 🌸', 'နွေဦးက သိပ်လှတယ်! ပန်းလေးတွေလို ပွင့်လန်းချင်တယ် 🌷', 'ကျွန်ုပ်ရဲ့ ပန်းသီးဆောင်းလေးကို ကြည့်ပါဦး! 🌼'],
                summer: ['နွေရာသီကို ချစ်တယ်၊ သိပ်လှတယ်! ☀️', 'မျက်မှန်နက်တပ်ပြီ — နေရောင်အောက်မှာ စာကျက်ရအောင်! 😎', 'နွေရာသီအငွေ့အသက်! ရေသောက်ဖို့ မမေ့နဲ့နော် 🍉'],
                autumn: ['ဆောင်းဦးရဲ့ သစ်ရွက်တွေက နွေးထွေးတယ်! 🍁', 'ဆောင်းဦးကို ချစ်တယ် — နွေးပြီး လှတယ် 🍂', 'ဦးထုပ်အသစ်လေး လှလား? 🧡'],
                winter: ['ဟူး! ဆောင်းရာသီကို ချစ်တယ်၊ တလက်လက်နဲ့ လှတယ် ❄️', 'ကျွန်ုပ်ရဲ့ လည်စည်းက နွေးတယ် ⛄', 'နှင်းကျတဲ့ နေ့! ကိုကိုးနဲ့ စာကျက်ရအောင် ☕']
            },
            themeLight: ['တောက်ပပြီး လန်းဆန်းတယ်! ☀️', 'မီးဖွင့်လိုက်ပြီ! စလိုက်ရအောင် ✨'], themeDark: ['အမှောင်မုဒ်လေး နွေးတယ် 🌙', 'ရှူး... ညဘက်ငှက်မုဒ် 🦉'],
            quick: 'အမြန်သွားရန်', home: 'ပင်မစာမျက်နှာ', courses: 'ဘာသာရပ်များ', quiz: 'ဉာဏ်စမ်းမေးခွန်း', pomodoro: 'ပိုမိုဒိုရို'
        }
    };
    const t = (k) => { const m = MSG[lang()] || MSG.en; return m[k] !== undefined ? m[k] : MSG.en[k]; };

    // quick access items: [id, page, icon]
    const NAV = [['home', 'home.html', '🏠'], ['courses', 'course.html', '📚'], ['quiz', 'qiz.html', '🧠'], ['pomodoro', null, '⏱️']];

    /* ---------------------------------------------------------- look & animations */
    const BOOK = '<svg viewBox="0 0 60 36"><path d="M30 6 C22 1 10 1 3 4 V32 C10 29 22 29 30 34 C38 29 50 29 57 32 V4 C50 1 38 1 30 6Z" fill="#fff"/><path d="M30 6 V34" stroke="#0284c7" stroke-width="2"/><path d="M8 11 H25 M8 17 H25 M8 23 H22 M35 11 H52 M35 17 H52 M35 23 H48" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round"/><path d="M3 4 C10 1 22 1 30 6 C38 1 50 1 57 4" stroke="#0284c7" stroke-width="2" fill="none"/></svg>';
    const CSS = `
.robot-wrap{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));width:clamp(56px,13vw,76px);z-index:900;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;outline:0;touch-action:none}
.rb-stage{position:relative;width:100%}
.robot-wrap .robot-svg{width:100%;height:auto;display:block;overflow:visible;filter:drop-shadow(0 8px 14px rgba(0,0,0,.35))}
.robot-wrap .rb-arm{transition:transform .35s ease;transform-origin:17px 62px}.robot-wrap .rb-armR{transform-origin:63px 62px}
.robot-wrap .rb-eye{transform-box:fill-box;transform-origin:50% 100%;transition:transform .12s ease}
.robot-wrap .rb-eye-shine{transition:opacity .1s ease}
.robot-wrap.appear{animation:rbIn .45s ease-out 1}
.rb-book{position:absolute;left:25%;top:61%;width:50%;opacity:0;transform:translateY(6px) scale(.8);transition:.4s;pointer-events:none}
.rb-book svg{width:100%;height:auto;display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}
.rb-zzz{position:absolute;right:-6%;top:-6%;opacity:0;pointer-events:none;font-weight:700;color:#7dd3fc;font-size:.8rem;display:flex;gap:2px;align-items:flex-end}
.rb-zzz span:nth-child(2){font-size:1.05em}.rb-zzz span:nth-child(3){font-size:1.3em}
.rb-spark{position:absolute;inset:-14% -16%;opacity:0;pointer-events:none;font-size:.9rem}
.rb-spark i{position:absolute;font-style:normal}
.rb-spark i:nth-child(1){left:2%;top:10%}.rb-spark i:nth-child(2){right:0;top:0}.rb-spark i:nth-child(3){right:6%;top:46%}.rb-spark i:nth-child(4){left:0;top:48%}

/* natural blink: closes cleanly down to bottom lid, hides eye shine */
.robot-wrap.blink .rb-eye{transform:scaleY(.08)}
.robot-wrap.blink .rb-eye-shine{opacity:0}

/* talking mouth animation */
.robot-wrap.talking:not(.tickle) .rb-mouth{opacity:0}
.robot-wrap.talking:not(.tickle) .rb-talk-mouth{opacity:1;transform-box:fill-box;transform-origin:center;animation:rbTalk .22s ease-in-out infinite alternate}
@keyframes rbTalk{0%{transform:scale(.55,.35)}50%{transform:scale(1.05,1.15)}100%{transform:scale(.8,.75)}}

/* states */
.robot-wrap[data-state=reading] .rb-book{opacity:1;transform:none}
.robot-wrap[data-state=reading] .rb-eye{transform:translateY(1.8px) scaleY(.68)}
.robot-wrap[data-state=reading] .rb-armL{transform:rotate(-24deg)}.robot-wrap[data-state=reading] .rb-armR{transform:rotate(24deg)}
.robot-wrap[data-state=reading].lookup .rb-eye{transform:translateY(-1.6px) scaleY(1)}
.robot-wrap[data-state=sleep] .rb-eye{transform:scaleY(.08)}
.robot-wrap[data-state=sleep] .rb-eye-shine{opacity:0}
.robot-wrap[data-state=sleep] .rb-zzz{opacity:1}

/* seasonal background particles */
.rb-flake{transform-box:fill-box;transform-origin:center;animation:rbSnowFloat 3.4s ease-in-out infinite}
.rb-petal{transform-box:fill-box;transform-origin:center;animation:rbPetalDrift 3.6s ease-in-out infinite}
.rb-leaf{transform-box:fill-box;transform-origin:center;animation:rbLeafFall 3.8s ease-in-out infinite}
.rb-sun-glow{transform-box:fill-box;transform-origin:center;animation:rbSunPulse 2.6s ease-in-out infinite}
.rb-sun-rays{transform-box:fill-box;transform-origin:center;animation:rbSunSpin 14s linear infinite}
@keyframes rbSnowFloat{0%,100%{transform:translateY(-3px) rotate(0deg);opacity:.45}50%{transform:translateY(5px) rotate(35deg);opacity:1}}
@keyframes rbPetalDrift{0%,100%{transform:translate(0,-3px) rotate(0deg);opacity:.5}50%{transform:translate(-3px,5px) rotate(25deg);opacity:1}}
@keyframes rbLeafFall{0%,100%{transform:translate(-2px,-3px) rotate(-12deg);opacity:.55}50%{transform:translate(3px,5px) rotate(18deg);opacity:1}}
@keyframes rbSunPulse{0%,100%{transform:scale(.9);opacity:.28}50%{transform:scale(1.22);opacity:.5}}
@keyframes rbSunSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}

/* seasonal cute action reactions */
.robot-wrap.season-spring .rb-body-group{transform-origin:40px 92px;animation:rbSpringHop .48s ease-in-out 3}
.robot-wrap.season-spring .rb-armL{transform:rotate(-42deg)}.robot-wrap.season-spring .rb-armR{transform:rotate(42deg)}
.robot-wrap.season-summer .rb-body-group{transform-origin:40px 92px;animation:rbSummerCool 1.4s ease-in-out 1}
.robot-wrap.season-summer .rb-armR{transform:rotate(-110deg)}
.robot-wrap.season-autumn .rb-body-group{transform-origin:40px 92px;animation:rbAutumnSway .7s ease-in-out 2}
.robot-wrap.season-autumn .rb-armL{transform:rotate(-22deg)}.robot-wrap.season-autumn .rb-armR{transform:rotate(22deg)}
.robot-wrap.season-winter .rb-body-group{transform-origin:40px 92px;animation:rbWinterShiver .15s ease-in-out 10}
.robot-wrap.season-winter .rb-armL{transform:rotate(-35deg)}.robot-wrap.season-winter .rb-armR{transform:rotate(35deg)}
@keyframes rbSpringHop{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-9px) scale(1.03,.97)}}
@keyframes rbSummerCool{0%,100%{transform:rotate(0)}35%,65%{transform:rotate(-7deg) translateY(-2px)}}
@keyframes rbAutumnSway{0%,100%{transform:rotate(0)}25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}
@keyframes rbWinterShiver{0%,100%{transform:translateX(-1.5px)}50%{transform:translateX(1.5px)}}

/* short reactions */
.robot-wrap.celebrate .robot-svg{animation:robotJump .55s ease-in-out 3}
.robot-wrap.celebrate .rb-armL{transform:rotate(-75deg)}.robot-wrap.celebrate .rb-armR{transform:rotate(75deg)}
.robot-wrap.celebrate .rb-spark{opacity:1}
.robot-wrap.wave .rb-armR{animation:armWave .55s ease-in-out 3}
.robot-wrap.twirl .rb-stage{animation:rbTwirl .8s ease-in-out 1}
.robot-wrap.tickle .rb-stage{animation:rbTickle .17s ease-in-out 10}
.robot-wrap.tickle .rb-eyes,.robot-wrap.tickle .rb-mouth{opacity:0}.robot-wrap.tickle .rb-happy,.robot-wrap.tickle .rb-laugh{opacity:1}
.robot-wrap.tickle .rb-armL{transform:rotate(-34deg)}.robot-wrap.tickle .rb-armR{transform:rotate(34deg)}
@keyframes rbIn{from{opacity:0;transform:translateY(12px) scale(.85)}to{opacity:1;transform:none}}
@keyframes rbTickle{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg) translateY(-2px)}}
@keyframes rbTwirl{0%{transform:scaleX(1)}25%{transform:scaleX(.08) translateY(-6px)}50%{transform:scaleX(-1) translateY(-10px)}75%{transform:scaleX(.08) translateY(-4px)}100%{transform:scaleX(1)}}
@keyframes robotJump{0%,100%{transform:translateY(0)}50%{transform:translateY(-16px)}}
@keyframes armWave{0%,100%{transform:rotate(0)}50%{transform:rotate(-120deg)}}
@keyframes rbHeart{0%{opacity:0;transform:translate(0,0) scale(.4)}15%{opacity:1}100%{opacity:0;transform:translate(var(--dx,0),-78px) scale(1.25)}}
.rb-heart{position:absolute;left:50%;top:18%;font-size:15px;line-height:1;pointer-events:none;animation:rbHeart 1.5s ease-out 1 forwards}

/* speech bubble + quick access panel */
.robot-bubble,.rb-panel{position:absolute;right:0;bottom:calc(100% + 10px);background:var(--p1,#141b2b);color:var(--text-main,#f8fafc);border:1px solid var(--accent,#38bdf8);box-shadow:0 14px 34px -10px rgba(0,0,0,.55);cursor:default;transition:opacity .2s,transform .2s}
.robot-bubble{width:max-content;max-width:min(230px,70vw);padding:10px 30px 10px 12px;border-radius:14px 14px 4px 14px;font-size:.82rem;line-height:1.45;opacity:0;transform:translateY(8px) scale(.95);pointer-events:none}
.robot-bubble.show{opacity:1;transform:none;pointer-events:auto}
.robot-bubble button{position:absolute;top:2px;right:2px;width:26px;height:26px;border:0;border-radius:50%;background:none;color:var(--text-muted,#94a3b8);cursor:pointer;font-size:.8rem}
.robot-bubble button:hover{color:#ef4444}
.rb-panel{width:196px;padding:8px;border-radius:16px;display:none}
.rb-panel.show{display:block}
.rb-panel h4{margin:2px 8px 6px;font-size:.7rem;letter-spacing:.07em;text-transform:uppercase;color:var(--text-muted,#94a3b8);font-weight:600}
.rb-go{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:8px 10px;border-radius:12px;border:1px solid transparent;background:none;color:inherit;font:inherit;font-size:.9rem;font-weight:600;text-decoration:none;cursor:pointer;text-align:left}
.rb-go i{font-style:normal;font-size:1.15rem;width:1.5rem;text-align:center}
.rb-go:hover,.rb-go:focus-visible{background:color-mix(in srgb,var(--accent,#38bdf8) 14%,transparent);border-color:var(--accent,#38bdf8);outline:0}
.rb-go.here{opacity:.5;cursor:default}
@media(max-width:640px){.robot-wrap{bottom:max(76px,env(safe-area-inset-bottom))}}
@media(prefers-reduced-motion:reduce){.robot-wrap *,.robot-wrap{animation:none!important;transition:none!important}}
`;

    /* ---------------------------------------------------------- state */
    let wrap = null, stage = null, bubble = null, panel = null, bubbleTimer = null, talkTimer = null, tickTimer = null, lookTimer = null, blinkTimer = null;
    let state = 'idle', lastActive = Date.now(), lastSpoke = 0, autoSpoken = 0, lastTickle = 0, hiddenAt = 0, bound = false;
    const BREAK_MS = 5 * 60 * 1000;

    const isStudying = () => { try { return !!(isRunning || swRunning); } catch (e) { return false; } };
    const studiedToday = () => {
        try { const d = new Date().toDateString(); return (JSON.parse(localStorage.getItem('study_focus_history')) || []).some(h => new Date(h.date).toDateString() === d); } catch (e) { return false; }
    };
    const modalOpen = () => !!document.querySelector('.modal-overlay.active,.viewer-overlay.active');
    const panelOpen = () => !!(panel && panel.classList.contains('show'));

    function renderRobot() {
        if (!wrap || !window.Art) return;
        stage.innerHTML = Art.robot(season()) + '<div class="rb-book">' + BOOK + '</div><div class="rb-zzz"><span>z</span><span>z</span><span>Z</span></div><div class="rb-spark"><i>✨</i><i>⭐</i><i>✨</i><i>⭐</i></div>';
    }
    const setState = (s) => { if (wrap && wrap.dataset.state !== s) { wrap.dataset.state = s; state = s; } };
    function flash(cls, ms) {
        if (!wrap) return;
        wrap.classList.remove(cls); void wrap.offsetWidth; wrap.classList.add(cls);
        setTimeout(() => wrap && wrap.classList.remove(cls), ms);
    }

    /* ---------------------------------------------------------- natural blinking */
    function scheduleBlink() {
        clearTimeout(blinkTimer);
        if (!wrap) return;
        const delay = 2800 + Math.random() * 3600;
        blinkTimer = setTimeout(() => {
            if (!wrap) return;
            if (!document.hidden && state !== 'sleep' && !wrap.classList.contains('tickle')) {
                flash('blink', 150);
                if (Math.random() < 0.25) {
                    setTimeout(() => wrap && state !== 'sleep' && flash('blink', 140), 230);
                }
            }
            scheduleBlink();
        }, delay);
    }

    function stopTalking() {
        clearTimeout(talkTimer);
        if (wrap) wrap.classList.remove('talking');
    }

    function hideBubble() {
        if (bubble) bubble.classList.remove('show');
        stopTalking();
    }

    // mode: undefined = automatic message (rare), 'prio' = reaction to something real, 'force' = direct reaction to the person's touch / settings
    function say(text, mode) {
        if (!bubble || !text || panelOpen()) return false;
        const now = Date.now();
        if (mode !== 'force') {
            if (now - lastSpoke < (mode === 'prio' ? 6000 : 30000) || (!mode && autoSpoken >= 6)) return false;
            if (!mode) autoSpoken++;
        }
        lastSpoke = now;
        bubble.querySelector('span').textContent = text;
        bubble.classList.add('show');

        if (wrap) {
            wrap.classList.add('talking');
            clearTimeout(talkTimer);
            const talkMs = Math.min(3400, Math.max(1100, text.length * 65));
            talkTimer = setTimeout(stopTalking, talkMs);
        }

        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(hideBubble, 5200);
        return true;
    }

    /* ---------------------------------------------------------- quick access panel */
    const pageName = () => ((window.location && location.pathname || '').split('/').pop() || 'index.html').toLowerCase();
    function buildPanel() {
        if (!panel) return;
        const here = pageName();
        panel.innerHTML = `<h4>${t('quick')}</h4>` + NAV.map(([id, href, icon]) => {
            if (!href) return `<button type="button" class="rb-go" data-go="${id}"><i>${icon}</i>${t(id)}</button>`;
            const cur = here === href || (href === 'home.html' && here === 'home');
            return `<a class="rb-go${cur ? ' here' : ''}" href="${href}" data-go="${id}"${cur ? ' aria-current="page"' : ''}><i>${icon}</i>${t(id)}</a>`;
        }).join('');
    }
    function openPanel() { if (!panel) return; buildPanel(); hideBubble(); panel.classList.add('show'); }
    function closePanel() { if (panel) panel.classList.remove('show'); }
    function togglePanel() { panelOpen() ? closePanel() : openPanel(); }

    function onGo(el, e) {
        const id = el.dataset.go;
        if (window.appGo && window.appGo(id)) { e.preventDefault && e.preventDefault(); closePanel(); return; }
        if (id === 'pomodoro') {
            e.preventDefault && e.preventDefault();
            closePanel();
            const b = document.getElementById('openPomoBtn');
            if (b) b.click(); else window.location.href = 'home.html';
            return;
        }
        if (el.classList && el.classList.contains('here')) { e.preventDefault && e.preventDefault(); closePanel(); return; }
        closePanel();
    }

    /* ---------------------------------------------------------- what is the buddy doing? */
    function tick() {
        if (!wrap || document.hidden) return;
        const idle = Date.now() - lastActive;
        if (isStudying()) {
            setState('reading');
            if (!lookTimer) lookTimer = setTimeout(() => { lookTimer = null; flash('lookup', 1300); }, 9000 + Math.random() * 9000);
        } else if (idle > 90000) {
            setState('sleep'); nudgeZero();
        } else {
            setState('idle');
        }
    }
    function markActive() {
        const away = Date.now() - lastActive;
        lastActive = Date.now();
        if (wrap && wrap.dataset.state === 'sleep') {
            setState(isStudying() ? 'reading' : 'idle');
            if (away >= BREAK_MS) welcomeBackShort();
        }
    }
    function welcomeBackShort() { flash('wave', 1800); say(t('back'), 'prio'); }
    function nudgeZero() {
        if (SSget('buddy_zero') || studiedToday() || isStudying()) return;
        if (say(t('startSmall'))) SSset('buddy_zero', '1');
    }
    function whenFree(fn, tries) {
        tries = tries || 0;
        if (modalOpen() && tries < 120) { setTimeout(() => whenFree(fn, tries + 1), 500); return; }
        fn();
    }
    function onFocus(e) {
        const d = e.detail || {};
        if (d.type === 'start') setState('reading');
        else if (d.type === 'stop') tick();
        else if (d.type === 'progress') {
            if (d.minutes === 10 && SSget('buddy_ten') !== String(new Date().getHours())) { SSset('buddy_ten', String(new Date().getHours())); say(t('ten'), 'prio'); }
        } else if (d.type === 'done') {
            setState('idle'); whenFree(() => { flash('celebrate', 1800); say(t('pomoDone'), 'prio'); });
        }
    }
    function onTaskChecked(e) {
        const el = e.target;
        if (!el || el.type !== 'checkbox' || !el.checked || !el.closest('.todo-item,li,.todo-left')) return;
        const n = (parseInt(SSget('buddy_tasks')) || 0) + 1; SSset('buddy_tasks', n);
        flash('celebrate', 1800);
        say(n % 3 === 0 ? t('three') : t('taskDone'), 'prio');
    }
    function greet() {
        if (SSget('buddy_greeted')) return;
        SSset('buddy_greeted', '1');
        let last = 0; try { last = parseInt(localStorage.getItem('pref_lastvisit')) || 0; localStorage.setItem('pref_lastvisit', Date.now()); } catch (e) { }
        flash('wave', 1800);
        if (!last) say(t('hiFirst'), 'prio');
        else if (Date.now() - last > 3 * 3600 * 1000) say(t('welcomeBack'), 'prio');
        setTimeout(nudgeZero, 22000);
    }

    /* ---------------------------------------------------------- rub = ticklish */
    const rub = { lastX: null, dir: 0, dist: 0, rev: [] };
    function resetRub() { rub.lastX = null; rub.dir = 0; rub.dist = 0; rub.rev = []; }
    function trackRub(e) {
        const x = e.clientX;
        if (rub.lastX === null) { rub.lastX = x; return; }
        const dx = x - rub.lastX;
        if (Math.abs(dx) < 1.5) return;
        const d = dx > 0 ? 1 : -1, now = Date.now();
        if (rub.dir && d !== rub.dir) { if (rub.dist >= 6) rub.rev.push(now); rub.dist = 0; }
        rub.dir = d; rub.dist += Math.abs(dx); rub.lastX = x;
        rub.rev = rub.rev.filter(tm => now - tm < 1400);
        if (rub.rev.length >= 5) { resetRub(); tickle(); }
    }
    function hearts(n) {
        for (let i = 0; i < n; i++) {
            const h = document.createElement('span');
            h.className = 'rb-heart'; h.textContent = pick(['💖', '💗', '💕', '❤️']);
            h.style.setProperty('--dx', (Math.random() * 50 - 25).toFixed(0) + 'px');
            h.style.animationDelay = (i * 0.11).toFixed(2) + 's';
            h.style.left = (30 + Math.random() * 40).toFixed(0) + '%';
            stage.appendChild(h);
            setTimeout(() => h.remove(), 1900 + i * 110);
        }
    }
    function tickle() {
        const now = Date.now();
        if (now - lastTickle < 2500 || !wrap) return;
        lastTickle = now; lastActive = now;
        closePanel();
        if (wrap.dataset.state === 'sleep') setState('idle');
        flash('tickle', 1800); hearts(8);
        say(pick(t('tickle')), 'force');
    }

    /* ---------------------------------------------------------- season / theme / language reactions */
    function actForSeason(s) {
        if (!wrap) return;
        const map = {
            spring: ['season-spring', 1500],
            summer: ['season-summer', 1500],
            autumn: ['season-autumn', 1500],
            winter: ['season-winter', 1600],
            default: ['twirl', 800]
        };
        const [cls, ms] = map[s] || map.default;
        flash(cls, ms);
    }

    function onPrefs(e) {
        const d = e.detail || {};
        if (d.key === 'robot') { d.value === 'off' ? unmount() : mount(); return; }
        if (!wrap) return;
        if (d.key === 'lang') { buildPanel(); return; }
        if (d.key === 'season' || d.key === 'theme') {
            const curSeason = season();
            renderRobot();
            if (d.key === 'season') {
                actForSeason(curSeason);
                const text = pick(t('season')[curSeason] || t('season').default);
                setTimeout(() => say(text, 'force'), 450);
            } else {
                flash('twirl', 800);
                const text = pick(d.value === 'light' ? t('themeLight') : t('themeDark'));
                setTimeout(() => say(text, 'force'), 600);
            }
        }
    }

    /* ---------------------------------------------------------- mount */
    function mount() {
        if (wrap || !window.Art || document.body.hasAttribute('data-no-robot') || !robotOn()) return;
        if (!document.getElementById('buddyStyles')) { const s = document.createElement('style'); s.id = 'buddyStyles'; s.textContent = CSS; document.head.appendChild(s); }
        wrap = document.createElement('div');
        wrap.id = 'robotCompanion'; wrap.className = 'robot-wrap appear'; wrap.dataset.state = 'idle';
        wrap.setAttribute('role', 'button'); wrap.setAttribute('aria-label', 'Study buddy — quick access'); wrap.tabIndex = 0;
        stage = document.createElement('div'); stage.className = 'rb-stage';
        bubble = document.createElement('div'); bubble.className = 'robot-bubble';
        bubble.innerHTML = '<span></span><button type="button" aria-label="Close">✕</button>';
        bubble.querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); hideBubble(); });
        panel = document.createElement('div'); panel.className = 'rb-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Quick access');
        wrap.append(stage, bubble, panel);
        document.getElementById('phone').appendChild(wrap);
        renderRobot();
        scheduleBlink();

        wrap.addEventListener('pointermove', trackRub);
        wrap.addEventListener('pointerleave', resetRub);
        wrap.addEventListener('click', (e) => {
            if (e.target.closest && e.target.closest('.robot-bubble')) return;
            const go = e.target.closest && e.target.closest('[data-go]');
            if (go) { onGo(go, e); return; }
            if (e.target.closest && e.target.closest('.rb-panel')) return;
            if (Date.now() - lastTickle < 600) return;
            lastActive = Date.now();
            if (window.appRobotTap) { window.appRobotTap(); return; }
            togglePanel();
        });
        wrap.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === wrap) { e.preventDefault(); if (window.appRobotTap) window.appRobotTap(); else togglePanel(); } });

        if (!bound) {
            bound = true;
            ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(ev => window.addEventListener(ev, markActive, { passive: true }));
            document.addEventListener('pointerdown', (e) => { if (panelOpen() && !wrap.contains(e.target)) closePanel(); });
            document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });
            window.addEventListener('buddy:focus', onFocus);
            window.addEventListener('prefschange', onPrefs);
            document.addEventListener('change', onTaskChecked);
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) { hiddenAt = Date.now(); return; }
                if (hiddenAt && Date.now() - hiddenAt >= BREAK_MS && wrap) { lastActive = Date.now(); welcomeBackShort(); }
                hiddenAt = 0; tick();
            });
        }
        clearInterval(tickTimer); tickTimer = setInterval(tick, 5000);
        setTimeout(tick, 300);
        setTimeout(greet, 900);
    }
    function unmount() {
        if (!wrap) return;
        clearInterval(tickTimer); clearTimeout(bubbleTimer); clearTimeout(talkTimer); clearTimeout(blinkTimer); clearTimeout(lookTimer); lookTimer = null;
        wrap.remove(); wrap = null; stage = null; bubble = null; panel = null;
    }

    window.Buddy = { say, mount, unmount, tickle, togglePanel, get state() { return state; } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
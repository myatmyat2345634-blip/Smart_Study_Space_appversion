/* ==========================================================
   Art: season trees (growth stages) and the robot companion.
   Pure functions that return SVG strings.
   ========================================================== */
(function (root) {
    const PAL = {
        default: { light: '#a7f3d0', mid: '#34d399', dark: '#047857', under: '#065f46' },
        spring:  { light: '#ffe4f1', mid: '#f9a8d4', dark: '#db2777', under: '#9d174d' },
        summer:  { light: '#ecfccb', mid: '#84cc16', dark: '#3f6212', under: '#365314' },
        autumn:  { light: '#fde68a', mid: '#f97316', dark: '#9a3412', under: '#7c2d12' },
        winter:  { light: '#f8fafc', mid: '#9db8cf', dark: '#476a86', under: '#334e68' }
    };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

    // canopy blobs: [cx, cy, r]
    const BLOBS = [[28, 52, 15], [72, 52, 15], [50, 24, 17], [34, 38, 17], [66, 38, 17], [50, 46, 26]];
    // decoration dots scattered on the canopy: [cx, cy, r]
    const DOTS = [[34, 30, 2.2], [58, 22, 2], [66, 36, 2.4], [42, 46, 2], [56, 50, 2.3], [30, 48, 2], [72, 50, 2], [50, 36, 2.2], [44, 16, 1.8], [62, 46, 1.9]];

    function canopy(season, id) {
        const c = PAL[season] || PAL.default;
        let s = '';
        // shadow layer
        BLOBS.forEach(b => { s += `<circle cx="${b[0]}" cy="${b[1] + 2.5}" r="${b[2]}" fill="${c.under}"/>`; });
        // body
        BLOBS.forEach(b => { s += `<circle cx="${b[0]}" cy="${b[1]}" r="${b[2]}" fill="url(#cg-${id})"/>`; });
        // soft highlights
        s += `<ellipse cx="40" cy="26" rx="11" ry="7" fill="#fff" opacity=".28"/><ellipse cx="62" cy="20" rx="6" ry="4" fill="#fff" opacity=".22"/>`;
        // leaf texture
        [[30, 58], [46, 62], [60, 60], [72, 58], [52, 54], [38, 50]].forEach(p => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${c.dark}" opacity=".28"/>`; });

        if (season === 'spring') {
            DOTS.forEach((d, i) => { s += `<circle cx="${d[0]}" cy="${d[1]}" r="${d[2] + .8}" fill="#fff"/><circle cx="${d[0]}" cy="${d[1]}" r="${i % 2 ? .9 : 1.1}" fill="#facc15"/>`; });
        } else if (season === 'summer') {
            [[36, 54], [60, 52], [48, 36], [68, 44], [30, 44]].forEach((d, i) => { s += `<circle cx="${d[0]}" cy="${d[1]}" r="2.6" fill="${i % 2 ? '#ef4444' : '#fde047'}"/><circle cx="${d[0] - .8}" cy="${d[1] - .8}" r=".8" fill="#fff" opacity=".7"/>`; });
        } else if (season === 'autumn') {
            DOTS.forEach((d, i) => { s += `<circle cx="${d[0]}" cy="${d[1]}" r="${d[2] + .5}" fill="${i % 3 === 0 ? '#dc2626' : i % 3 === 1 ? '#fbbf24' : '#b91c1c'}" opacity=".9"/>`; });
        } else if (season === 'winter') {
            // snow caps
            s += `<ellipse cx="50" cy="9" rx="13" ry="5" fill="#fff"/><ellipse cx="34" cy="21" rx="9" ry="4.2" fill="#fff"/><ellipse cx="66" cy="21" rx="9" ry="4.2" fill="#fff"/>
                  <ellipse cx="20" cy="42" rx="7" ry="3.4" fill="#fff"/><ellipse cx="80" cy="42" rx="7" ry="3.4" fill="#fff"/><ellipse cx="50" cy="27" rx="8" ry="3.4" fill="#fff" opacity=".9"/>`;
        }
        return s;
    }

    // season: default|spring|summer|autumn|winter, p: growth 0..1
    function tree(season, p) {
        season = PAL[season] ? season : 'default';
        p = p === undefined ? 1 : clamp(p, 0, 1);
        const c = PAL[season];
        const id = season;

        const trunkH = 8 + 30 * clamp(p / 0.55, 0, 1);            // grows first
        const top = 92 - trunkH;
        const cs = p < 0.14 ? 0 : smooth((p - 0.14) / 0.86);      // canopy appears and swells
        const sproutOpacity = 1 - smooth((p - 0.22) / 0.26);
        const sproutScale = 0.75 + 0.45 * clamp(p / 0.3, 0, 1);

        let svg = `<svg class="tree-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
            <radialGradient id="cg-${id}" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="${c.light}"/><stop offset=".5" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.dark}"/></radialGradient>
            <linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="#b8793a"/><stop offset=".55" stop-color="#8a5324"/><stop offset="1" stop-color="#5b3515"/></linearGradient></defs>`;

        // ground
        svg += season === 'winter'
            ? `<ellipse cx="50" cy="93" rx="27" ry="5" fill="#e2e8f0"/><ellipse cx="46" cy="91.5" rx="16" ry="3" fill="#fff"/>`
            : `<ellipse cx="50" cy="93" rx="24" ry="4.2" fill="#000" opacity=".28"/>`;
        if (season === 'autumn') svg += `<ellipse cx="30" cy="92" rx="4" ry="1.6" fill="#f97316"/><ellipse cx="72" cy="93" rx="3.6" ry="1.5" fill="#dc2626"/><ellipse cx="62" cy="94" rx="3" ry="1.3" fill="#fbbf24"/>`;
        if (season === 'spring') svg += `<circle cx="28" cy="92" r="2" fill="#f9a8d4"/><circle cx="74" cy="93" r="1.8" fill="#fff"/><circle cx="66" cy="94" r="1.5" fill="#f472b6"/>`;

        // trunk (taller as it grows)
        if (p >= 0.1) {
            svg += `<g transform="translate(0 92) scale(1 ${(trunkH / 38).toFixed(3)}) translate(0 -92)">
                <path d="M43.5 93 C46 82 47.4 70 46.6 54 L53.4 54 C52.6 70 54 82 56.5 93 Z" fill="url(#tg)"/>
                <path d="M50 74 L38 62" stroke="#7a4a1e" stroke-width="3" stroke-linecap="round"/><path d="M50 68 L63 57" stroke="#7a4a1e" stroke-width="3" stroke-linecap="round"/></g>`;
        }

        // canopy grows out of the top of the trunk
        if (cs > 0.01) {
            svg += `<g transform="translate(50 ${(top + 4).toFixed(2)}) scale(${cs.toFixed(3)}) translate(-50 -58)">${canopy(season, id)}</g>`;
        }

        // sprout (young stage)
        if (sproutOpacity > 0.01) {
            svg += `<g opacity="${sproutOpacity.toFixed(2)}" transform="translate(50 92) scale(${sproutScale.toFixed(3)}) translate(-50 -92)">
                <path d="M50 92 C50 86 50 80 50 74" stroke="#4ade80" stroke-width="3.2" stroke-linecap="round" fill="none"/>
                <path d="M50 78 C41 79 35 73 34 65 C43 64 49 69 50 78Z" fill="#16a34a"/>
                <path d="M50 75 C59 76 65 70 66 62 C57 61 51 66 50 75Z" fill="#4ade80"/>
                <path d="M50 78 C45 76 40 71 38 67" stroke="#bbf7d0" stroke-width="1" fill="none" opacity=".6"/></g>`;
        }
        return svg + '</svg>';
    }

    // ---------- Robot companion (outfit + seasonal backdrop effects) ----------
    const bz = (p, t) => { const u = 1 - t; return [0, 1].map(i => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]); };
    const bzAngle = (p, t) => { const a = bz(p, Math.max(0, t - .01)), b = bz(p, Math.min(1, t + .01)); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; };
    const f2 = (n) => +(+n).toFixed(2);
    const flower = (cx, cy, r, c1, c2, mid) => {
        let s = '';
        for (let k = 0; k < 5; k++) { const a = (k * 72 - 90) * Math.PI / 180; s += `<circle cx="${f2(cx + Math.cos(a) * r * .62)}" cy="${f2(cy + Math.sin(a) * r * .62)}" r="${f2(r * .54)}" fill="${c1}" stroke="${c2}" stroke-width=".4"/>`; }
        return s + `<circle cx="${cx}" cy="${cy}" r="${f2(r * .38)}" fill="${mid || '#facc15'}"/><circle cx="${f2(cx - r * .12)}" cy="${f2(cy - r * .12)}" r="${f2(r * .13)}" fill="#fff" opacity=".85"/>`;
    };

    // Cute seasonal particles rendered behind the robot
    function backdrop(season) {
        if (season === 'winter') {
            // Soft snowflakes behind him
            const flakes = [
                [8, 18, 2.2, 0], [72, 24, 2.6, 1], [12, 54, 1.8, 2],
                [69, 60, 2.3, 0.6], [6, 78, 1.6, 1.4], [74, 42, 1.7, 2.1]
            ];
            return `<g class="rb-bg rb-bg-winter">${flakes.map(([x, y, r, d]) =>
                `<g class="rb-flake" style="animation-delay:${d}s">
                    <circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".9"/>
                    <path d="M${x - r * 1.4} ${y} H${x + r * 1.4} M${x} ${y - r * 1.4} V${y + r * 1.4}" stroke="#e0f2fe" stroke-width=".7" stroke-linecap="round"/>
                </g>`
            ).join('')}</g>`;
        }
        if (season === 'spring') {
            // Floating sakura petals behind him
            const petals = [
                [9, 22, -25, 0], [71, 20, 30, 0.8], [7, 56, 20, 1.5],
                [73, 52, -35, 0.4], [14, 80, 15, 1.9], [68, 76, -20, 1.1]
            ];
            return `<g class="rb-bg rb-bg-spring">${petals.map(([x, y, rot, d], i) =>
                `<ellipse class="rb-petal" style="animation-delay:${d}s" cx="${x}" cy="${y}" rx="3.2" ry="1.8" fill="${i % 2 ? '#fbcfe8' : '#f9a8d4'}" transform="rotate(${rot} ${x} ${y})"/>`
            ).join('')}</g>`;
        }
        if (season === 'summer') {
            // Warm sun rays & sparkles behind him
            return `<g class="rb-bg rb-bg-summer">
                <circle cx="67" cy="14" r="9" fill="#fde047" opacity=".35" class="rb-sun-glow"/>
                <circle cx="67" cy="14" r="5.5" fill="#facc15" opacity=".85"/>
                <g stroke="#fde047" stroke-width="1.3" stroke-linecap="round" opacity=".75" class="rb-sun-rays">
                    <line x1="67" y1="3" x2="67" y2="6"/><line x1="67" y1="22" x2="67" y2="25"/>
                    <line x1="56" y1="14" x2="59" y2="14"/><line x1="75" y1="14" x2="78" y2="14"/>
                    <line x1="59.5" y1="6.5" x2="61.5" y2="8.5"/><line x1="72.5" y1="19.5" x2="74.5" y2="21.5"/>
                </g>
            </g>`;
        }
        if (season === 'autumn') {
            // Drifting autumn leaves behind him
            const leaves = [
                [9, 24, '#f97316', -20, 0], [71, 28, '#dc2626', 25, 0.7],
                [7, 58, '#eab308', 35, 1.4], [73, 62, '#ea580c', -30, 0.3],
                [12, 82, '#dc2626', 15, 1.8]
            ];
            return `<g class="rb-bg rb-bg-autumn">${leaves.map(([x, y, col, rot, d]) =>
                `<path class="rb-leaf" style="animation-delay:${d}s" d="M${x} ${y - 3} Q${x + 3.5} ${y} ${x} ${y + 3} Q${x - 3.5} ${y} ${x} ${y - 3}Z" fill="${col}" transform="rotate(${rot} ${x} ${y})"/>`
            ).join('')}</g>`;
        }
        return '';
    }

    function outfit(season) {
        const o = { head: '', face: '', neck: '', handL: '', handR: '', antenna: true };
        if (season === 'spring') {
            o.antenna = false;
            const P = [[14, 31], [13, 13], [67, 13], [66, 31]];
            let leaves = '', flowers = '';
            [.16, .3, .44, .58, .72, .86].forEach((t, i) => { const [x, y] = bz(P, t), a = bzAngle(P, t); leaves += `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="4.6" ry="2" fill="${i % 2 ? '#4ade80' : '#22c55e'}" transform="rotate(${f2(a + (i % 2 ? 38 : -38))} ${f2(x)} ${f2(y)})"/>`; });
            [[.1, 5, '#fbcfe8', '#f472b6'], [.27, 6.2, '#fff', '#fda4af'], [.5, 7.4, '#f9a8d4', '#ec4899'], [.73, 6.2, '#fef3c7', '#fbbf24'], [.9, 5, '#ddd6fe', '#a78bfa']].forEach(([t, r, c1, c2]) => { const [x, y] = bz(P, t); flowers += flower(f2(x), f2(y), r, c1, c2, t === .5 ? '#f97316' : undefined); });
            o.head = `<path d="M14 31 C13 13 67 13 66 31" fill="none" stroke="#2f9e4f" stroke-width="2.8" stroke-linecap="round"/>${leaves}${flowers}
                <g transform="translate(66 14) rotate(18)"><ellipse cx="-3.2" cy="-1.5" rx="3.4" ry="2.4" fill="#f9a8d4" transform="rotate(-25 -3.2 -1.5)"/><ellipse cx="3.2" cy="-1.5" rx="3.4" ry="2.4" fill="#fbcfe8" transform="rotate(25 3.2 -1.5)"/><ellipse cx="-2.4" cy="2.2" rx="2.4" ry="1.8" fill="#f472b6"/><ellipse cx="2.4" cy="2.2" rx="2.4" ry="1.8" fill="#f9a8d4"/><rect x="-.5" y="-3" width="1" height="7" rx=".5" fill="#7c2d6b"/></g>`;
            o.neck = flower(25, 61, 4, '#fbcfe8', '#f472b6') + flower(55, 61, 4, '#fff', '#fda4af');
        } else if (season === 'summer') {
            o.antenna = false;
            o.face = `<g><rect x="19.5" y="31" width="19" height="14.5" rx="7" fill="#0f172a" stroke="#1e293b" stroke-width="1.6"/><rect x="41.5" y="31" width="19" height="14.5" rx="7" fill="#0f172a" stroke="#1e293b" stroke-width="1.6"/>
                <rect x="38" y="35" width="4" height="2.4" rx="1" fill="#1e293b"/><path d="M19.5 36 L13.5 35 M60.5 36 L66.5 35" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/>
                <path d="M23 34.5 Q26 33 30 33.4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/><path d="M45 34.5 Q48 33 52 33.4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>
                <rect x="21.5" y="38.5" width="15" height="5" rx="2.5" fill="#f472b6" opacity=".35"/><rect x="43.5" y="38.5" width="15" height="5" rx="2.5" fill="#f472b6" opacity=".35"/></g>`;
            o.head = `<ellipse cx="40" cy="23" rx="35" ry="7.5" fill="#c58f2f" opacity=".55"/>
                <ellipse cx="40" cy="21" rx="35" ry="8" fill="#f3cf7c" stroke="#d9a441" stroke-width=".9"/>
                <path d="M8 21 C14 14 66 14 72 21" fill="none" stroke="#fde9ad" stroke-width="1.2" opacity=".8"/>
                <path d="M23 19.5 C21 2 59 2 57 19.5 C50 23.5 30 23.5 23 19.5Z" fill="#f8dc92" stroke="#d9a441" stroke-width=".9"/>
                <path d="M24.5 12.5 Q40 17 55.5 12.5 M26 8.2 Q40 11.8 54 8.2" stroke="#e3b24f" stroke-width=".8" fill="none"/>
                <path d="M23.3 19 C34 23 46 23 56.7 19 L57.2 13.6 C46 17.6 34 17.6 22.8 13.6Z" fill="#ef4444"/><path d="M23 16.2 C34 20.2 46 20.2 57 16.2" stroke="#fff" stroke-width="1.1" fill="none" opacity=".85"/>
                <g transform="translate(51 14.5)">${flower(0, 0, 4.4, '#fb7185', '#e11d48', '#fde047')}</g>`;
            let lei = '';
            for (let k = 0; k < 7; k++) { const a = (25 + k * 21.7) * Math.PI / 180; lei += flower(f2(40 + 17.5 * Math.cos(a)), f2(59.8 + 5.4 * Math.sin(a)), 3.6, ['#fb923c', '#f472b6', '#fde047'][k % 3], ['#ea580c', '#db2777', '#eab308'][k % 3]); }
            o.neck = `<path d="M22.5 60 Q40 70 57.5 60" fill="none" stroke="#22c55e" stroke-width="1.3"/>${lei}`;
        } else if (season === 'autumn') {
            o.antenna = false;
            o.head = `<path d="M12.5 27 C9 8 40 1 62 8 C75 13 72 26 64 28.5 C47 33 21 33 12.5 27Z" fill="#ea7a2c" stroke="#b9531a" stroke-width="1"/>
                <path d="M12.5 27 C21 33 47 33 64 28.5 C66 26 66 23.5 65 21.5 C50 27 25 27 13 22.5 C12 24 12 25.5 12.5 27Z" fill="#c95a1b"/>
                <path d="M16 15 C22 8 36 6 48 8" stroke="#fdba74" stroke-width="2" fill="none" stroke-linecap="round" opacity=".55"/>
                <ellipse cx="36" cy="5" rx="3" ry="2.4" fill="#8f3a10"/><rect x="34.8" y="1.6" width="2.4" height="4" rx="1.2" fill="#7c2d12"/>
                <path d="M55 15.5 L56.6 18.8 L59.8 17.8 L58.4 21 L61.6 22.6 L58 23.6 L58.4 27 L55 25 L51.6 27 L52 23.6 L48.4 22.6 L51.6 21 L50.2 17.8 L53.4 18.8Z" fill="#dc2626" stroke="#7f1d1d" stroke-width=".5"/><path d="M55 20 V26" stroke="#7f1d1d" stroke-width=".6"/>`;
            o.neck = `<ellipse cx="40" cy="60" rx="22.5" ry="6.4" fill="#f4a21c" stroke="#c77b0a" stroke-width=".8"/>
                <path d="M20 59 Q40 68 60 59 M21.5 63 Q40 72 58.5 63" stroke="#c2410c" stroke-width="1.3" fill="none" opacity=".75"/>
                <g transform="rotate(-6 52 62)"><rect x="46" y="60" width="11" height="19" rx="3.5" fill="#f4a21c" stroke="#c77b0a" stroke-width=".8"/><path d="M46.5 66 H56.5 M46.5 71 H56.5" stroke="#c2410c" stroke-width="1.5"/><path d="M48.2 79 V82 M51.5 79 V82.5 M54.8 79 V82" stroke="#c77b0a" stroke-width="1.4" stroke-linecap="round"/></g>`;
        } else if (season === 'winter') {
            o.antenna = false;
            o.head = `<path d="M14.5 27 C10 -7 70 -7 65.5 27Z" fill="#3b82f6" stroke="#1d4ed8" stroke-width="1"/>
                <path d="M15.5 20.5 C32 13 48 13 64.5 20.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".95"/>
                <path d="M18.5 12.5 C32 5.5 48 5.5 61.5 12.5" fill="none" stroke="#bfdbfe" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>
                <path d="M25 9 C27 7 30 6 33 5.5" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".45"/>
                <rect x="11" y="22" width="58" height="11" rx="5.5" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1"/>
                ${[16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64].map(x => `<path d="M${x} 23.5 V31.5" stroke="#bfdbfe" stroke-width="1.1" stroke-linecap="round"/>`).join('')}
                <g><circle cx="40" cy="3.4" r="5.6" fill="#f8fafc"/>${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${f2(40 + 4.6 * Math.cos(a * Math.PI / 180))}" cy="${f2(3.4 + 4.2 * Math.sin(a * Math.PI / 180))}" r="2.6" fill="#fff"/>`).join('')}<circle cx="38.4" cy="2.2" r="1.6" fill="#e2e8f0" opacity=".8"/></g>`;
            o.neck = `<ellipse cx="40" cy="60" rx="22.5" ry="6.4" fill="#ef4444" stroke="#b91c1c" stroke-width=".8"/>
                <path d="M20.5 58 Q40 67 59.5 58 M22 62.8 Q40 71.5 58 62.8" stroke="#fff" stroke-width="1.5" fill="none" opacity=".9"/>
                <g transform="rotate(5 33 62)"><rect x="27" y="60" width="11" height="19" rx="3.5" fill="#ef4444" stroke="#b91c1c" stroke-width=".8"/><path d="M27.5 66 H37.5 M27.5 71 H37.5" stroke="#fff" stroke-width="1.7"/><path d="M29.2 79 V82 M32.5 79 V82.5 M35.8 79 V82" stroke="#ef4444" stroke-width="1.4" stroke-linecap="round"/></g>`;
            o.handL = '<ellipse cx="15" cy="77" rx="5.6" ry="5" fill="#fff" stroke="#cbd5e1" stroke-width=".8" transform="rotate(12 15 70)"/><rect x="10" y="72" width="10" height="3.6" rx="1.8" fill="#ef4444" transform="rotate(12 15 70)"/><circle cx="19.4" cy="75.2" r="2.1" fill="#fff" stroke="#cbd5e1" stroke-width=".7" transform="rotate(12 15 70)"/>';
            o.handR = '<ellipse cx="65" cy="77" rx="5.6" ry="5" fill="#fff" stroke="#cbd5e1" stroke-width=".8" transform="rotate(-12 65 70)"/><rect x="60" y="72" width="10" height="3.6" rx="1.8" fill="#ef4444" transform="rotate(-12 65 70)"/><circle cx="60.6" cy="75.2" r="2.1" fill="#fff" stroke="#cbd5e1" stroke-width=".7" transform="rotate(-12 65 70)"/>';
        }
        return o;
    }

    // season: default | spring | summer | autumn | winter
    function robot(season) {
        season = PAL[season] ? season : 'default';
        const o = outfit(season);
        const bg = backdrop(season);
        const antenna = o.antenna ? `<g class="rb-ant"><line x1="40" y1="18" x2="40" y2="8" stroke="#7dd3fc" stroke-width="2.4" stroke-linecap="round"/><circle cx="40" cy="6" r="7" fill="#38bdf8" opacity=".25"/><circle cx="40" cy="6" r="4" fill="#38bdf8"/><circle cx="38.8" cy="4.8" r="1.2" fill="#fff" opacity=".8"/></g>` : '';
        const cheek = season === 'winter' ? '.85' : '.6';
        return `<svg class="robot-svg" viewBox="0 0 80 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
            <linearGradient id="rbh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0f9ff"/><stop offset="1" stop-color="#bae6fd"/></linearGradient>
            <linearGradient id="rbb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#7dd3fc"/></linearGradient></defs>
            ${bg}
            <g class="rb-body-group">
                <ellipse cx="40" cy="95" rx="17" ry="3" fill="#000" opacity=".28" class="rb-shadow"/>
                <g class="rb-foot rb-footL"><ellipse cx="30" cy="89" rx="8.6" ry="4.8" fill="url(#rbb)" stroke="#38bdf8" stroke-width="1.8"/><ellipse cx="28" cy="87.6" rx="3.2" ry="1.4" fill="#fff" opacity=".6"/></g>
                <g class="rb-foot rb-footR"><ellipse cx="50" cy="89" rx="8.6" ry="4.8" fill="url(#rbb)" stroke="#38bdf8" stroke-width="1.8"/><ellipse cx="48" cy="87.6" rx="3.2" ry="1.4" fill="#fff" opacity=".6"/></g>
                ${antenna}
                <rect x="21" y="58" width="38" height="27" rx="12" fill="url(#rbb)" stroke="#38bdf8" stroke-width="2"/>
                <ellipse cx="30" cy="66" rx="6" ry="3" fill="#fff" opacity=".35"/>
                <circle cx="40" cy="73" r="4.6" fill="#0284c7"/><circle cx="40" cy="73" r="2" fill="#7dd3fc"/>
                <g class="rb-arm rb-armL"><ellipse cx="15" cy="70" rx="5" ry="8" fill="url(#rbb)" stroke="#38bdf8" stroke-width="1.6" transform="rotate(12 15 70)"/>${o.handL}</g>
                <g class="rb-arm rb-armR"><ellipse cx="65" cy="70" rx="5" ry="8" fill="url(#rbb)" stroke="#38bdf8" stroke-width="1.6" transform="rotate(-12 65 70)"/>${o.handR}</g>
                ${o.neck}
                <rect x="12" y="18" width="56" height="42" rx="17" fill="url(#rbh)" stroke="#38bdf8" stroke-width="2.2"/>
                <ellipse cx="24" cy="25" rx="8" ry="3" fill="#fff" opacity=".55"/>
                <rect x="19" y="26" width="42" height="26" rx="12" fill="#0b1b33"/>
                <g class="rb-eyes">
                    <g class="rb-eye-wrap rb-eyeL"><ellipse class="rb-eye" cx="31" cy="39" rx="4.4" ry="5.6" fill="#38bdf8"/><circle class="rb-eye-shine" cx="32.4" cy="37" r="1.3" fill="#fff"/></g>
                    <g class="rb-eye-wrap rb-eyeR"><ellipse class="rb-eye" cx="49" cy="39" rx="4.4" ry="5.6" fill="#38bdf8"/><circle class="rb-eye-shine" cx="50.4" cy="37" r="1.3" fill="#fff"/></g>
                </g>
                <g class="rb-happy" opacity="0"><path d="M26.4 41.5 Q31 33.5 35.6 41.5" stroke="#7dd3fc" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M44.4 41.5 Q49 33.5 53.6 41.5" stroke="#7dd3fc" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
                <path class="rb-mouth" d="M35 46.5 Q40 51 45 46.5" stroke="#38bdf8" stroke-width="1.8" fill="none" stroke-linecap="round"/>
                <ellipse class="rb-talk-mouth" cx="40" cy="47.2" rx="3.4" ry="2.3" fill="#f472b6" stroke="#38bdf8" stroke-width="1.1" opacity="0"/>
                <g class="rb-laugh" opacity="0"><path d="M33.5 45.5 Q40 56 46.5 45.5 Q40 48 33.5 45.5Z" fill="#f472b6" stroke="#38bdf8" stroke-width="1.2" stroke-linejoin="round"/></g>
                <circle cx="16" cy="45" r="3" fill="#f9a8d4" opacity="${cheek}"/><circle cx="64" cy="45" r="3" fill="#f9a8d4" opacity="${cheek}"/>
                ${o.face}${o.head}
            </g></svg>`;
    }

    root.Art = { tree, robot, PAL };
})(typeof window !== 'undefined' ? window : globalThis);
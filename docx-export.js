/* Word (.docx) export for the Course notes. No libraries: it builds the .docx (a ZIP of XML files) itself.
   Keeps bold, italic, underline, text colour, highlight, text size, headings, bullet / numbered lists and pictures.
   Used by course.html:  await window.buildDocxBlob(editorElement, title, async img => blobOrNull)            */
(function () {
    'use strict';
    var enc = new TextEncoder();

    /* ---------- tiny ZIP writer (no compression) ---------- */
    var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
    function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
    function u16(v) { return [v & 255, (v >>> 8) & 255]; }
    function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    function zip(files) {
        var parts = [], central = [], offset = 0;
        files.forEach(function (f) {
            var name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
            var local = new Uint8Array([0x50, 0x4b, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(size), u32(size), u16(name.length), u16(0)));
            parts.push(local, name, f.data);
            central.push(new Uint8Array([0x50, 0x4b, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(size), u32(size), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset))), name);
            offset += local.length + name.length + size;
        });
        var cdSize = central.reduce(function (s, p) { return s + p.length; }, 0);
        var end = new Uint8Array([0x50, 0x4b, 5, 6].concat(u16(0), u16(0), u16(files.length), u16(files.length), u32(cdSize), u32(offset), u16(0)));
        return new Blob(parts.concat(central, [end]), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    }

    /* ---------- helpers ---------- */
    var cv = document.createElement('canvas').getContext('2d');
    function hex(c) {                                   // any CSS colour -> "RRGGBB" (or null)
        if (!c) return null;
        try {
            cv.fillStyle = '#000000'; cv.fillStyle = c;
            var v = cv.fillStyle;
            if (/^#[0-9a-f]{6}$/i.test(v)) return v.slice(1).toUpperCase();
            var m = v.match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
            if (m && (m[4] === undefined || parseFloat(m[4]) > 0.05)) return [m[1], m[2], m[3]].map(function (x) { return (+x).toString(16).padStart(2, '0'); }).join('').toUpperCase();
        } catch (e) { }
        return null;
    }
    function lum(h) { var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    var FONT_ATTR = { 1: 16, 2: 20, 3: 24, 4: 28, 5: 36, 6: 48, 7: 72 };       // <font size=n> -> half-points
    var BLOCK = /^(P|DIV|H[1-6]|UL|OL|LI|BLOCKQUOTE|PRE|SECTION|ARTICLE|TABLE|TR|TD|TH|THEAD|TBODY)$/;

    function fmtFor(n, f) {
        var o = { b: f.b, i: f.i, u: f.u, color: f.color, bg: f.bg, sz: f.sz }, t = n.tagName, s = n.style || {};
        if (t === 'B' || t === 'STRONG') o.b = true;
        if (t === 'I' || t === 'EM') o.i = true;
        if (t === 'U') o.u = true;
        if (t === 'FONT') {
            var c = hex(n.getAttribute('color')); if (c && lum(c) < 0.92) o.color = c;
            var sz = FONT_ATTR[n.getAttribute('size')]; if (sz) o.sz = sz;
        }
        if (s.fontWeight) o.b = s.fontWeight === 'bold' || s.fontWeight === 'bolder' || parseInt(s.fontWeight, 10) >= 600;
        if (s.fontStyle) o.i = s.fontStyle === 'italic';
        var td = s.textDecorationLine || s.textDecoration || ''; if (td) o.u = /underline/.test(td);
        if (s.color) { var c2 = hex(s.color); if (c2 && lum(c2) < 0.92) o.color = c2; }
        if (s.backgroundColor) { var b2 = hex(s.backgroundColor); if (b2) o.bg = b2; }
        if (s.fontSize) { var m = /^([\d.]+)(px|pt)$/.exec(s.fontSize); if (m) o.sz = Math.max(8, Math.round(parseFloat(m[1]) * (m[2] === 'px' ? 1.5 : 2))); }
        return o;
    }
    function run(text, f) {
        var rp = '';
        if (f.b) rp += '<w:b/><w:bCs/>';
        if (f.i) rp += '<w:i/><w:iCs/>';
        if (f.color) rp += '<w:color w:val="' + f.color + '"/>';
        if (f.sz) rp += '<w:sz w:val="' + f.sz + '"/><w:szCs w:val="' + f.sz + '"/>';
        if (f.u) rp += '<w:u w:val="single"/>';
        if (f.bg) rp += '<w:shd w:val="clear" w:color="auto" w:fill="' + f.bg + '"/>';
        return '<w:r>' + (rp ? '<w:rPr>' + rp + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + esc(text) + '</w:t></w:r>';
    }

    /* ---------- main ---------- */
    window.buildDocxBlob = async function (editor, title, getBlob) {
        var paras = [], cur = null, media = [], picId = 0;
        function start(pPr) { cur = { pPr: pPr || '<w:spacing w:after="80"/>', runs: [] }; }
        function flush() { if (cur) { paras.push('<w:p><w:pPr>' + cur.pPr + '</w:pPr>' + cur.runs.join('') + '</w:p>'); cur = null; } }
        function ensure() { if (!cur) start(); }

        async function image(n) {
            var blob = null;
            try { blob = await getBlob(n); } catch (e) { }
            if (!blob) { try { blob = await (await fetch(n.src)).blob(); } catch (e) { } }
            if (!blob) { ensure(); cur.runs.push(run('[picture could not be added]', { i: true, color: 'B91C1C' })); return; }
            var url = URL.createObjectURL(blob);
            var im = await new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = url; });
            if (!im) { URL.revokeObjectURL(url); ensure(); cur.runs.push(run('[picture could not be added]', { i: true, color: 'B91C1C' })); return; }
            var w0 = im.naturalWidth || 300, h0 = im.naturalHeight || 200, bytes, ext;
            if (/^image\/(png|jpeg|gif)$/.test(blob.type)) { bytes = new Uint8Array(await blob.arrayBuffer()); ext = blob.type.split('/')[1]; }
            else {                                                    // webp / svg / ... -> PNG
                var c = document.createElement('canvas'); c.width = w0; c.height = h0;
                var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w0, h0); x.drawImage(im, 0, 0);
                var pb = await new Promise(function (r) { c.toBlob(r, 'image/png'); });
                bytes = new Uint8Array(await pb.arrayBuffer()); ext = 'png';
            }
            URL.revokeObjectURL(url);
            var cx = w0 * 9525, cy = h0 * 9525, MAX = 5486400;       // at most 6 inches wide
            if (cx > MAX) { cy = Math.round(cy * MAX / cx); cx = MAX; }
            picId++;
            var name = 'image' + picId + '.' + ext, rid = 'rIdImg' + picId;
            media.push({ name: name, data: bytes, rid: rid, ext: ext });
            ensure();
            cur.runs.push('<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + picId + '" name="Picture ' + picId + '"/>' +
                '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
                '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="' + picId + '" name="' + name + '"/><pic:cNvPicPr/></pic:nvPicPr>' +
                '<pic:blipFill><a:blip r:embed="' + rid + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
                '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>' +
                '</a:graphicData></a:graphic></wp:inline></w:drawing></w:r>');
        }

        async function walk(node, f, ctx) {
            var kids = Array.prototype.slice.call(node.childNodes);
            for (var k = 0; k < kids.length; k++) {
                var n = kids[k];
                if (n.nodeType === 3) {
                    var t = n.nodeValue.replace(/\s+/g, ' ');
                    if (!cur) { t = t.replace(/^ /, ''); if (!t) continue; start(); }
                    else if (!cur.runs.length) t = t.replace(/^ /, '');
                    if (t) cur.runs.push(run(t, f));
                } else if (n.nodeType === 1) {
                    var tag = n.tagName;
                    if (tag === 'SCRIPT' || tag === 'STYLE') continue;
                    if (tag === 'BR') { ensure(); cur.runs.push('<w:r><w:br/></w:r>'); continue; }
                    if (tag === 'IMG') { await image(n); continue; }
                    var nf = fmtFor(n, f);
                    if (tag === 'UL' || tag === 'OL') { flush(); await walk(n, nf, { type: tag, i: 0, depth: (ctx.depth || 0) + 1 }); flush(); continue; }
                    if (tag === 'LI') {
                        flush(); ctx.i = (ctx.i || 0) + 1; var d = ctx.depth || 1;
                        start('<w:spacing w:after="60"/><w:ind w:left="' + (360 + 360 * d) + '" w:hanging="360"/>');
                        cur.runs.push(run(ctx.type === 'OL' ? ctx.i + '. ' : '• ', nf));
                        await walk(n, nf, { depth: d }); flush(); continue;
                    }
                    if (/^H[1-6]$/.test(tag)) {
                        flush(); nf.b = nf.b === false ? false : true; nf.sz = nf.sz || { H1: 40, H2: 34, H3: 30, H4: 28, H5: 26, H6: 24 }[tag];
                        start('<w:keepNext/><w:spacing w:before="160" w:after="80"/>'); await walk(n, nf, {}); flush(); continue;
                    }
                    if (BLOCK.test(tag)) { flush(); await walk(n, nf, ctx); flush(); continue; }
                    await walk(n, nf, ctx);
                }
            }
        }

        start('<w:spacing w:after="160"/>'); cur.runs.push(run(title, { b: true, sz: 40 })); flush();
        await walk(editor, {}, {});
        flush();
        if (!paras.length) paras.push('<w:p/>');

        var NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
        var docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + NS + '><w:body>' + paras.join('') +
            '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';
        var stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr>' +
            '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Myanmar Text"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>';
        var exts = {}; media.forEach(function (m) { exts[m.ext] = 1; });
        var types = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
            Object.keys(exts).map(function (e) { return '<Default Extension="' + e + '" ContentType="image/' + e + '"/>'; }).join('') +
            '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
            '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
        var rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
        var docRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
            media.map(function (m) { return '<Relationship Id="' + m.rid + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/' + m.name + '"/>'; }).join('') + '</Relationships>';

        var files = [
            { name: '[Content_Types].xml', data: enc.encode(types) },
            { name: '_rels/.rels', data: enc.encode(rootRels) },
            { name: 'word/document.xml', data: enc.encode(docXml) },
            { name: 'word/styles.xml', data: enc.encode(stylesXml) },
            { name: 'word/_rels/document.xml.rels', data: enc.encode(docRels) }
        ].concat(media.map(function (m) { return { name: 'word/media/' + m.name, data: m.data }; }));
        return zip(files);
    };
})();
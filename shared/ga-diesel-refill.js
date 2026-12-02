/* ga-diesel-refill.js v1.0（2026-12-02，Paul：發電機柴油「什麼時候來、來多少」要有分頁、卡片、照片、列表歷史，下次直接匯入）
   ・匯入：「發電機加油匯總表」Excel（每年一塊：月份／升數／單價／金額／加油日／間隔／每日平均），多個年份、多張表都讀，
     同一天同升數只算一次；Excel 裡貼的照片（例如 pic 工作表）放到檔案裡「最新那一次進油」。
   ・畫面：年卡（每年進油幾次、幾公升、多少錢、平均單價、平均間隔）→ 點年 → 每次進油一張卡（日期、升數、單價、金額、距上次幾天、
     每天平均用油、照片）→ 點卡片看大照片、可加照片（一次一張）。「📋 列表」看整年明細。
   ・資料存雲端 PROFILES_DB（key＝fuel:genRefill），照片走 recvItemAttachment；不會刪任何照片。
   ・跟原本「發電機每日用油」分開，不會加進司機／叉車／發電機用油的總升數。 */
(function (g) {
  'use strict';
  var GA = g.GA; if (!GA || g.GADieselRefill) return;
  var KEY = 'fuel:genRefill', LKEY = 'ga_diesel_refill_v1';
  var lang = function () { return (GA.lang || localStorage.getItem('vrt_dsl_lang') || 'zh'); };
  var L = function (zh, en, km) { var l = lang(); return l === 'en' ? en : l === 'km' ? (km || en) : zh; };
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var num = function (v) { var n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(/[^\d.\-]/g, '')); return isFinite(n) ? n : null; };
  var fmt = function (n, d) { return n == null ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var money = function (n) { return n == null ? '—' : '$' + fmt(n, 2); };
  var S = { records: [], updatedAt: '' }, YEAR = '', SHOW_LIST = false;

  function loadLocal() { try { var o = JSON.parse(localStorage.getItem(LKEY) || 'null'); if (o && o.records) S = o; } catch (e) {} }
  function saveLocal() { try { localStorage.setItem(LKEY, JSON.stringify(S)); } catch (e) {} }
  function fromCloud() {
    try { var P = GA.SharedPhoto && GA.SharedPhoto.raw && GA.SharedPhoto.raw(); var c = P && P[KEY]; if (c && c.records && Date.parse(c.updatedAt || 0) >= Date.parse(S.updatedAt || 0)) { S = merge(c, S); saveLocal(); } } catch (e) {}
  }
  /* 合併：同一筆（id）較新的贏；照片兩邊合起來不丟 */
  function merge(a, b) {
    var m = {}; (a.records || []).concat(b.records || []).forEach(function (r) {
      var o = m[r.id]; if (!o) { m[r.id] = JSON.parse(JSON.stringify(r)); return; }
      var newer = Date.parse(r.updatedAt || 0) > Date.parse(o.updatedAt || 0) ? r : o, ph = {};
      (o.photos || []).concat(r.photos || []).forEach(function (p) { ph[p.hash || p.url] = p; });
      m[r.id] = Object.assign({}, newer, { photos: Object.keys(ph).map(function (k) { return ph[k]; }) });
    });
    return { records: Object.keys(m).map(function (k) { return m[k]; }), updatedAt: [a.updatedAt, b.updatedAt].sort().pop() || '' };
  }
  async function push() {
    S.updatedAt = new Date().toISOString(); saveLocal();
    try { if (GA.SharedPhoto && GA.SharedPhoto.put) { var o = {}; o[KEY] = S; return await GA.SharedPhoto.put(o); } } catch (e) {}
    return false;
  }
  function sorted() { return S.records.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }); }
  /* 間隔天數、每日平均用油：依日期重算（不靠 Excel 公式） */
  function enrich() {
    var a = sorted(); a.forEach(function (r, i) { var p = a[i - 1]; r.gap = p ? Math.round((Date.parse(r.date) - Date.parse(p.date)) / 864e5) : null; r.perDay = p && r.gap ? (p.liters / r.gap) : null; });
    return a;
  }

  /* ── Excel 解析 ── */
  function ymd(v) {
    if (v instanceof Date && !isNaN(v)) { var d = new Date(v.getTime() + 12 * 36e5); return d.toISOString().slice(0, 10); }
    if (typeof v === 'number' && v > 20000 && v < 80000) return new Date(Math.round((v - 25569) * 864e5) + 12 * 36e5).toISOString().slice(0, 10);
    var m = String(v || '').match(/(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/); if (m) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
    return '';
  }
  function isRefillBook(wb) { return (wb.SheetNames || []).some(function (n) { var ws = wb.Sheets[n]; if (!ws || !ws['!ref']) return false; var A = g.XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' }).slice(0, 12); return A.some(function (r) { return r.some(function (c) { return /發電機加油匯總表|generator\s*refill/i.test(String(c)); }); }); }); }
  function parseBook(wb, src) {
    var out = {}, X = g.XLSX;
    (wb.SheetNames || []).forEach(function (n) {
      var ws = wb.Sheets[n]; if (!ws || !ws['!ref']) return;
      var A = X.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' });
      for (var r0 = 0; r0 < Math.min(A.length, 12); r0++) (A[r0] || []).forEach(function (cell, c) {
        if (!/(\d{4})\s*年\s*發電機加油匯總表/.test(String(cell))) return;
        for (var r = r0 + 1; r < A.length; r++) {
          var row = A[r] || []; if (/合計|total/i.test(String(row[c] || ''))) break;
          var liters = num(row[c + 1]), price = num(row[c + 2]), amt = num(row[c + 3]), date = ymd(row[c + 4]);
          if (!date || !liters || liters <= 0) continue;
          if (amt == null && price != null) amt = liters * price;
          var note = row[c + 7]; note = (typeof note === 'string' && !/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(note.trim())) ? note.trim() : '';
          var id = 'R' + date + '_' + Math.round(liters);
          var o = out[id] || { id: id, date: date, liters: liters, photos: [], src: src };
          if (price != null) o.price = Math.round(price * 1e6) / 1e6; if (amt != null) o.amount = Math.round(amt * 100) / 100; if (note) o.note = note;
          out[id] = o;
        }
      });
    });
    return Object.keys(out).map(function (k) { return out[k]; });
  }
  async function compress(blob) {
    var url = URL.createObjectURL(blob); try {
      var img = await new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = url; });
      var k = Math.min(1, 1280 / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', 0.82);
    } finally { URL.revokeObjectURL(url); }
  }
  async function hashOf(blob) { try { var b = await blob.arrayBuffer(), d = await crypto.subtle.digest('SHA-1', b); return Array.from(new Uint8Array(d)).slice(0, 10).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); } catch (e) { return blob.size + '_' + Date.now(); } }
  async function addPhoto(rec, blob, name) {
    var hash = await hashOf(blob); rec.photos = rec.photos || [];
    if (rec.photos.some(function (p) { return p.hash === hash; })) return 'dup';
    var data = await compress(blob);
    var r = await GA.gasPost('recvItemAttachment', { itemId: 'dieselrefill_' + rec.id, effectiveFrom: rec.date.slice(0, 7), fileName: name || (rec.id + '.jpg'), mimeType: 'image/jpeg', data: data.replace(/^data:[^;]+;base64,/, ''), hash: hash });
    var d = (r && r.data) || r || {}; if (!d.url) throw new Error(L('照片上傳失敗', 'Photo upload failed', 'ផ្ទុករូបមិនបាន'));
    rec.photos.push(Object.assign({ hash: hash, createdAt: new Date().toISOString() }, d)); rec.updatedAt = new Date().toISOString(); return 'ok';
  }
  async function importFiles(files) {
    var X = g.XLSX, n0 = S.records.length, nNew = 0, nUpd = 0, nPh = 0, msgs = [];
    for (var i = 0; i < files.length; i++) {
      var f = files[i], wb = X.read(await f.arrayBuffer(), { type: 'array', cellDates: true });
      var recs = parseBook(wb, f.name); if (!recs.length) { msgs.push(f.name + '：' + L('找不到進油資料', 'no refill rows', 'គ្មានទិន្នន័យ')); continue; }
      recs.forEach(function (r) {
        var o = S.records.find(function (x) { return x.id === r.id; });
        if (!o) { r.updatedAt = new Date().toISOString(); S.records.push(r); nNew++; }
        else { var ch = false; ['price', 'amount', 'note'].forEach(function (k) { if (r[k] != null && r[k] !== '' && o[k] !== r[k]) { o[k] = r[k]; ch = true; } }); if (ch) { o.updatedAt = new Date().toISOString(); nUpd++; } }
      });
      /* Excel 裡的照片 → 這個檔案裡最新的那次進油 */
      try {
        if (g.VRTPhotoImport && g.VRTPhotoImport.readXlsx) {
          var pics = await g.VRTPhotoImport.readXlsx(f, function () {});
          if (pics.length) {
            var last = recs.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }).pop(), tgt = S.records.find(function (x) { return x.id === last.id; });
            for (var k = 0; k < pics.length; k++) { try { if (await addPhoto(tgt, pics[k].blob, f.name.replace(/\.\w+$/, '') + '_' + (k + 1) + '.jpg') === 'ok') nPh++; } catch (e) { msgs.push(String(e.message || e)); break; } }
          }
        }
      } catch (e) { msgs.push(L('照片讀取失敗', 'Photo read failed', 'អានរូបមិនបាន') + '：' + (e.message || e)); }
    }
    var ok = await push();
    var m = '⛽ ' + L('發電機進油', 'Generator refills', 'ចាក់ប្រេងម៉ាស៊ីនភ្លើង') + '：' + L('新增', 'new', 'ថ្មី') + ' ' + nNew + ' · ' + L('更新', 'updated', 'កែ') + ' ' + nUpd + ' · ' + L('照片', 'photos', 'រូប') + ' ' + nPh + (ok ? ' · ☁ ' + L('已存雲端', 'saved to cloud', 'រក្សាទុក') : ' · ⚠ ' + L('雲端沒存到，先存本機', 'cloud not saved, kept locally', 'រក្សាទុកក្នុងម៉ាស៊ីន'));
    try { GA.toast(m + (msgs.length ? ' · ' + msgs.join('；') : ''), ok ? 'ok' : 'err'); } catch (e) {}
    YEAR = ''; render(); return { nNew: nNew, nUpd: nUpd, nPh: nPh, total: S.records.length, before: n0, cloud: ok, msgs: msgs };
  }

  /* ── 畫面 ── */
  function css() {
    if (document.getElementById('dr-css')) return; var s = document.createElement('style'); s.id = 'dr-css';
    s.textContent = '#sec-refill .dr-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:8px 0}' +
      '#sec-refill .dr-y{border:1.5px solid #dbe3f0;background:#fff;border-radius:14px;padding:9px 11px;text-align:left;cursor:pointer;font:inherit;color:inherit;position:relative;overflow:hidden}' +
      '#sec-refill .dr-y.on{border-color:#2563eb;box-shadow:0 0 0 2px #bfdbfe}#sec-refill .dr-y b{display:block;font-size:15px}#sec-refill .dr-y strong{display:block;font-size:19px;color:#0f766e}#sec-refill .dr-y small{display:block;color:#64748b;font-size:11.5px;line-height:1.45}' +
      '#sec-refill .dr-y i{position:absolute;left:0;bottom:0;height:4px;background:#14b8a6;border-radius:0 4px 0 0}' +
      '#sec-refill .dr-c{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}' +
      '#sec-refill .dr-r{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:10px;cursor:pointer}#sec-refill .dr-r h4{margin:0 0 4px;font-size:15px}' +
      '#sec-refill .dr-k{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center;margin:6px 0}#sec-refill .dr-k div{background:#f1f5f9;border-radius:10px;padding:5px}#sec-refill .dr-k b{display:block;font-size:16px}#sec-refill .dr-k span{font-size:11px;color:#64748b}' +
      '#sec-refill .dr-ph{display:flex;gap:4px;overflow:hidden}#sec-refill .dr-ph img{width:56px;height:56px;object-fit:cover;border-radius:8px;background:#e2e8f0}' +
      '#sec-refill table{width:100%;border-collapse:collapse;font-size:12.5px}#sec-refill th,#sec-refill td{padding:6px 7px;border-bottom:1px solid #eef2f7;text-align:left;white-space:nowrap}#sec-refill td.n,#sec-refill th.n{text-align:right}' +
      '.dr-m{position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:12px}.dr-m>div{background:#fff;border-radius:16px;max-width:760px;width:100%;max-height:92vh;overflow:auto;padding:14px}' +
      '.dr-m .big{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}.dr-m .big img{width:100%;border-radius:10px;cursor:zoom-in}';
    document.head.appendChild(s);
  }
  function src(p) { return p.previewUrl || p.thumbUrl || p.url || ''; }
  function yearsOf(a) {
    var m = {}; a.forEach(function (r) { var y = r.date.slice(0, 4), o = m[y] || (m[y] = { y: y, n: 0, l: 0, a: 0, gaps: [], ph: 0 }); o.n++; o.l += r.liters; o.a += r.amount || 0; if (r.gap) o.gaps.push(r.gap); o.ph += (r.photos || []).length; });
    return Object.keys(m).sort().reverse().map(function (k) { var o = m[k]; o.gap = o.gaps.length ? o.gaps.reduce(function (s, x) { return s + x; }, 0) / o.gaps.length : null; o.up = o.l ? o.a / o.l : null; return o; });
  }
  function render() {
    var sec = document.getElementById('sec-refill'); if (!sec) return; css();
    var a = enrich(), Y = yearsOf(a), last = a[a.length - 1];
    if (!YEAR || !Y.some(function (o) { return o.y === YEAR; })) YEAR = Y.length ? Y[0].y : '';
    var mx = Math.max.apply(null, [1].concat(Y.map(function (o) { return o.l; })));
    var h = '<div class="card"><div class="ct">⛽ ' + L('發電機柴油進油紀錄', 'Generator diesel deliveries', 'កំណត់ត្រាចាក់ប្រេងម៉ាស៊ីនភ្លើង') + '</div>' +
      '<p style="font-size:12.5px;color:#64748b;margin:2px 0 8px">' + L('哪一天來了多少柴油、單價、金額、距上次幾天；照片放在每一次進油。匯入「發電機加油匯總表」Excel 就會自動合併（同一天同升數不重複）。這裡是「進油」，跟每天用油分開算。', 'When diesel arrived, how much, price, amount and days since the previous delivery; photos per delivery. Import the refill summary Excel to merge (no duplicates). Deliveries are counted separately from daily usage.', 'ថ្ងៃណាប្រេងមកដល់ ប៉ុន្មាន តម្លៃ') + '</p>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px"><label class="btn btn-b" style="cursor:pointer">📥 ' + L('匯入進油 Excel', 'Import refill Excel', 'នាំចូល Excel') + '<input type="file" accept=".xlsx,.xls" multiple hidden id="drFile"></label>' +
      '<button class="btn" id="drAdd">＋ ' + L('新增一次進油', 'Add a delivery', 'បន្ថែម') + '</button>' +
      (last ? '<span style="align-self:center;font-size:12.5px">🕘 ' + L('最近一次', 'Latest', 'ចុងក្រោយ') + '：<b>' + E(last.date) + '</b> · ' + fmt(last.liters) + ' L' + (last.gap ? ' · ' + L('距上次', 'after', 'ក្រោយ') + ' ' + last.gap + ' ' + L('天', 'days', 'ថ្ងៃ') : '') + '</span>' : '') + '</div>';
    if (!a.length) { h += '<div class="empty">' + L('還沒有進油紀錄，請匯入「發電機加油匯總表」Excel。', 'No deliveries yet — import the refill summary Excel.', 'មិនទាន់មានទិន្នន័យ') + '</div></div>'; sec.innerHTML = h; bind(sec); return; }
    h += '<div class="dr-g">' + Y.map(function (o) { return '<button type="button" class="dr-y' + (o.y === YEAR ? ' on' : '') + '" data-y="' + o.y + '"><b>' + o.y + ' ' + L('年', '', '') + '</b><strong>' + fmt(o.l) + ' L</strong><small>' + o.n + ' ' + L('次', 'deliveries', 'ដង') + ' · ' + money(o.a) + '<br>' + L('均價', 'avg', 'មធ្យម') + ' ' + (o.up ? '$' + o.up.toFixed(3) : '—') + ' · ' + L('間隔', 'every', 'រៀងរាល់') + ' ' + (o.gap ? Math.round(o.gap) + ' ' + L('天', 'd', 'ថ្ងៃ') : '—') + (o.ph ? ' · 📷' + o.ph : '') + '</small><i style="width:' + Math.max(4, o.l / mx * 100) + '%"></i></button>'; }).join('') + '</div></div>';
    var R = a.filter(function (r) { return r.date.slice(0, 4) === YEAR; }).reverse(), yo = Y.find(function (o) { return o.y === YEAR; }) || {};
    h += '<div class="card"><div class="ct">🗓 ' + YEAR + ' · ' + R.length + ' ' + L('次進油', 'deliveries', 'ដង') + ' · ' + fmt(yo.l) + ' L · ' + money(yo.a) + '</div><div class="dr-c">' + R.map(function (r) {
      var ph = (r.photos || []).slice(0, 4).map(function (p) { return '<img loading="lazy" src="' + E(src(p)) + '" alt="">'; }).join('');
      return '<div class="dr-r" data-id="' + E(r.id) + '"><h4>⛽ ' + E(r.date) + ' <small style="color:#64748b;font-weight:400">' + (r.gap ? L('距上次 ', '', '') + r.gap + L(' 天', ' days after last', ' ថ្ងៃ') : L('第一筆', 'first', 'ដំបូង')) + '</small></h4>' +
        '<div class="dr-k"><div><b>' + fmt(r.liters) + '</b><span>' + L('公升', 'litres', 'លីត្រ') + '</span></div><div><b>' + (r.price != null ? '$' + r.price.toFixed(3) : '—') + '</b><span>' + L('單價／升', 'per litre', 'ក្នុងមួយលីត្រ') + '</span></div><div><b>' + money(r.amount) + '</b><span>' + L('金額', 'amount', 'ចំនួនទឹកប្រាក់') + '</span></div></div>' +
        '<div style="font-size:11.5px;color:#64748b">' + (r.perDay ? L('上一批每天平均用 ', 'Previous load used ', '') + fmt(r.perDay, 1) + L(' 公升', ' L/day', ' L') : '') + (r.note ? ' · ' + E(r.note) : '') + '</div>' +
        '<div class="dr-ph" style="margin-top:6px">' + (ph || '<small style="color:#94a3b8">📷 ' + L('還沒有照片', 'no photos yet', 'គ្មានរូប') + '</small>') + '</div></div>';
    }).join('') + '</div>' +
      '<p><button class="btn" id="drList">' + (SHOW_LIST ? '▲ ' + L('收起列表', 'Hide list', 'បិទ') : '📋 ' + L('列表（全部歷史）', 'List (all history)', 'បញ្ជី')) + '</button></p>' +
      (SHOW_LIST ? '<div class="tw"><table><thead><tr><th>' + L('日期', 'Date', 'ថ្ងៃ') + '</th><th class="n">' + L('公升', 'Litres', 'លីត្រ') + '</th><th class="n">' + L('單價', 'U/P', 'តម្លៃ') + '</th><th class="n">' + L('金額', 'Amount', 'ទឹកប្រាក់') + '</th><th class="n">' + L('間隔天數', 'Days', 'ថ្ងៃ') + '</th><th class="n">' + L('每天平均', 'L/day', 'L/ថ្ងៃ') + '</th><th>' + L('照片', 'Photos', 'រូប') + '</th><th>' + L('備註', 'Note', 'កំណត់') + '</th></tr></thead><tbody>' +
        a.slice().reverse().map(function (r) { return '<tr data-id="' + E(r.id) + '" style="cursor:pointer"><td>' + E(r.date) + '</td><td class="n">' + fmt(r.liters) + '</td><td class="n">' + (r.price != null ? r.price.toFixed(3) : '—') + '</td><td class="n">' + money(r.amount) + '</td><td class="n">' + (r.gap || '—') + '</td><td class="n">' + (r.perDay ? fmt(r.perDay, 1) : '—') + '</td><td>' + ((r.photos || []).length ? '📷' + r.photos.length : '') + '</td><td>' + E(r.note || '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') + '</div>';
    sec.innerHTML = h; bind(sec);
  }
  function bind(sec) {
    var f = sec.querySelector('#drFile'); if (f) f.onchange = function () { var fs = [].slice.call(f.files); f.value = ''; if (fs.length) importFiles(fs); };
    var ad = sec.querySelector('#drAdd'); if (ad) ad.onclick = function () { form(null); };
    var li = sec.querySelector('#drList'); if (li) li.onclick = function () { SHOW_LIST = !SHOW_LIST; render(); };
    sec.querySelectorAll('[data-y]').forEach(function (b) { b.onclick = function () { YEAR = b.dataset.y; render(); }; });
    sec.querySelectorAll('[data-id]').forEach(function (b) { b.onclick = function () { open(b.dataset.id); }; });
  }
  function modal(html) { var m = document.createElement('div'); m.className = 'dr-m'; m.innerHTML = '<div>' + html + '</div>'; m.onclick = function (e) { if (e.target === m) m.remove(); }; document.body.appendChild(m); return m; }
  function open(id) {
    var a = enrich(), r = a.find(function (x) { return x.id === id; }); if (!r) return;
    var m = modal('<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">⛽ ' + E(r.date) + ' · ' + fmt(r.liters) + ' L</h3><button class="btn" data-x>✕</button></div>' +
      '<p style="font-size:13px">' + L('單價', 'Unit price', 'តម្លៃ') + ' ' + (r.price != null ? '$' + r.price.toFixed(4) : '—') + ' · ' + L('金額', 'Amount', 'ទឹកប្រាក់') + ' ' + money(r.amount) + ' · ' + (r.gap ? L('距上次 ', 'after ', '') + r.gap + L(' 天', ' days', ' ថ្ងៃ') : '') + (r.perDay ? ' · ' + L('上一批每天平均 ', 'previous load ', '') + fmt(r.perDay, 1) + ' L' : '') + (r.note ? '<br>' + L('備註', 'Note', 'កំណត់') + '：' + E(r.note) : '') + (r.src ? '<br><small style="color:#94a3b8">' + L('來源', 'Source', 'ប្រភព') + '：' + E(r.src) + '</small>' : '') + '</p>' +
      '<div class="big">' + ((r.photos || []).map(function (p) { return '<a href="' + E(p.url || src(p)) + '" target="_blank" rel="noopener"><img src="' + E(src(p)) + '" alt=""></a>'; }).join('') || '<small style="color:#94a3b8">📷 ' + L('還沒有照片', 'No photos yet', 'គ្មានរូប') + '</small>') + '</div>' +
      '<p style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap"><label class="btn btn-b" style="cursor:pointer">📷 ' + L('加一張照片', 'Add a photo', 'បន្ថែមរូប') + '<input type="file" accept="image/*" hidden data-ph></label><button class="btn" data-ed>✏️ ' + L('修改', 'Edit', 'កែ') + '</button></p>');
    m.querySelector('[data-x]').onclick = function () { m.remove(); };
    m.querySelector('[data-ed]').onclick = function () { m.remove(); form(r); };
    var inp = m.querySelector('[data-ph]'); inp.onchange = async function () {
      var file = inp.files[0]; if (!file) return; var rec = S.records.find(function (x) { return x.id === id; });
      try { GA.toast('⏳ ' + L('上傳中…', 'Uploading…', 'កំពុងផ្ទុក…')); var st = await addPhoto(rec, file, file.name); if (st === 'dup') GA.toast(L('這張照片已經有了', 'Already there', 'មានរួចហើយ')); else { await push(); GA.toast('✅ ' + L('照片已加入', 'Photo added', 'បានបន្ថែម'), 'ok'); } } catch (e) { GA.toast(String(e.message || e), 'err'); }
      m.remove(); render(); open(id);
    };
  }
  function form(r) {
    var m = modal('<h3 style="margin-top:0">⛽ ' + (r ? L('修改進油', 'Edit delivery', 'កែ') : L('新增一次進油', 'Add a delivery', 'បន្ថែម')) + '</h3>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label>' + L('日期', 'Date', 'ថ្ងៃ') + '<input type="date" data-f="date" value="' + E(r ? r.date : new Date().toISOString().slice(0, 10)) + '"' + (r ? ' disabled' : '') + '></label>' +
      '<label>' + L('公升', 'Litres', 'លីត្រ') + '<input type="number" data-f="liters" value="' + E(r ? r.liters : '') + '"' + (r ? ' disabled' : '') + '></label>' +
      '<label>' + L('單價／升（美元）', 'Unit price (USD)', 'តម្លៃ') + '<input type="number" step="0.0001" data-f="price" value="' + E(r && r.price != null ? r.price : '') + '"></label>' +
      '<label>' + L('金額（空白＝自動算）', 'Amount (blank = auto)', 'ទឹកប្រាក់') + '<input type="number" step="0.01" data-f="amount" value="' + E(r && r.amount != null ? r.amount : '') + '"></label>' +
      '<label style="grid-column:1/-1">' + L('備註（供應商等）', 'Note (supplier…)', 'កំណត់') + '<input data-f="note" value="' + E(r && r.note || '') + '"></label></div>' +
      '<p style="display:flex;gap:6px;justify-content:flex-end"><button class="btn" data-x>' + L('取消', 'Cancel', 'បោះបង់') + '</button><button class="btn btn-b" data-ok>' + L('儲存', 'Save', 'រក្សាទុក') + '</button></p>');
    var v = function (k) { return m.querySelector('[data-f="' + k + '"]').value; };
    m.querySelector('[data-x]').onclick = function () { m.remove(); };
    m.querySelector('[data-ok]').onclick = async function () {
      var date = v('date'), liters = num(v('liters')), price = num(v('price')), amt = num(v('amount')), note = v('note').trim();
      if (!r && (!date || !liters)) { GA.toast(L('日期和公升要填', 'Date and litres are required', 'ត្រូវបំពេញ'), 'err'); return; }
      var rec = r ? S.records.find(function (x) { return x.id === r.id; }) : null;
      if (!rec) { var id = 'R' + date + '_' + Math.round(liters); if (S.records.some(function (x) { return x.id === id; })) { GA.toast(L('這天這個升數已經有了', 'Already recorded', 'មានរួចហើយ'), 'err'); return; } rec = { id: id, date: date, liters: liters, photos: [], src: L('手動新增', 'manual', 'បញ្ចូលដោយដៃ') }; S.records.push(rec); }
      rec.price = price; rec.amount = amt != null ? amt : (price != null ? Math.round(price * rec.liters * 100) / 100 : null); rec.note = note; rec.updatedAt = new Date().toISOString();
      m.remove(); var ok = await push(); GA.toast(ok ? '✅ ' + L('已存雲端', 'Saved to cloud', 'រក្សាទុក') : '⚠ ' + L('雲端沒存到，先存本機', 'Saved locally only', 'រក្សាទុកក្នុងម៉ាស៊ីន'), ok ? 'ok' : 'err'); render();
    };
  }

  /* ── 掛上分頁、接上主匯入 ── */
  function mount() {
    var bar = document.getElementById('tabBar'); if (!bar || document.querySelector('.tab[data-tab="refill"]')) return;
    var t = document.createElement('div'); t.className = 'tab'; t.dataset.tab = 'refill'; t.textContent = '⛽ ' + L('發電機進油', 'Generator refills', 'ចាក់ប្រេងម៉ាស៊ីនភ្លើង');
    t.onclick = function () { g.goTab('refill', t); render(); };
    var after = bar.querySelector('.tab[data-tab="records"]'); if (after && after.nextSibling) bar.insertBefore(t, after.nextSibling); else bar.appendChild(t);
    var sec = document.createElement('div'); sec.className = 'sec'; sec.id = 'sec-refill';
    var ref = document.getElementById('sec-records'); (ref && ref.parentNode || document.body).insertBefore(sec, ref ? ref.nextSibling : null);
    var pf = g.processFiles; if (typeof pf === 'function' && !pf.__dr) {
      var w = async function (files) {
        var rest = [], mine = [];
        for (var i = 0; i < files.length; i++) { var f = files[i]; try { var wb = g.XLSX.read(await f.arrayBuffer(), { type: 'array', sheetRows: 12 }); (isRefillBook(wb) ? mine : rest).push(f); } catch (e) { rest.push(f); } }
        if (mine.length) { await importFiles(mine); g.goTab('refill', document.querySelector('.tab[data-tab="refill"]')); render(); }
        if (rest.length) return pf.call(this, rest);
      };
      w.__dr = 1; g.processFiles = w;
    }
    if (location.hash === '#refill' || /[?&]tab=refill/.test(location.search)) { g.goTab('refill', t); render(); }
  }
  loadLocal();
  g.GADieselRefill = { version: '1.0', importFiles: importFiles, parseBook: parseBook, render: render, state: function () { return S; } };
  function boot() { mount(); fromCloud(); try { GA.SharedPhoto && GA.SharedPhoto.onLoad(function () { fromCloud(); if (document.querySelector('#sec-refill.on')) render(); }); if (GA.SharedPhoto && GA.SharedPhoto.load) GA.SharedPhoto.load(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 300); }); else setTimeout(boot, 300);
})(window);

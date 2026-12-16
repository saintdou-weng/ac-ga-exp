/* GA Fuel · 柴油紀錄照片／PDF 匯入 v1（12/16 B4，Claude）
   司機、叉車、發電機的手寫柴油登記表：拍照或丟 PDF → 共用辨識引擎讀成一列一筆 → 人核對、改錯 →
   產生和 Excel 解析器一樣格式的紀錄，交回燃油頁原本的「預覽 → 確認匯入」（原本的去重照用）。
   不讀簽名、檢查人；類別、日期、公升數讀不清楚就留給人填，不猜。 */
(function (g) {
  'use strict';
  var SCAN_SRC = 'shared/vrt-log-scan.js?v=20261216.pf';
  function lg() { var l = g.lang || (g.GA && g.GA.lang) || 'zh'; return String(l).slice(0, 2); }
  function L(zh, en, km) { var l = lg(); return l === 'en' ? en : l === 'km' ? (km || en) : zh; }
  function str(v) { return String(v == null ? '' : v).trim().normalize('NFKC'); }
  function today() { return new Intl.DateTimeFormat('en-CA', { timeZone:'Asia/Phnom_Penh', year:'numeric', month:'2-digit', day:'2-digit' }).format(new Date()); }
  function num(v, max) { var q = str(v).replace(/,/g, '').replace(/\s*(l|lt|ltr|litre|liter|km|h|hr|hrs)\.?$/i, ''); if (q === '') return ''; var n = Number(q); return isFinite(n) && n >= 0 && n <= max ? n : NaN; }
  var CATS = [['driver', '🚗 司機車輛', '🚗 Driver / vehicle', '🚗 អ្នកបើកបរ'], ['forklift', '🏗️ 叉車', '🏗️ Forklift', '🏗️ ឡានស្ទូច'], ['generator', '⚡ 發電機', '⚡ Generator', '⚡ ម៉ាស៊ីនភ្លើង']];
  function cat(v) {
    var s = str(v).toLowerCase(); if (!s) return '';
    if (/^(driver|forklift|generator)$/.test(s)) return s;
    if (/fork|叉車|叉车|ស្ទូច/.test(s)) return 'forklift';
    if (/gen|發電|发电|ម៉ាស៊ីនភ្លើង/.test(s)) return 'generator';
    if (/driv|car|vehicle|truck|van|司機|司机|車|ឡាន|អ្នកបើក/.test(s)) return 'driver';
    return '';
  }
  function fields(S) {
    return [
      { key:'date', label:L('日期', 'Date', 'កាលបរិច្ឆេទ'), alias:S.common.date, type:'date' },
      { key:'cat', label:L('類別', 'Type', 'ប្រភេទ'), alias:['Type', 'Category', '類別', 'Vehicle type'], options:CATS.map(function (c) { return [c[0], L(c[1], c[2], c[3])]; }) },
      { key:'name', label:L('司機', 'Driver', 'អ្នកបើកបរ'), alias:['Driver', 'Name', '司機', '姓名', 'ឈ្មោះ'], type:'text' },
      { key:'plate', label:L('車牌', 'Plate', 'ផ្លាកលេខ'), alias:['Plate', 'Plate No', '車牌', 'ផ្លាកលេខ'], type:'text' },
      { key:'unit', label:L('叉車／機台編號', 'Forklift / machine no.', 'លេខម៉ាស៊ីន'), alias:['Forklift', 'Machine', 'Unit', '編號', '機台'], type:'text' },
      { key:'dept', label:L('部門', 'Dept', 'ផ្នែក'), alias:['Dept', 'Department', '部門'], type:'text' },
      { key:'km', label:L('公里數', 'KM', 'គីឡូម៉ែត្រ'), alias:['KM', 'Mileage', 'Odometer', '公里', '里程'], type:'number' },
      { key:'hours', label:L('運轉時數', 'Run hours', 'ម៉ោងដំណើរការ'), alias:['Hours', 'Run hours', '時數', '小時'], type:'text' },
      { key:'liters', label:L('公升', 'Liters', 'លីត្រ'), alias:['Liters', 'Litres', 'Diesel', 'Fuel', '公升', '升', 'លីត្រ'], type:'number' },
      { key:'note', label:L('備註', 'Note', 'ចំណាំ'), alias:S.common.note || ['Note', 'Remarks', '備註'], type:'text' }
    ];
  }
  function clean(r, S) {
    return { date:S && S.date ? S.date(r.date) : str(r.date), cat:cat(r.cat), name:str(r.name), plate:str(r.plate), unit:str(r.unit), dept:str(r.dept),
      km:num(r.km, 2000000), hours:str(r.hours), liters:num(r.liters, 5000), note:str(r.note) };
  }
  function problem(r) {
    if (!r.date || !/^\d{4}-\d{2}-\d{2}$/.test(r.date) || r.date > today()) return 'date';
    if (!r.cat) return 'cat';
    if (r.liters === '' || !isFinite(r.liters) || r.liters <= 0) return 'liters';
    if (r.km !== '' && !isFinite(r.km)) return 'km';
    if (r.cat === 'driver' && !r.name && !r.plate) return 'who';
    return '';
  }
  /* 轉成燃油頁 Excel 解析器同一種紀錄（id 由燃油頁或這裡給）。 */
  function toRecord(r, fileName) {
    var rem = (r.note ? r.note + ' · ' : '') + 'Photo:' + (fileName || '');
    var id = g.crypto && g.crypto.randomUUID ? g.crypto.randomUUID() : 'fp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    if (r.cat === 'driver') return { id:id, cat:'driver', date:r.date, driver:r.name, plate:r.plate, km:r.km === '' ? 0 : r.km, liters:r.liters, from:'', to:'', remarks:rem };
    if (r.cat === 'forklift') return { id:id, cat:'forklift', date:r.date, dept:r.dept, forklift:r.unit, liters:r.liters, startKM:0, arriveKM:0, totalKM:r.km === '' ? 0 : r.km, remarks:rem + (r.hours ? ' · ' + r.hours + 'h' : '') };
    return { id:id, cat:'generator', date:r.date, kw:0, liters:r.liters, machine:r.unit || '?', hours:r.hours, remarks:rem };
  }
  function mergeClean(raw, c) { var o = Object.assign({}, raw); Object.keys(c).forEach(function (k) { var v = c[k]; if (v !== '' && v != null && !(typeof v === 'number' && !isFinite(v))) o[k] = v; }); return o; }
  function script(src, test) {
    if (test()) return Promise.resolve();
    return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = function () { test() ? res() : rej(new Error(src)); }; s.onerror = function () { s.remove(); rej(new Error(L('辨識元件載入失敗，請檢查網路後重試', 'Could not load the form reader. Check the internet and try again', 'មិនអាចផ្ទុកកម្មវិធីអានបានទេ'))); }; document.head.appendChild(s); });
  }
  function isPhoto(f) { return /^image\//.test(f && f.type || '') || (f && f.type) === 'application/pdf' || /\.(jpe?g|png|heic|heif|webp|pdf)$/i.test(String(f && f.name || '')); }
  /* 回傳紀錄陣列（使用者取消或沒有可用列 → []）。 */
  async function read(file) {
    await script(SCAN_SRC, function () { return !!g.VRTLogScan; });
    var S = g.VRTLogScan, got = [];
    var options = {
      L:L, file:file, title:'⛽ ' + L('柴油紀錄', 'Diesel log', 'កំណត់ត្រាម៉ាស៊ូត') + ' — ' + L('照片辨識', 'photo read', 'អានរូបថត'),
      fields:fields(S), identities:['cat', 'name', 'plate', 'unit'], dateOptional:false, partialSave:true,
      smartModule:'generic', carry:['date', 'cat'],
      smartHint:'Diesel / fuel log of company vehicles, forklifts or generators. One row per refuel. Type is driver (car, van, truck), forklift or generator. Liters is the diesel filled. KM is the odometer or distance for vehicles; hours is the run time for generators. Copy names, plates and Khmer text exactly. Leave a field empty if it is not on the form or not clear. Do not read signatures or names of checkers.',
      hasData:function (r) { return str(r.liters) !== ''; },
      blank:function () { return {}; }, prepare:function (r) { return [mergeClean(r, clean(r, S))]; },
      normalize:function (r) { return clean(r, S); }, valid:function (r) { return !problem(clean(r, S)); },
      invalid:L('請核對日期（不能是未來）、類別、公升數；車輛要有司機或車牌。', 'Check date (not in the future), type and liters; a vehicle needs a driver or plate.', 'ពិនិត្យកាលបរិច្ឆេទ ប្រភេទ និងលីត្រ'),
      commit:async function (batch) { batch.forEach(function (b) { got.push(b.row); }); }
    };
    var before = document.querySelectorAll('dialog').length;
    await S.open(options, false);
    var dlg = document.querySelectorAll('dialog')[before];
    if (dlg && dlg.isConnected) await new Promise(function (r) { dlg.addEventListener('close', r, { once:true }); });
    return got.map(function (r) { return clean(r, S); }).filter(function (r) { return !problem(r); }).map(function (r) { return toRecord(r, file.name); });
  }
  g.GAFuelPhoto = { version:'1.0', isPhoto:isPhoto, read:read, _t:{ clean:clean, problem:problem, toRecord:toRecord, cat:cat } };
})(window);

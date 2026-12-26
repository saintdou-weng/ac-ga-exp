/* ════════════════════════════════════════════════════════════════════
   AC-GA-EXP Platform · shared/ga-import.js   v2.0
   智慧匯入 Smart Import
   ─────────────────────────────────────────────────────────────────
   目標：使用者不必先把 Excel 拆成 PO / 收貨 / 維修 / 燃油 / 費用。
        一次丟多個檔、一個活頁簿多張工作表，系統自行分派。

   判定順序：工作表名 → 表頭關鍵字 → 檔名 → 資料特徵
   判不出來 → 進入「欄位配對」畫面請使用者確認，絕不靜默丟棄。

   Excel 日期一律 { cellDates:false, raw:true } + GA.excelDate()，
   不受瀏覽器時區影響。
   ════════════════════════════════════════════════════════════════ */
(function (global) {
'use strict';
var GA = global.GA; if (!GA) { console.error('ga-import.js 需要先載入 ga-core.js'); return; }

var SI = GA.smartImport = {};
/* v3.9.26: one text per language (zh / en / km) */
function L3(zh, en, km) { return GA.lang === 'en' ? en : GA.lang === 'km' ? km : zh; }

/* ═══════════ 1. 類型定義 ═══════════ */
/* 每個 type：關鍵字（工作表名／檔名）、必要表頭、canonical 轉換 */
var TYPES = {
  po: {
    module: 'procurement', icon: '📋',
    label: { zh: '月度採購 PO', en: 'Monthly PO', km: 'ការទិញប្រចាំខែ' },
    nameHints: ['po', 'purchase', 'ga po', '採購', '請購', 'order'],
    headHints: [['item', '品項', '品名', 'description'], ['qty', '數量', 'quantity']],
    negHints: ['repair', '維修', 'diesel', 'fuel', '柴油'],
    approval: true
  },
  temppo: {
    module: 'maintenance', icon: '🛒',
    label: { zh: '臨時採購 Temp PO', en: 'Temp PO', km: 'ការទិញបន្ទាន់' },
    nameHints: ['temp', 'temppo', 'temp po', '臨時', '臨採', 'urgent purchase'],
    headHints: [['item', '品項', '品名'], ['qty', '數量']],
    approval: true
  },
  repair: {
    module: 'maintenance', icon: '🔧',
    label: { zh: '維修申請 Repair', en: 'Repair Request', km: 'ស្នើសុំជួសជុល' },
    nameHints: ['repair', '維修', '報修', 'maintenance', 'fix'],
    headHints: [['issue', '故障', '問題', 'problem', 'fault'], ['location', '地點', '位置', 'room']],
    approval: true
  },
  receiving: {
    module: 'receiving', icon: '📦',
    label: { zh: '收貨／領用', en: 'Receiving / Issue', km: 'ទទួល / ចេញ' },
    nameHints: ['receive', 'receiving', 'issue', '收貨', '領用', '入庫', '出庫', 'stock', 'balance'],
    headHints: [['item', '品項', '品名'], ['receive', 'issue', '收', '領', 'in', 'out', 'balance', '結存']],
    approval: false
  },
  inventory: {
    module: 'procurement', icon: '🗃️',
    label: { zh: '品項／庫存', en: 'Item / Inventory', km: 'ទំនិញ / ស្តុក' },
    nameHints: ['inventory', 'item list', '品項', '庫存', 'master', 'stock list', '盤點', '實盤', 'stocktake', 'stock take', 'stock count', 'stockcount'],
    headHints: [['item', '品項', '品名'], ['unit', '單位', 'safety', '安全庫存', 'category', '分類', '實盤', '盤點', 'stocktake', 'count']],
    approval: false
  },
  fuel_driver: {
    module: 'fuel', icon: '🚗',
    label: { zh: '司機柴油', en: 'Driver Diesel', km: 'សាំងអ្នកបើកបរ' },
    nameHints: ['driver', '司機', 'car', 'vehicle', '車輛'],
    headHints: [['km', 'kilometer', '公里'], ['liter', 'litre', 'diesel', '升', '公升']],
    approval: false, wide: true
  },
  fuel_forklift: {
    module: 'fuel', icon: '🏗️',
    label: { zh: '叉車柴油', en: 'Forklift Diesel', km: 'សាំងឡានស្ទូច' },
    nameHints: ['forklift', '叉車', 'fork lift'],
    headHints: [['hour', '時數', '小時'], ['liter', 'diesel', '升']],
    approval: false, wide: true
  },
  fuel_generator: {
    module: 'fuel', icon: '⚡',
    label: { zh: '發電機柴油', en: 'Generator Diesel', km: 'សាំងម៉ាស៊ីនភ្លើង' },
    nameHints: ['generator', '發電機', 'genset'],
    headHints: [['hour', '時數'], ['liter', 'diesel', '升']],
    approval: false, wide: true
  },
  expense: {
    module: 'expense', icon: '💰',
    label: { zh: '費用 Expense', en: 'Expense', km: 'ចំណាយ' },
    nameHints: ['expense', '費用', 'cost', '支出', 'budget', '預算'],
    negHints: ['repair', '維修', 'forklift', '叉車', 'maintenance', 'purchase', '採購'],
    headHints: [['amount', '金額', 'cost', '費用'], ['category', '類別', '分類', 'date', '日期']],
    approval: false
  }
};
SI.TYPES = TYPES;
SI.typeLabel = function (t) {
  var d = TYPES[t]; if (!d) return t;
  return (d.label[GA.lang] || d.label.zh);
};

/* ═══════════ 2. 自訂解析器登錄 ═══════════
   模組可覆寫特定 type 的解析（例如 fuel 的寬表多工作表格式）：
     GA.smartImport.register('fuel_driver', {
       detect: function(ctx){ return 0.9 },          // 選填，回信心值
       parse:  function(ctx){ return [ ...records ] }
     });                                                            */
var CUSTOM = {};
SI.register = function (type, handler) { CUSTOM[type] = handler; };
/* 12/15 Paul: a special-format reader (e.g. the side-by-side VRT repair blocks) is used only when it
   recognises the sheet. A plain one-row-per-item sheet of the same type uses the normal reader,
   so ordinary repair / expense tables and photo imports are no longer read as empty. */
function useCustom(type, ctx) {
  var c = CUSTOM[type];
  if (!c || !c.parse) return false;
  if (!c.detect) return true;
  try { return c.detect(ctx) > 0; } catch (e) { return false; }
}

/* ═══════════ 3. 表頭偵測 ═══════════ */
function norm(v) {
  return String(v === null || v === undefined ? '' : v).trim().toLowerCase()
    .replace(/[\s_\-\.\/()（）'’`,:：]/g, '');   // 含單引號：Q'ty → qty
}
/* 找出最像表頭的那一列（前 15 列中，非空字串最多且不含大量數字者） */
function findHeaderRow(rows) {
  var best = -1, bestScore = 0;
  for (var i = 0; i < Math.min(15, rows.length); i++) {
    var r = rows[i] || [];
    var txt = 0, num = 0;
    for (var j = 0; j < r.length; j++) {
      var c = r[j];
      if (c === null || c === undefined || c === '') continue;
      if (typeof c === 'number') num++; else txt++;
    }
    var score = txt - num * 0.5;
    if (txt >= 2 && score > bestScore) { bestScore = score; best = i; }
  }
  return best;
}
function headerCells(rows, hi) {
  if (hi < 0) return [];
  var a = (rows[hi] || []).map(norm);
  // 表頭常跨兩列（例：上列 Received、下列 Date）→ 合併下一列補強
  var b = (rows[hi + 1] || []).map(norm);
  return a.map(function (v, i) {
    var w = b[i] || '';
    if (!v) return w;
    if (w && w !== v) return v + w;   // received + date → receiveddate
    return v;
  });
}

/* ═══════════ 4. 類型判定 ═══════════ */
SI.detect = function (ctx) {
  // ctx = {fileName, sheetName, rows, headerRow, headers}
  var scores = {}, reasons = {};
  var sn = norm(ctx.sheetName), fn = norm(ctx.fileName);
  var heads = ctx.headers || [];
  var headStr = heads.join('|');

  Object.keys(TYPES).forEach(function (t) {
    var d = TYPES[t], s = 0, why = [];

    (d.nameHints || []).forEach(function (h) {
      var nh = norm(h);
      if (nh && sn.indexOf(nh) >= 0) { s += 3; why.push(L3('工作表名含「' + h + '」', 'sheet name contains "' + h + '"', 'ឈ្មោះសន្លឹកមាន "' + h + '"')); }
      else if (nh && fn.indexOf(nh) >= 0) { s += 2; why.push(L3('檔名含「' + h + '」', 'file name contains "' + h + '"', 'ឈ្មោះឯកសារមាន "' + h + '"')); }
    });
    (d.negHints || []).forEach(function (h) {
      var nh = norm(h);
      if (nh && (sn.indexOf(nh) >= 0 || fn.indexOf(nh) >= 0)) { s -= 3; }
    });
    (d.headHints || []).forEach(function (grp) {
      var hit = grp.some(function (h) { return headStr.indexOf(norm(h)) >= 0; });
      if (hit) { s += 2; why.push(L3('表頭含「' + grp[0] + '」', 'header contains "' + grp[0] + '"', 'ក្បាលតារាងមាន "' + grp[0] + '"')); }
    });

    // 有獨立「實盤／盤點數」欄 → 盤點表（09.02），優先歸品項／庫存
    if (t === 'inventory' && heads.some(function (h) { return FIELD_ALIASES.count.some(function (a) { return h === norm(a); }); })) {
      s += 3; why.push(L3('表頭含實盤數', 'header has physical count', 'មានចំនួនរាប់'));
    }

    if (CUSTOM[t] && CUSTOM[t].detect) {
      try {
        var cs = CUSTOM[t].detect(ctx);
        if (cs > 0) { s += cs * 12; why.push(L3('專用格式解析器辨識', 'recognised by the special-format reader', 'ស្គាល់ដោយកម្មវិធីអានទម្រង់ពិសេស')); }   // 專用格式優先於一般關鍵字
      } catch (e) {}
    }
    scores[t] = s; reasons[t] = why;
  });

  var best = null, bestS = 0;
  Object.keys(scores).forEach(function (t) { if (scores[t] > bestS) { bestS = scores[t]; best = t; } });

  // 月份工作表（Jan/Feb…）常見於燃油與費用寬表，額外提示
  var isMonthSheet = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(String(ctx.sheetName).trim());

  return {
    type: bestS >= 3 ? best : null,
    module: bestS >= 3 ? TYPES[best].module : null,
    confidence: Math.min(1, bestS / 8),
    score: bestS,
    reason: bestS >= 3 ? (reasons[best] || []).join(L3('、', ', ', ', ')) : L3('無法判定，需人工配對', 'Type not recognised — please choose it', 'មិនស្គាល់ប្រភេទ — សូមជ្រើសរើស'),
    isMonthSheet: isMonthSheet,
    candidates: Object.keys(scores).sort(function (a, b) { return scores[b] - scores[a]; }).slice(0, 4)
  };
};

/* ═══════════ 5. 通用長表解析（一列一筆）═══════════ */
var FIELD_ALIASES = {
  date:      ['date', '日期', 'day', 'transactiondate', '交易日期', 'docdate',
              'received', 'receiveddate', 'receiveddate', 'datereceived', 'mnth', 'month'],
  item:      ['item', 'itemname', '品項', '品名', 'description', 'desc', 'descitem',
              'material', '物料', 'product', 'descriptions'],
  qty:       ['qty', 'quantity', '數量', 'pcs', 'amountqty', 'qty1', 'qtty'],
  spec:      ['spec', 'size', 'sizespec', '規格', 'specification'],
  unit:      ['unit', '單位', 'uom'],
  brand:     ['brand', '品牌'],
  price:     ['price', 'unitprice', '單價', 'cost', 'up', 'u/p', 'unitprice$'],
  amount:    ['amount', '金額', 'total', 'totalamount', '合計', 'subtotal', 'value',
              'ttl', 'totalprice', 'amount$', 'grandtotal'],
  dept:      ['dept', 'department', '部門', '需求部門', 'section'],
  applicant: ['applicant', '申請人', 'requester', 'requestedby', 'by', 'name', 'staff'],
  supplier:  ['supplier', 'suppliers', '供應商', 'vendor', 'shop', 'shop1', 'shop2'],
  remarks:   ['remark', 'remarks', '備註', 'note', 'notes', 'comment', 'purpose', '用途'],
  status:    ['status', '狀態', 'state'],
  poNo:      ['pono', 'po', 'ponumber', 'po號', '採購單號', 'ordernumber', 'docno'],
  repairNo:  ['repairno', '維修號', 'repairnumber', 'jobno', 'workorder'],
  location:  ['location', '地點', '位置', 'room', 'area', 'place', 'site',
              'localstaffhosue', 'localstaffhouse', 'expatstaffhouse', 'factory'],
  issue:     ['issue', '故障', '故障描述', 'problem', 'fault', 'symptom', 'description'],
  action:    ['action', '處理', '處理方式', 'solution', 'remedy'],
  urgency:   ['urgency', '緊急', '緊急程度', 'priority'],
  category:  ['category', '類別', '分類', 'type', 'group'],
  liters:    ['liter', 'litre', 'liters', 'litres', '升', '公升', 'diesel', 'disel', 'fuel'],
  km:        ['km', 'kilometer', 'kilometre', '公里', 'mileage', 'odometer'],
  hours:     ['hour', 'hours', '時數', '小時', 'runhour', 'meter'],
  plate:     ['plate', '車牌', 'platno', 'vehicleno', 'carno', 'number'],
  driver:    ['driver', '司機', 'operator'],
  type:      ['type', '類型', 'kind', 'inout', '收發'],
  count:     ['count', '實盤', '實盤數', '盤點', '盤點數', '盤點數量', 'physicalcount', 'stockcount',
              'stocktake', 'actualqty', 'actualcount', '實際數量', '實點數']
};
function mapHeaders(headers) {
  var map = {};
  headers.forEach(function (h, i) {
    if (!h) return;
    Object.keys(FIELD_ALIASES).forEach(function (f) {
      if (map[f] !== undefined) return;
      if (FIELD_ALIASES[f].some(function (a) { return h === norm(a); })) map[f] = i;
    });
  });
  // 第二輪：部分包含
  headers.forEach(function (h, i) {
    if (!h) return;
    Object.keys(FIELD_ALIASES).forEach(function (f) {
      if (map[f] !== undefined) return;
      // 'count' 只認整欄名，避免 account / discount 被誤判成盤點數
      if (FIELD_ALIASES[f].some(function (a) { var n = norm(a); return n.length > 2 && n !== 'count' && h.indexOf(n) >= 0; })) map[f] = i;
    });
  });
  return map;
}
SI.mapHeaders = mapHeaders;

/* 略過列：空列、合計列、簽核列 */
function isSkipRow(cells) {
  var joined = cells.map(norm).join('');
  if (!joined) return 'empty';
  if (/^(total|合計|總計|小計|subtotal|grandtotal|sum)/.test(joined)) return 'total';
  if (/(prepared|checked|approved|signature|簽核|核准|製表|審核)by?$/.test(joined) && cells.filter(function (c) { return c !== '' && c !== null; }).length <= 3) return 'sign';
  return null;
}

SI.parseLong = function (ctx, type) {
  var rows = ctx.rows, hi = ctx.headerRow;
  if (hi < 0) return { records: [], skipped: [{ reason: 'no-header', n: rows.length }] };
  var map = mapHeaders(ctx.headers);
  var out = [], skip = { empty: 0, total: 0, sign: 0, noDate: 0, noKey: 0 }, errs = [];

  for (var i = hi + 1; i < rows.length; i++) {
    var r = rows[i] || [];
    var sk = isSkipRow(r);
    if (sk) { skip[sk]++; continue; }

    var rec = { _row: i + 1 };
    Object.keys(map).forEach(function (f) {
      var v = r[map[f]];
      if (v === undefined || v === null || v === '') return;
      if (f === 'date') rec.date = GA.excelDate(v);
      else if (['qty', 'price', 'amount', 'liters', 'km', 'hours', 'count'].indexOf(f) >= 0) rec[f] = GA.num(v);
      else rec[f] = String(v).trim();
    });

    // 公式殘留（SheetJS raw 讀到 formula 物件）
    if (rec.item && /^=/.test(rec.item)) { errs.push({ row: i + 1, msg: L3('公式未計算', 'formula not calculated', 'រូបមន្តមិនទាន់គណនា') }); continue; }

    var keyField = (type === 'repair') ? (rec.item || rec.issue)
                 : (type === 'expense') ? (rec.category || rec.item)
                 : rec.item;
    if (!keyField) { skip.noKey++; continue; }
    if (!rec.date && TYPES[type] && !TYPES[type].wide) {
      // 日期缺漏不丟棄，標記待確認
      rec._warn = 'no-date';
      skip.noDate++;
    }
    out.push(rec);
  }
  return { records: out, skip: skip, errors: errs, map: map };
};

/* ═══════════ 6. 去重指紋 ═══════════ */
SI.fingerprintOf = function (type, r) {
  switch (type) {
    case 'po':
      return r.poNo ? GA.fingerprint(['po', r.poNo, r.item, r.qty])
                    : GA.fingerprint(['po', r.applicant, r.dept, r.date, r.item, r.qty]);
    case 'temppo':
      return r.poNo ? GA.fingerprint(['tpo', r.poNo, r.item, r.qty])
                    : GA.fingerprint(['tpo', r.applicant, r.dept, r.date, r.item, r.qty]);
    case 'repair':
      return r.repairNo ? GA.fingerprint(['rep', r.repairNo, r.item])
                        : GA.fingerprint(['rep', r.date, r.applicant, r.dept, r.item, r.location, r.issue]);
    case 'receiving':
      return GA.fingerprint(['recv', r.date, r.type, r.item, r.qty, r.dept, r.applicant, r._row]);
    case 'fuel_driver':
    case 'fuel_forklift':
    case 'fuel_generator':
      return GA.fingerprint(['fuel', r.cat || type, r.date, r.plate || r.driver || r.unit, r.liters, r.km || r.hours, r._row]);
    case 'expense':
      return GA.fingerprint(['exp', r.sourceModule || 'manual', r.sourceRecordId || '', r.date, r.category, r.amount]);
    default:
      return GA.fingerprint([type, r.date, r.item, r.qty, r.amount, r._row]);
  }
};

/* ═══════════ 7. 讀檔 ═══════════ */
/* Check the filename after selection so Android can select XLSB with a generic MIME type. */
/* 12/15 Paul: a photo or PDF of a repair / purchase form goes through the same Smart Import button.
   The shared AI reader (vrt-log-scan.js, Gemini backend) reads it into a small table, and the usual
   detect → preview → draft steps run unchanged. Imports stay drafts; nothing is approved here. */
var PHOTO_COLS = [
  ['date', 'Date'], ['item', 'Item'], ['spec', 'Spec'], ['qty', 'Qty'], ['unit', 'Unit'], ['price', 'Unit Price'],
  ['amount', 'Amount'], ['dept', 'Dept'], ['applicant', 'Applicant'], ['supplier', 'Supplier'],
  ['location', 'Location'], ['issue', 'Problem'], ['remarks', 'Remarks'], ['poNo', 'PO No'], ['repairNo', 'Repair No'],
  ['inout', 'In/Out']
];
/* 12/16 B4：收貨單／領用單照片 → 'Receiving photo' 工作表（In/Out 欄＝Receive / Issue），
   走既有 receiving 類型與收發頁的匯入（收發頁自己去重、記庫存）。不讀簽名、驗收人。 */
var RECV_COLS = ['date', 'item', 'spec', 'inout', 'qty', 'unit', 'dept', 'applicant', 'supplier', 'remarks'];
function photoInOut(v) {
  var t = String(v == null ? '' : v).trim().toLowerCase();
  if (!t) return '';
  if (/issue|out|領|出|發|ចេញ/.test(t)) return 'Issue';
  if (/receiv|in\b|^in|收|入|ទទួល/.test(t)) return 'Receive';
  return '';
}
function isPhotoFile(f) { return /^image\//.test(f && f.type || '') || /\.(jpe?g|png|heic|webp|pdf)$/i.test(String(f && f.name || '')) || (f && f.type) === 'application/pdf'; }
function loadScan() {
  if (window.VRTLogScan) return Promise.resolve(window.VRTLogScan);
  return new Promise(function (resolve, reject) {
    var el = document.createElement('script');
    el.src = 'https://saintdou-weng.github.io/ac-ga-exp/shared/vrt-log-scan.js?v=20261215.photo';
    el.onload = function () { window.VRTLogScan ? resolve(window.VRTLogScan) : reject(new Error('scan')); };
    el.onerror = function () { reject(new Error(L3('辨識程式載入失敗，請檢查網路後重試', 'Could not load the form reader. Check the internet and try again', 'មិនអាចផ្ទុកកម្មវិធីអាន'))); };
    document.head.appendChild(el);
  });
}
SI.readPhoto = function (file) {
  return loadScan().then(function (S) {
    var fields = PHOTO_COLS.map(function (c) {
      if (c[0] === 'inout') return { key: 'inout', label: 'In/Out', type: 'text', alias: ['In/Out', 'Receive/Issue', '收/發', '收貨/領用', 'IN', 'OUT'] };
      /* 12/26：收貨單的 Quantity 欄下分 Order／Receive，AI 會把規格裡的數字（50PCS/box、70GSM. 5PCS）當數量；
         數量欄名寫清楚是「幾個」，規格欄名寫清楚是包裝／尺寸。 */
      if (c[0] === 'qty') return { key: 'qty', label: 'Qty (how many: the Receive count, else the Order count; never the pack size)', type: 'number', alias: ['Qty', 'Quantity', 'Receive', 'Order', '數量', '實收'] };
      if (c[0] === 'spec') return { key: 'spec', label: 'Spec (size / pack, e.g. 50PCS/box, 320g, 2500ml)', type: 'text', alias: ['Spec', 'Specification', 'Size', '規格'] };
      return { key: c[0], label: c[1], type: c[0] === 'date' ? 'date' : ['qty', 'price', 'amount'].indexOf(c[0]) >= 0 ? 'number' : 'text', alias: [c[1]] };
    });
    return S.read(file, {
      fields: fields, smartModule: 'generic', title: 'GA repair, purchase or receiving / issue form', dateOptional: true,
      identities: ['item', 'issue'], detailKeys: ['qty', 'location'],
      smartHint: 'General Affairs form: repair request (problem, location) or purchase / temporary purchase (item, quantity, unit, price), or a store receiving / issue slip. In/Out: Receive for goods received into store (收貨, 入庫), Issue for goods handed out (領用, 出庫); leave In/Out empty on repair and purchase forms. One row per item or problem. Qty = how many; numbers in size/pack (50 PCS/box, 320g, 2500ml) go to Spec. Keep words that tell same-name lines apart (short/long) in Item. Do not read signatures or names of checkers. Copy text exactly, including Khmer. Leave a field empty if not on the form.'
    });
  }).then(function (pages) {
    var rows = [].concat.apply([], pages.map(function (p) { return p.rows || []; }));
    if (!rows.length) {
      var why = pages.map(function (p) { return p.error || p.smartError || ''; }).filter(Boolean)[0] || '';
      throw new Error(L3('照片沒有讀到資料，請拍清楚一點或改用 Excel', 'No rows were read from the photo. Take a clearer photo or use Excel', 'មិនបានអានទិន្នន័យពីរូបថត') + (why ? '（' + why + '）' : ''));
    }
    /* 數量剛好等於規格裡的數字（50PCS/box→50、70GSM. 5PCS→70.5）就是讀錯欄：留空，讓人看照片填，不放錯的數字進去。 */
    rows.forEach(function (r) {
      var sp = String(r.spec == null ? '' : r.spec), q = String(r.qty == null ? '' : r.qty).trim();
      if (!q || !/[a-z]/i.test(sp)) return;
      var digits = sp.replace(/[^\d.]/g, ''), lead = (sp.match(/\d+(?:\.\d+)?/) || [''])[0];
      if (q === lead || q === digits) r.qty = '';
    });
    var wb = XLSX.utils.book_new();
    function add(name, list) {
      if (!list.length) return;
      var aoa = [PHOTO_COLS.map(function (c) { return c[1]; })].concat(list.map(function (r) {
        return PHOTO_COLS.map(function (c) { var v = r[c[0]]; return v == null ? '' : v; });
      }));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), name);
    }
    var has = function (r, k) { return String(r[k] == null ? '' : r[k]).trim() !== ''; };
    var recv = rows.filter(function (r) { return has(r, 'item') && !has(r, 'issue') && photoInOut(r.inout); });
    if (recv.length) {
      var heads = { date: 'Date', item: 'Item', spec: 'Spec', inout: 'In/Out', qty: 'Qty', unit: 'Unit', dept: 'Dept', applicant: 'Applicant', supplier: 'Supplier', remarks: 'Remarks' };
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([RECV_COLS.map(function (k) { return heads[k]; })].concat(recv.map(function (r) {
        return RECV_COLS.map(function (k) { return k === 'inout' ? photoInOut(r.inout) : (r[k] == null ? '' : r[k]); });
      }))), 'Receiving photo');
    }
    add('Repair photo', rows.filter(function (r) { return has(r, 'issue'); }));
    add('Items photo', rows.filter(function (r) { return !has(r, 'issue') && has(r, 'item') && recv.indexOf(r) < 0; }));
    if (!wb.SheetNames.length) throw new Error(L3('照片沒有讀到品項或故障內容', 'No item or problem was read from the photo', 'មិនបានអានទំនិញ ឬបញ្ហា'));
    wb._fromPhoto = true;
    return wb;
  });
};
SI.readFile = function (file) {
  if (isPhotoFile(file)) {
    if (typeof XLSX === 'undefined') return Promise.reject(new Error(L3('SheetJS 未載入', 'The table reader did not load — reload the page', 'កម្មវិធីអានមិនទាន់ផ្ទុក')));
    return SI.readPhoto(file);
  }
  if (!/\.(xlsx|xlsb|xls|xlsm|csv)$/i.test(String(file&&file.name||''))) {
    return Promise.reject(new Error(L3('請選擇支援的檔案（.xlsx、.xlsb、.xls、.xlsm 或 .csv）','Choose a supported file (.xlsx, .xlsb, .xls, .xlsm or .csv)','សូមជ្រើសឯកសារ .xlsx, .xlsb, .xls, .xlsm ឬ .csv')));
  }
  return new Promise(function (resolve, reject) {
    var rd = new FileReader();
    rd.onerror = function () { reject(new Error(L3('讀取失敗：', 'Could not read file: ', 'មិនអាចអានឯកសារ៖ ') + file.name)); };
    rd.onload = function (e) {
      try {
        if (typeof XLSX === 'undefined') throw new Error(L3('SheetJS 未載入，無法解析 Excel', 'The Excel reader (SheetJS) did not load — check the internet and reload', 'កម្មវិធីអាន Excel (SheetJS) មិនបានផ្ទុក — សូមពិនិត្យអ៊ីនធឺណិត ហើយផ្ទុកទំព័រឡើងវិញ'));
        var wb = XLSX.read(new Uint8Array(e.target.result), {
          type: 'array', cellDates: false, raw: true      // 日期不受時區影響
        });
        resolve(wb);
      } catch (err) { reject(err); }
    };
    rd.readAsArrayBuffer(file);
  });
};

/* ═══════════ 8. 掃描（不寫入，只產生預覽）═══════════ */
SI.scan = function (files) {
  var batchId = GA.uid('imp');
  var jobs = Array.prototype.slice.call(files).map(function (f) {
    return SI.readFile(f).then(function (wb) {
      return wb.SheetNames.map(function (sn) {
        if (/^(chart|picture|photo)(?:\s|$|\()/i.test(String(sn).trim()) && /repair|maintain/i.test(f.name)) return null;
        var ws = wb.Sheets[sn];
        if (!ws || !ws['!ref']) return null;
        var rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null, raw: true });
        if (!rows.length) return null;
        var hi = findHeaderRow(rows);
        var ctx = {
          fileName: f.name, sheetName: sn, rows: rows,
          headerRow: hi, headers: headerCells(rows, hi), workbook: wb,
          rowOffset:XLSX.utils.decode_range(ws['!ref']).s.r,columnOffset:XLSX.utils.decode_range(ws['!ref']).s.c
        };
        var det = SI.detect(ctx);
        var parsed = { records: [], skip: {}, errors: [] };
        if (det.type) {
          try {
            parsed = useCustom(det.type, ctx)
              ? { records: CUSTOM[det.type].parse(ctx) || [], skip: {}, errors: [] }
              : SI.parseLong(ctx, det.type);
          } catch (err) {
            parsed = { records: [], skip: {}, errors: [{ row: '-', msg: err.message }] };
          }
        }
        (parsed.records || []).forEach(function (r) {
          r._fp = SI.fingerprintOf(det.type, r);
          GA.stamp(r, {
            source: wb._fromPhoto ? 'photo' : 'excel', sourceFile: f.name, sourceSheet: sn,
            sourceRow: r._row, importBatchId: batchId,
            prefix: det.type || 'rec'
          });
          if (!r.status) r.status = 'draft';       // 匯入預設草稿，絕不自動核可
        });
        return {
          file: f.name, sheet: sn, detect: det,
          totalRows: rows.length,
          headerRow: hi,
          headers: ctx.headers,
          records: parsed.records || [],
          skip: parsed.skip || {}, errors: parsed.errors || [],
          rawCtx: ctx
        };
      }).filter(Boolean);
    }).catch(function (err) {
      return [{ file: f.name, sheet: '-', detect: { type: null, reason: err.message },
                totalRows: 0, records: [], skip: {}, errors: [{ row: '-', msg: err.message }] }];
    });
  });

  return Promise.all(jobs).then(function (arrs) {
    var sheets = [].concat.apply([], arrs);
    return { batchId: batchId, sheets: sheets };
  });
};

/* ═══════════ 9. 與現有資料比對（新增／更新／重複）═══════════
   existingFn(type) 需回傳該 type 目前已有的 records（含 _fp 或可重算） */
SI.diff = function (sheets, existingFn) {
  var seen = {};
  sheets.forEach(function (sh) {
    var t = sh.detect.type;
    var exist = (existingFn && t) ? (existingFn(t) || []) : [];
    var idx = {};
    exist.forEach(function (r) {
      var fp = r._fp || SI.fingerprintOf(t, r);
      idx[fp] = r;
    });
    sh.stat = { add: 0, update: 0, dup: 0, warn: 0 };
    sh.records.forEach(function (r) {
      if (seen[r._fp]) { r._act = 'dup'; sh.stat.dup++; return; }
      seen[r._fp] = 1;
      var old = idx[r._fp];
      if (!old) { r._act = 'add'; sh.stat.add++; }
      else if (JSON.stringify(stripMeta(old)) === JSON.stringify(stripMeta(r))) { r._act = 'dup'; sh.stat.dup++; }
      else { r._act = 'update'; r._oldId = old.recordId; sh.stat.update++; }
      if (r._warn) sh.stat.warn++;
    });
  });
  return sheets;
};
function stripMeta(r) {
  var o = {};
  Object.keys(r).forEach(function (k) {
    if (k.charAt(0) === '_' || ['recordId', 'createdAt', 'updatedAt', 'version', 'importBatchId', 'sourceRow', 'sourceFile', 'sourceSheet', 'source'].indexOf(k) >= 0) return;
    o[k] = r[k];
  });
  return o;
}

/* ═══════════ 10. 匯入預覽 UI ═══════════ */
SI.openModal = function (opt) {
  opt = opt || {};
  var ov = document.createElement('div');
  ov.className = 'ga-ov on';
  ov.innerHTML =
    '<div class="ga-modal" style="max-width:860px">' +
      '<div class="ga-modal-h">' +
        '<b>📥 ' + GA.T('imp') + (GA.lang === 'zh' ? ' Smart Import' : '') + '</b>' +
        '<button class="ga-x" data-close>&times;</button>' +
      '</div>' +
      '<div class="ga-modal-b" id="si-body">' +
        '<div class="ga-dz" id="si-dz">' +
          '<input type="file" id="si-file" multiple>' +
          '<div class="ga-dz-i">📄</div>' +
          '<div class="ga-dz-t">' +
            (GA.lang === 'zh' ? '拖放或點選：可一次選多個檔案<br><small>xlsx / xlsb / xls / xlsm / csv — 不必先分成 PO、維修、燃油、費用<br>📷 也可拍照或選維修單／請購單照片、PDF（AI 辨識，匯入為草稿，請逐列核對）</small>'
             : GA.lang === 'km' ? 'អូសទម្លាក់ ឬចុចដើម្បីជ្រើសរើសឯកសារច្រើន<br><small>xlsx / xlsb / xls / xlsm / csv · 📷 រូបថត / PDF ទម្រង់ជួសជុល ឬទិញ (AI អាន ជាព្រាង)</small>'
             : 'Drag & drop or tap — you can pick several files at once<br><small>xlsx / xlsb / xls / xlsm / csv — no need to split by type first<br>📷 Photos or PDFs of repair / purchase forms work too (AI reads them, imported as drafts, check each row)</small>') +
          '</div>' +
        '</div>' +
        '<div id="si-result"></div>' +
      '</div>' +
      '<div class="ga-modal-f">' +
        '<button class="ga-btn" data-close>' + GA.T('cancel') + '</button>' +
        '<button class="ga-btn" id="si-draft" disabled>📝 ' +
          (GA.lang === 'zh' ? '匯入為草稿' : GA.lang === 'km' ? 'នាំចូលជាព្រាង' : 'Import as draft') + '</button>' +
        (opt.allowSubmit ? '<button class="ga-btn primary" id="si-submit" disabled>📨 ' +
          (GA.lang === 'zh' ? '匯入並送核可' : GA.lang === 'km' ? 'នាំចូល និងដាក់ស្នើ' : 'Import & submit') + '</button>' : '') +
      '</div>' +
    '</div>';
  document.body.appendChild(ov);
  var scanned = null;

  function close() { ov.remove(); }
  ov.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = close; });
  ov.onclick = function (e) { if (e.target === ov) close(); };

  var dz = ov.querySelector('#si-dz');
  var fi = ov.querySelector('#si-file');
  dz.onclick = function (e) { if (e.target !== fi) fi.click(); };
  dz.ondragover = function (e) { e.preventDefault(); dz.classList.add('over'); };
  dz.ondragleave = function () { dz.classList.remove('over'); };
  dz.ondrop = function (e) { e.preventDefault(); dz.classList.remove('over'); handle(e.dataTransfer.files); };
  fi.onchange = function () { handle(fi.files); };

  function handle(files) {
    if (!files || !files.length) return;
    var res = ov.querySelector('#si-result');
    res.innerHTML = '<div class="ga-si-load">⏳ ' + GA.T('loading') + '</div>';
    SI.scan(files)
      .then(function (r) {
        scanned = SI.diff(r.sheets, opt.existing) && r;
        render(res, r);
      })
      .catch(function (e) {
        res.innerHTML = '<div class="ga-si-err">❌ ' + GA.esc(e.message) + '</div>';
      });
  }

  function render(res, r) {
    var known = r.sheets.filter(function (s) { return s.detect.type; });
    var unknown = r.sheets.filter(function (s) { return !s.detect.type; });
    var totalRec = known.reduce(function (a, s) { return a + s.records.length; }, 0);

    res.innerHTML =
      '<div class="ga-si-sum">' +
        '<span>📄 ' + r.sheets.length + ' ' + L3('張工作表', 'sheets', 'សន្លឹក') + '</span>' +
        '<span>✅ ' + known.length + ' ' + L3('已辨識', 'detected', 'បានស្គាល់') + '</span>' +
        '<span>❓ ' + unknown.length + ' ' + L3('待配對', 'need mapping', 'ត្រូវជ្រើសប្រភេទ') + '</span>' +
        '<span>📊 ' + totalRec + ' ' + GA.T('records') + '</span>' +
      '</div>' +
      r.sheets.map(function (s, si) {
        var d = s.detect;
        var st = s.stat || { add: 0, update: 0, dup: 0, warn: 0 };
        return '<div class="ga-si-card' + (d.type ? '' : ' unk') + '">' +
          '<div class="ga-si-hd">' +
            '<b>' + (d.type ? TYPES[d.type].icon + ' ' + SI.typeLabel(d.type) : '❓ ' + L3('無法判定', 'Unknown', 'មិនស្គាល់')) + '</b>' +
            '<span class="ga-si-src">' + GA.esc(s.file) + ' › ' + GA.esc(s.sheet) + '</span>' +
          '</div>' +
          '<div class="ga-si-why">' + L3('判定理由：', 'Reason: ', 'មូលហេតុ៖ ') + GA.esc(d.reason || '-') +
            (d.confidence ? '　(' + Math.round(d.confidence * 100) + '%)' : '') + '</div>' +
          (d.type
            ? '<div class="ga-si-stat">' +
                '<span class="add">+' + st.add + ' ' + L3('新增', 'add', 'ថ្មី') + '</span>' +
                '<span class="upd">↻' + st.update + ' ' + L3('更新', 'update', 'កែ') + '</span>' +
                '<span class="dup">=' + st.dup + ' ' + L3('重複', 'dup', 'ស្ទួន') + '</span>' +
                (st.warn ? '<span class="warn">⚠' + st.warn + ' ' + L3('待確認', 'check', 'ត្រូវពិនិត្យ') + '</span>' : '') +
                (s.errors.length ? '<span class="err">✕' + s.errors.length + ' ' + L3('錯誤', 'error', 'កំហុស') + '</span>' : '') +
                '<span class="tot">' + L3('總列數 ', 'rows ', 'ជួរសរុប ') + s.totalRows + '</span>' +
              '</div>' +
              preview(s)
            : '<div class="ga-si-map">' +
                '<label>' + L3('請指定類型：', 'Assign type: ', 'ជ្រើសប្រភេទ៖ ') + '</label>' +
                '<select data-si="' + si + '">' +
                  '<option value="">— ' + L3('略過此表', 'skip', 'រំលងសន្លឹកនេះ') + ' —</option>' +
                  Object.keys(TYPES).map(function (t) {
                    return '<option value="' + t + '">' + TYPES[t].icon + ' ' + SI.typeLabel(t) + '</option>';
                  }).join('') +
                '</select>' +
                '<div class="ga-si-heads">' + L3('偵測表頭：', 'Headers: ', 'ក្បាលតារាង៖ ') +
                  GA.esc((s.headers || []).filter(Boolean).slice(0, 12).join(', ') || '(none)') + '</div>' +
              '</div>') +
        '</div>';
      }).join('');

    res.querySelectorAll('[data-si]').forEach(function (sel) {
      sel.onchange = function () {
        var s = r.sheets[+sel.getAttribute('data-si')];
        if (!this.value) { s.detect.type = null; return; }
        s.detect.type = this.value;
        s.detect.module = TYPES[this.value].module;
        s.detect.reason = L3('使用者指定', 'set by user', 'កំណត់ដោយអ្នកប្រើ');
        try {
          var p = useCustom(this.value, s.rawCtx)
            ? { records: CUSTOM[this.value].parse(s.rawCtx) || [] }
            : SI.parseLong(s.rawCtx, this.value);
          s.records = p.records;
          s.skip = p.skip || {}; s.errors = p.errors || [];
          s.records.forEach(function (rr) {
            rr._fp = SI.fingerprintOf(s.detect.type, rr);
            GA.stamp(rr, { source: 'excel', sourceFile: s.file, sourceSheet: s.sheet,
                           sourceRow: rr._row, importBatchId: r.batchId, prefix: s.detect.type });
            if (!rr.status) rr.status = 'draft';
          });
          SI.diff([s], opt.existing);
        } catch (e) { s.errors = [{ row: '-', msg: e.message }]; }
        render(res, r);
      };
    });

    var any = r.sheets.some(function (s) { return s.detect.type && s.records.length; });
    var bd = ov.querySelector('#si-draft'), bs = ov.querySelector('#si-submit');
    if (bd) { bd.disabled = !any; bd.onclick = function () { finish('draft'); }; }
    if (bs) { bs.disabled = !any; bs.onclick = function () { finish('submitted'); }; }
  }

  function preview(s) {
    var rs = s.records.slice(0, 10);
    if (!rs.length) return '<div class="ga-si-none">' + GA.T('noData') + '</div>';
    var cols = Object.keys(rs[0]).filter(function (k) { return k.charAt(0) !== '_' && ['recordId', 'source', 'sourceFile', 'sourceSheet', 'sourceRow', 'importBatchId', 'createdAt', 'updatedAt', 'version'].indexOf(k) < 0; }).slice(0, 8);
    return '<details class="ga-si-pv"><summary>' + GA.T('preview') + ' (' + Math.min(10, s.records.length) + '/' + s.records.length + ')</summary>' +
      '<div class="ga-tbl-scroll"><table class="ga-tbl sm"><thead><tr><th>#</th>' +
      cols.map(function (c) { return '<th>' + GA.esc(c) + '</th>'; }).join('') + '<th>' + GA.T('status') + '</th></tr></thead><tbody>' +
      rs.map(function (r) {
        return '<tr><td>' + (r._row || '') + '</td>' +
          cols.map(function (c) { return '<td>' + GA.esc(r[c] === undefined ? '' : r[c]) + '</td>'; }).join('') +
          '<td>' + (r._act === 'add' ? '➕' : r._act === 'update' ? '↻' : '=') + (r._warn ? ' ⚠' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div></details>';
  }

  function finish(mode) {
    if (!scanned) return;
    var payload = {};
    scanned.sheets.forEach(function (s) {
      if (!s.detect.type) return;
      var keep = s.records.filter(function (r) { return r._act !== 'dup'; });
      if (!keep.length) return;
      keep.forEach(function (r) { r.status = mode === 'submitted' ? 'submitted' : 'draft'; });
      (payload[s.detect.type] = payload[s.detect.type] || []).push.apply(payload[s.detect.type], keep);
    });
    close();
    if (opt.onImport) opt.onImport(payload, { batchId: scanned.batchId, mode: mode, sheets: scanned.sheets });
  }

  return { close: close };
};

})(window);

/* ════════════════════════════════════════════════════════════════════
   VRT 實際檔案格式專用解析器（依 Paul 提供的真實檔案調校）
   ──────────────────────────────────────────────────────────────────
   A. VRT_General_Expense_2026.xlsb 的分類工作表（Electric / Water /
      Security / Paper ...）：寬表，每列一個月，橫向是 Old/New/
      Consumption/Unit price/Amount，且可能有多個區塊（Factory /
      Expat staff house）。
   B. VRT_Repair-Maintainance.xlsb 的 Forklift 工作表：左右並排兩台
      設備，各自 Mnth / Description / U/P / Amount / Date / Supplier。
   ════════════════════════════════════════════════════════════════ */
(function () {
  var GA = window.GA; if (!GA || !GA.smartImport) return;
  var SI = GA.smartImport;

  var MON = { jan:1, feb:2, mar:3, apr:4, may:5, jun:6, jul:7, aug:8, sep:9, oct:10, nov:11, dec:12 };
  function monthOf(v) {
    var s = String(v == null ? '' : v).trim().toLowerCase().slice(0, 3);
    return MON[s] || 0;
  }
  function yearOf(rows) {
    // 從前幾列找 4 位數年份
    for (var i = 0; i < Math.min(8, rows.length); i++) {
      for (var j = 0; j < (rows[i] || []).length; j++) {
        var m = String(rows[i][j] == null ? '' : rows[i][j]).match(/(20\d{2})/);
        if (m) return +m[1];
      }
    }
    return new Date().getFullYear();
  }

  /* ── A. 費用分類寬表 ── */
  SI.register('expense', {
    detect: function (ctx) {
      var rows = ctx.rows || [];
      // 維修/採購表交給各自的解析器，不在此攔截
      var head8 = rows.slice(0, 8).map(function (r) { return (r || []).join('|'); }).join('|').toLowerCase();
      if (/repair|maintenance|forklift|description/.test(head8)) return 0;
      // 特徵：某欄由上往下出現 Jan/Feb/Mar…，且同列有 Amount 類數字
      var monthCol = -1, hits = 0;
      for (var i = 0; i < Math.min(30, rows.length); i++) {
        var r = rows[i] || [];
        for (var j = 0; j < Math.min(6, r.length); j++) {
          if (monthOf(r[j])) { if (monthCol < 0) monthCol = j; if (j === monthCol) hits++; }
        }
      }
      return hits >= 4 ? 0.9 : 0;    // 至少 4 個月份 → 認定為寬表
    },
    parse: function (ctx) {
      var rows = ctx.rows || [], out = [];
      var year = yearOf(rows);
      var cat = String(ctx.sheetName || 'other').trim().toLowerCase().replace(/\s+/g, '_');
      // 找月份欄
      var monthCol = -1;
      for (var i = 0; i < Math.min(30, rows.length) && monthCol < 0; i++) {
        var r = rows[i] || [];
        for (var j = 0; j < Math.min(6, r.length); j++) if (monthOf(r[j])) { monthCol = j; break; }
      }
      if (monthCol < 0) return [];
      // 找「Amount」欄（表頭含 amount / total price）
      var amtCols = [];
      for (var h = 0; h < Math.min(8, rows.length); h++) {
        (rows[h] || []).forEach(function (c, j) {
          var t = String(c == null ? '' : c).toLowerCase().replace(/\s|\n/g, '');
          if (/amount|totalprice/.test(t) && amtCols.indexOf(j) < 0) amtCols.push(j);
        });
      }
      if (!amtCols.length) {
        // 退而求其次：月份欄右側第一個全為數字的欄
        for (var j2 = monthCol + 1; j2 < 14; j2++) {
          var num = 0;
          rows.forEach(function (r) { if (typeof r[j2] === 'number' && r[j2] > 0) num++; });
          if (num >= 3) { amtCols.push(j2); break; }
        }
      }
      var curMonth = 0;
      rows.forEach(function (r, ri) {
        if (!r) return;
        var m = monthOf(r[monthCol]);
        if (m) curMonth = m;
        if (!curMonth) return;
        // 略過 TTL / G.TTL 小計列
        var lab = String(r[monthCol] == null ? '' : r[monthCol]).toUpperCase();
        if (/TTL|TOTAL/.test(lab)) return;
        amtCols.forEach(function (ac, idx) {
          var v = r[ac];
          if (typeof v !== 'number' || !isFinite(v) || v === 0) return;
          if (v < 0) return;                      // G.TTL 常為負值彙總
          out.push({
            date: year + '-' + String(curMonth).padStart(2, '0') + '-01',
            category: cat,
            item: ctx.sheetName + (amtCols.length > 1 ? (' #' + (idx + 1)) : ''),
            amount: Math.round(v * 100) / 100,
            estAmount: Math.round(v * 100) / 100,
            sourceModule: 'excel',
            _row: ri + 1
          });
        });
      });
      return out;
    }
  });

  /* ── B. 維修：左右並排設備區塊 ── */
  SI.register('repair', {
    detect: function (ctx) {
      var joined = (ctx.rows || []).slice(0, 8).map(function (r) {
        return (r || []).join('|');
      }).join('|').toLowerCase();
      // 特徵：含 maintenance/repair 且有 Mnth 與 Description
      return (/maintenance|repair/.test(joined) && /mnth|month/.test(joined) && /description/.test(joined)) ? 0.9 : 0;
    },
    parse: function (ctx) {
      var rows = ctx.rows || [], out = [];
      var year = yearOf(rows);
      // 找出所有「Mnth」欄位（每個代表一個設備區塊）
      var blocks = [];
      for (var i = 0; i < Math.min(10, rows.length); i++) {
        (rows[i] || []).forEach(function (c, j) {
          var t = String(c == null ? '' : c).trim().toLowerCase();
          if ((t === 'mnth' || t === 'month') && !blocks.some(function (b) { return b.monthCol === j; })) {
            blocks.push({ monthCol: j, headerRow: i });
          }
        });
      }
      if (!blocks.length) return [];
      // 每個區塊：monthCol, +1=Description, +2=U/P, +3=Amount, +4=Date, +5=Supplier
      blocks.forEach(function (b, bi) {
        // 設備名稱：往上找該欄附近的標題
        var equip = '';
        for (var h = 0; h < b.headerRow; h++) {
          for (var j = b.monthCol; j < b.monthCol + 6; j++) {
            var t = String((rows[h] || [])[j] == null ? '' : rows[h][j]);
            if (/forklift|machine|truck|設備/i.test(t)) { equip = t.trim(); break; }
          }
          if (equip) break;
        }
        if (!equip) equip = (ctx.sheetName || 'Equipment') + ' #' + (bi + 1);

        var curMonth = 0;
        rows.forEach(function (r, ri) {
          if (!r || ri <= b.headerRow) return;
          var m = monthOf(r[b.monthCol]);
          if (m) curMonth = m;
          var desc = r[b.monthCol + 1];
          var amt = r[b.monthCol + 3];
          if (amt === undefined) amt = r[b.monthCol + 2];
          if (!desc || !String(desc).trim()) return;
          if (typeof amt !== 'number' || !isFinite(amt) || amt === 0) {
            // 無金額也保留（維修有時免費/保固）
            amt = 0;
          }
          var dv = r[b.monthCol + 4];
          var dateStr = dv ? GA.excelDate(dv) : '';
          if (!dateStr && curMonth) dateStr = year + '-' + String(curMonth).padStart(2, '0') + '-01';
          out.push({
            date: dateStr,
            item: equip,                                   // 設備
            issue: String(desc).trim(),                    // 故障/維修內容
            action: String(desc).trim(),
            price: GA.num(r[b.monthCol + 2]),
            amount: GA.num(amt),
            supplier: String(r[b.monthCol + 5] == null ? '' : r[b.monthCol + 5]).trim(),
            location: equip,
            dept: 'Maintenance',
            _row: ri + 1
          });
        });
      });
      return out;
    }
  });
})();


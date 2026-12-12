/**
 * VRT Smart Scan: shared Gemini vision backend for paper logs, forms and documents.
 *
 * Deploy as its own Apps Script web app (Execute as: owner; Access: anyone).
 * Script Properties (set by the owner, never in GitHub, front end or chat):
 *   GEMINI_API_KEY          required for live mode (the name Gemini_API_Key is also accepted)
 *   GEMINI_MODEL            optional, default gemini-3.8-flash (checked against the models list)
 *   SMART_SCAN_MODE         live | mock | off   (default: live when a key exists, otherwise off)
 *   SMART_SCAN_DAILY_LIMIT  optional, default 300 scans per day for the whole platform
 *   SMART_SCAN_MINUTE_LIMIT optional, default 12 scans per minute
 *
 * Privacy: images are sent to Gemini only for the scan and are never stored here.
 * Logs carry counts, module names and error codes, never the image, the key or the rows.
 */
var SS_VERSION = '1.0.0';
var SS_DEFAULT_MODEL = 'gemini-3.8-flash';
var SS_MAX_BYTES = 6 * 1024 * 1024;      // base64 payload ceiling
var SS_MAX_FIELDS = 40;
var SS_MODULES = ['sec-gate','sec-access','sec-warehouse','sec-forklift','sec-generator','sec-passes','sec-commute',
  'sec-cctv','sec-patrol','gc-temperature','gc-cleaning','ga-facility','ga-usage','ga-receiving','prod-order','prod-fabric',
  'prod-accessory','prod-bom','generic'];

function doGet(e) {
  var p = (e && e.parameter) || {};
  return ssJson_(p.action === 'health' || !p.action ? ssHealth_() : {ok:false, code:'unknown_action'});
}

function doPost(e) {
  var body;
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return ssJson_({ok:false, code:'bad_json'}); }
  if (body.action === 'health') return ssJson_(ssHealth_());
  if (body.action === 'extract') return ssJson_(ssExtract_(body));
  return ssJson_({ok:false, code:'unknown_action'});
}

function ssJson_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function ssProps_() { return PropertiesService.getScriptProperties(); }

// The API key is read from Script Properties only, under either spelling; it is never logged or returned.
function ssKey_() { var p = ssProps_(); return p.getProperty('GEMINI_API_KEY') || p.getProperty('Gemini_API_Key') || ''; }

function ssMode_() {
  var p = ssProps_(), mode = String(p.getProperty('SMART_SCAN_MODE') || '').toLowerCase();
  if (mode === 'off' || mode === 'mock') return mode;
  return ssKey_() ? 'live' : 'off';
}

function ssModel_() { return String(ssProps_().getProperty('GEMINI_MODEL') || SS_DEFAULT_MODEL).replace(/[^a-z0-9.\-]/gi, ''); }

/** Health never spends a scan. In live mode it checks that the key can see the configured model. */
function ssHealth_() {
  var mode = ssMode_(), out = {ok:true, version:SS_VERSION, mode:mode, ready:mode !== 'off', model:mode === 'live' ? ssModel_() : ''};
  if (mode !== 'live') return out;
  try {
    var res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + ssModel_(), {
      method:'get', muteHttpExceptions:true, headers:{'x-goog-api-key': ssKey_()}
    });
    var code = res.getResponseCode();
    if (code === 200) {
      var m = JSON.parse(res.getContentText() || '{}');
      out.modelOk = (m.supportedGenerationMethods || ['generateContent']).indexOf('generateContent') >= 0;
    } else { out.modelOk = false; out.code = ssHttpCode_(code); }
    out.ready = !!out.modelOk;
  } catch (err) { out.ready = false; out.code = 'network'; }
  return out;
}

function ssHttpCode_(code) {
  if (code === 400) return 'bad_request';
  if (code === 401 || code === 403) return 'key_rejected';
  if (code === 404) return 'model_unavailable';
  if (code === 429) return 'quota';
  if (code >= 500) return 'upstream';
  return 'http_' + code;
}

/** Cleans the request; returns {error} or the parts the prompt needs. */
function ssValidate_(body) {
  var module = String(body.module || 'generic');
  if (SS_MODULES.indexOf(module) < 0) return {error:'bad_module'};
  var mime = String(body.mime || '');
  if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(mime)) return {error:'bad_mime'};
  var data = String(body.data || '');
  if (!data || !/^[A-Za-z0-9+/=]+$/.test(data)) return {error:'bad_data'};
  if (data.length > SS_MAX_BYTES) return {error:'too_large'};
  var fields = (body.fields || []).slice(0, SS_MAX_FIELDS).map(function (f) {
    var type = ['date','time','number','text','option'].indexOf(f.type) >= 0 ? f.type : (f.options ? 'option' : 'text');
    return {key:String(f.key || '').replace(/[^\w.-]/g, '').slice(0, 40), label:String(f.label || '').slice(0, 80), type:type,
      options:(f.options || []).slice(0, 60).map(function (o) { return [String(o[0]).slice(0, 60), String(o[1] || o[0]).slice(0, 80)]; })};
  }).filter(function (f) { return f.key; });
  if (!fields.length) return {error:'no_fields'};
  return {module:module, mime:mime, data:data, fields:fields, title:String(body.title || '').slice(0, 120),
    hint:String(body.hint || '').slice(0, 600)};
}

/** Platform-wide counters in Script Properties (day) and the cache (minute). */
function ssTakeQuota_() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return 'busy';
  try {
    var p = ssProps_(), day = Utilities.formatDate(new Date(), 'Asia/Phnom_Penh', 'yyyy-MM-dd');
    var dayKey = 'ss_count_' + day, used = Number(p.getProperty(dayKey) || 0);
    if (used >= Number(p.getProperty('SMART_SCAN_DAILY_LIMIT') || 300)) return 'daily_limit';
    var cache = CacheService.getScriptCache(), minKey = 'ss_min_' + Math.floor(Date.now() / 60000);
    var perMin = Number(cache.get(minKey) || 0);
    if (perMin >= Number(p.getProperty('SMART_SCAN_MINUTE_LIMIT') || 12)) return 'minute_limit';
    cache.put(minKey, String(perMin + 1), 120);
    p.setProperty(dayKey, String(used + 1));
    return '';
  } finally { lock.releaseLock(); }
}

function ssPrompt_(req) {
  var lines = req.fields.map(function (f) {
    var s = '- ' + f.key + ' (' + f.type + ')' + (f.label ? ': ' + f.label : '');
    if (f.options.length) s += ' one of: ' + f.options.map(function (o) { return o[0] + '=' + o[1]; }).join(', ');
    return s;
  });
  return [
    'You read a scanned business form for VRT, a garment factory in Cambodia. Text may be English, Chinese or Khmer, printed or handwritten.',
    req.title ? 'Form: ' + req.title : '',
    req.hint ? 'Notes from the page: ' + req.hint : '',
    'Return one object per row of data on the form, using only these field keys:',
    lines.join('\n'),
    'Rules:',
    '- Copy what is written. Never guess, never fill a value from context or from another row unless the form itself shows a ditto mark.',
    '- If a value is blank, crossed out, illegible or partly hidden, return an empty string and list the key under "uncertain".',
    '- date: YYYY-MM-DD only when day, month and year are all readable; the forms use day/month/year order. time: HH:MM in 24-hour.',
    '- number: digits only, use "." for decimals, no units. For dial or needle gauges, return the value only when the needle position is clear; otherwise leave it empty and mark uncertain.',
    '- For a field whose label asks for a signature only: return "signed" when one is present, otherwise empty. For name or ID fields copy the written name or ID; if only an unreadable signature is there, leave it empty and mark uncertain. Never invent names, staff IDs or results.',
    '- option: return the option code only.',
    '- List under "uncertain" every key whose value you are not sure about.',
    'Reply as JSON: {"rows":[{"values":{key:value},"uncertain":[key]}],"rotation":0|90|180|270,"note":"short note about the form quality"}'
  ].filter(String).join('\n');
}

/** Keeps only declared keys and plain values; anything malformed becomes empty and uncertain. */
function ssCleanRows_(parsed, fields) {
  var keys = fields.map(function (f) { return f.key; });
  return (parsed && parsed.rows || []).slice(0, 200).map(function (r) {
    var values = {}, unsure = {}, raw = false;
    (r.uncertain || []).forEach(function (k) { if (keys.indexOf(k) >= 0) unsure[k] = 1; });
    fields.forEach(function (f) {
      var v = r.values ? r.values[f.key] : '';
      v = v == null ? '' : String(v).trim().slice(0, 200);
      if (v) raw = true;
      if (v && f.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) { v = ''; unsure[f.key] = 1; }
      if (v && f.type === 'time' && !/^\d{1,2}:\d{2}(:\d{2})?$/.test(v)) { v = ''; unsure[f.key] = 1; }
      if (v && f.type === 'number' && !/^-?\d+(\.\d+)?$/.test(v)) { v = ''; unsure[f.key] = 1; }
      if (v && f.type === 'option' && !f.options.some(function (o) { return o[0] === v; })) { v = ''; unsure[f.key] = 1; }
      values[f.key] = v;
    });
    return raw ? {values:values, uncertain:Object.keys(unsure)} : null;
  }).filter(Boolean);
}

function ssMockRows_(req) {
  var values = {};
  req.fields.forEach(function (f) { values[f.key] = ''; });
  return [{values:values, uncertain:req.fields.map(function (f) { return f.key; })}];
}

function ssExtract_(body) {
  var mode = ssMode_();
  if (mode === 'off') return {ok:false, code:'not_configured'};
  var req = ssValidate_(body);
  if (req.error) return {ok:false, code:req.error};
  if (mode === 'mock') return {ok:true, mock:true, rows:ssMockRows_(req), note:'Test mode: no AI was called.'};
  var quota = ssTakeQuota_();
  if (quota) return {ok:false, code:quota};
  var payload = {
    contents:[{role:'user', parts:[{text:ssPrompt_(req)}, {inline_data:{mime_type:req.mime, data:req.data}}]}],
    generationConfig:{responseMimeType:'application/json', temperature:0}
  };
  var started = Date.now(), res, code;
  for (var attempt = 0; attempt < 2; attempt++) {
    try {
      res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + ssModel_() + ':generateContent', {
        method:'post', contentType:'application/json', muteHttpExceptions:true,
        headers:{'x-goog-api-key': ssKey_()}, payload:JSON.stringify(payload)
      });
      code = res.getResponseCode();
    } catch (err) { code = 0; }
    if (code === 200 || (code !== 0 && code !== 429 && code < 500)) break;
    Utilities.sleep(1500);
  }
  if (code !== 200) { ssLog_(req.module, 'fail', code); return {ok:false, code:code ? ssHttpCode_(code) : 'network'}; }
  var parsed;
  try {
    var j = JSON.parse(res.getContentText());
    var text = (((j.candidates || [])[0] || {}).content || {}).parts || [];
    parsed = JSON.parse(text.map(function (p) { return p.text || ''; }).join('').replace(/^```(json)?|```$/g, ''));
  } catch (err) { ssLog_(req.module, 'parse', 200); return {ok:false, code:'unreadable_reply'}; }
  var rows = ssCleanRows_(parsed, req.fields);
  ssLog_(req.module, 'ok', rows.length);
  return {ok:true, mock:false, model:ssModel_(), rows:rows, rotation:[0,90,180,270].indexOf(Number(parsed.rotation)) >= 0 ? Number(parsed.rotation) : 0,
    note:String(parsed.note || '').slice(0, 200), ms:Date.now() - started};
}

function ssLog_(module, result, n) { console.log('smart-scan ' + module + ' ' + result + ' ' + n); }

/** Owner check from the editor: shows mode and whether the key can reach the model. Never prints the key. */
function smartScanSelfTest() { console.log(JSON.stringify(ssHealth_())); }

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {doGet:doGet, doPost:doPost, ssValidate_:ssValidate_, ssCleanRows_:ssCleanRows_, ssPrompt_:ssPrompt_, ssHealth_:ssHealth_, ssExtract_:ssExtract_};
}

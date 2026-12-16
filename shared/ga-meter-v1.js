/* GA 水電錶讀數 v1.0（2026-12-16，總規格 B3：水電錶拍照讀數＋歷史讀數）
 * Paul 規格：水電錶拍照讀數＋歷史讀數；帳單只有用量時，補上實際讀數和前後期差額；不得重複費用紀錄。
 * 做法：
 *   · 讀數是「讀數」，不是費用：這裡永遠不新增、不修改費用頁的任何一筆（費用頁只「讀」來對照帳單用量）。
 *   · 每個錶一份讀數歷史：本期讀數 − 上期讀數 × 倍率 = 用量。讀數變小（換錶或讀錯）只標出來，不自己猜。
 *   · 同一個錶同一天只有一筆；再匯入相同讀數 → 略過；不同讀數 → 先問，舊值留在歷史。
 *   · 拍照／相簿／Excel／CSV／PDF 都走共用的逐列核對畫面（VRTLogScan），看不清的格子留空。
 *   · 資料跟叉車／發電機使用紀錄放同一個資料倉（GAUsage，tool ga_equipment_usage），t='meter'（錶號）、t='mread'（讀數）。
 *     雲端上傳成功才顯示「已上傳」。刪除一次一筆，要確認，用 tombstone。
 * 掛在 GAUsage 的「⏲ 水電錶」分頁（facility.html → 使用時數），不另開頁面。 */
(function(g){
'use strict';
if(g.GAMeter)return;
var VER='1.0';
function U(){return g.GAUsage&&g.GAUsage._}
function LANG(){try{if(g.GA&&GA.lang)return GA.lang;return localStorage.getItem('ac_lang')||'zh'}catch(e){return 'zh'}}
function t(zh,en,km){var l=LANG();return l==='en'?(en||zh):l==='km'?(km||en||zh):zh}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function p2(n){return (n<10?'0':'')+n}
function ymd(d){d=d||new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function now(){return new Date().toISOString()}
function txt(v){return String(v==null?'':v).normalize('NFKC').replace(/[០-៩]/g,function(c){return String(c.charCodeAt(0)-0x17e0)}).trim()}
function num(v){if(typeof v==='number')return isFinite(v)?v:null;var s=txt(v).replace(/[,\s]/g,'');if(!/^[-+]?\d*\.?\d+$/.test(s))return null;var n=Number(s);return isFinite(n)?n:null}
function lower(s){return txt(s).toLowerCase()}
function hash(s){s=String(s);var a=2166136261;for(var i=0;i<s.length;i++){a^=s.charCodeAt(i);a=Math.imul(a,16777619)}return (a>>>0).toString(36)}
function mKey(c){return txt(c).toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^0+(?=\d)/,'')}
function f0(n){return n==null||!isFinite(n)?'—':Math.round(n).toLocaleString('en-US')}
function f2(n){return n==null||!isFinite(n)?'—':(Math.round(n*100)/100).toLocaleString('en-US',{maximumFractionDigits:2})}
function money(n){return n==null||!isFinite(n)?'—':'$'+(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function monthAdd(m,d){var x=new Date(+m.slice(0,4),+m.slice(5,7)-1+d,1);return x.getFullYear()+'-'+p2(x.getMonth()+1)}

var KINDS={elec:{ic:'⚡',zh:'電錶',en:'Electric meter',km:'កុងទ័រអគ្គិសនី',unit:'kWh'},water:{ic:'🚰',zh:'水錶',en:'Water meter',km:'កុងទ័រទឹក',unit:'m³'}};
var AREAS=[{k:'factory',re:/factory|工廠|工厂|រោងចក្រ/i,ic:'🏭',zh:'工廠',en:'Factory',km:'រោងចក្រ'},{k:'expat',re:/expat|foreign|外籍/i,ic:'🏠',zh:'外籍宿舍',en:'Expat staff house',km:'ផ្ទះបុគ្គលិកបរទេស'},{k:'local',re:/local|本地/i,ic:'🏘️',zh:'本地宿舍',en:'Local staff house',km:'ផ្ទះបុគ្គលិកក្នុងស្រុក'}];
function kindName(k){var x=KINDS[k];return x?t(x.zh,x.en,x.km):k}
function areaOf(s){s=String(s||'');for(var i=0;i<AREAS.length;i++)if(AREAS[i].k===s||AREAS[i].re.test(s))return AREAS[i];var x=txt(s)||'—';return {k:'x:'+lower(x),ic:'📍',zh:x,en:x,km:x}}
function areaName(a){a=typeof a==='string'?areaOf(a):a;return a.ic+' '+t(a.zh,a.en,a.km)}

/* ───── data (shared GAUsage store) ───── */
function store(){var u=U();return u&&u.USE}
function meters(all){var S=store();return S?S.live('meter').filter(function(m){return all||m.status!=='off'}).sort(function(a,b){return (a.kind+a.code).localeCompare(b.kind+b.code,undefined,{numeric:true})}):[]}
function meterOf(code){var k=mKey(code);if(!k)return null;var ms=meters(true);for(var i=0;i<ms.length;i++)if(mKey(ms[i].code)===k||mKey(ms[i].name)===k)return ms[i];return null}
function readId(code,date){return 'MR-'+hash(mKey(code)+'|'+date)}
function readingsOf(code){var S=store(),k=mKey(code);return S?S.live('mread').filter(function(r){return mKey(r.meter)===k&&typeof r.value==='number'}).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0}):[]}
/* one meter's history with the difference to the reading before it */
function series(m){var rs=readingsOf(m.code),mult=num(m.mult)||1,out=[];
 for(var i=0;i<rs.length;i++){var r=rs[i],p=i?rs[i-1]:null,o={r:r,prev:p,use:null,flag:''};
  if(!p)o.flag='first';else if(r.reset)o.flag='reset';else if(r.value<p.value)o.flag='down';else o.use=(r.value-p.value)*mult;
  out.push(o)}
 return out}
/* usage counted in the month the closing reading was taken */
function monthUse(m,month){var s=series(m),o={use:0,n:0,from:null,to:null,flags:[]};
 s.forEach(function(x){if(String(x.r.date).slice(0,7)!==month)return;if(x.flag==='down'||x.flag==='reset')o.flags.push(x);if(x.use==null)return;o.use+=x.use;o.n++;if(!o.from)o.from=x.prev;o.to=x.r});
 return o}
function latest(m){var s=series(m);return s.length?s[s.length-1]:null}

/* ───── bills (read-only from the Expense page's own storage on this device) ───── */
var BILLS={at:0,has:false,map:{}};
function billKind(r){var s=lower([r.expenseCategory,r.categoryLabel,r.category,r.sourceSheet].join(' '));if(/electric|電費|អគ្គិសនី/.test(s))return 'elec';if(/water|水費|ទឹក/.test(s))return 'water';return ''}
function billRows(snap){var d=snap&&snap.data;if(!d)return [];var a=[];(d.txns||[]).forEach(function(r){a.push(r)});['general','repair','purchase'].forEach(function(k){((d.exp3||{})[k]||[]).forEach(function(r){a.push(r)})});return a.filter(function(r){return r&&!r._del&&!r._deleted})}
/* same rules as the Expense page: one bill counted once even if several file versions were imported, and the
   per-meter "(n)" sheets are dropped when they add up to the summary sheet of the same month / area. */
function buildBills(rows){var seen={},grp={};
 rows.forEach(function(r){var k=billKind(r);if(!k)return;var date=String(r.date||'').slice(0,10);if(!/^\d{4}-\d{2}/.test(date))return;
  var amt=num(r.amount!=null?r.amount:r.estAmount)||0,cons=num(r.consumption),key=[date,k,lower(r.item),Math.round(amt*100),cons==null?'':cons].join('|');if(seen[key])return;seen[key]=1;
  var a=areaOf([r.item,r.dept,r.location].join(' ')),gk=date.slice(0,7)+'|'+k+'|'+a.k;(grp[gk]=grp[gk]||{area:a,sum:[],det:[]})[/\(\s*\d+\s*\)/.test(String(r.sourceSheet||''))?'det':'sum'].push({amt:amt,cons:cons,unit:r.unit||''})});
 var map={};Object.keys(grp).forEach(function(gk){var G=grp[gk],use=G.sum.length?G.sum:G.det;var o={area:G.area,amount:0,cons:0,hasCons:false,n:use.length};use.forEach(function(x){o.amount+=x.amt;if(x.cons!=null){o.cons+=x.cons;o.hasCons=true}});map[gk]=o});
 return map}
function loadBills(){var u=U();if(!u||!u.readExt)return Promise.resolve(BILLS);
 return u.readExt('ga-exp-expense-v1','state','current').then(function(s){BILLS={at:Date.now(),has:!!s,map:s?buildBills(billRows(s)):{}};return BILLS}).catch(function(){return BILLS})}

/* month comparison: meters of one kind + area vs the bill usage of that month */
function compare(month){var rows={},order=[];
 meters(true).forEach(function(m){var a=areaOf(m.area),k=m.kind+'|'+a.k,u=monthUse(m,month);if(!rows[k]){rows[k]={kind:m.kind,area:a,meterUse:0,meterN:0,meters:[],flags:[]};order.push(k)}var R=rows[k];R.meters.push({m:m,u:u});if(u.n){R.meterUse+=u.use;R.meterN++}R.flags=R.flags.concat(u.flags.map(function(x){return {m:m,x:x}}))});
 Object.keys(BILLS.map).forEach(function(gk){var p=gk.split('|');if(p[0]!==month)return;var b=BILLS.map[gk],k=p[1]+'|'+b.area.k;if(!rows[k]){rows[k]={kind:p[1],area:b.area,meterUse:0,meterN:0,meters:[],flags:[]};order.push(k)}rows[k].bill=b});
 return order.map(function(k){var R=rows[k];if(R.bill&&R.bill.hasCons&&R.bill.cons>0&&R.meterN)R.pct=(R.meterUse-R.bill.cons)/R.bill.cons*100;R.light=R.pct==null?'':Math.abs(R.pct)<=5?'g':Math.abs(R.pct)<=15?'y':'r';return R})
  .sort(function(a,b){return (a.kind+a.area.k).localeCompare(b.kind+b.area.k)})}

/* ───── saving readings (dedupe by meter + date) ───── */
function upsert(rows,opts){opts=opts||{};var S=store(),res={added:0,same:0,changed:0,skipped:0},conflicts=[];
 rows.forEach(function(r){var id=readId(r.meter,r.date),old=S.get(id);if(old&&!old._del){if(old.value===r.value&&!!old.reset===!!r.reset){res.same++;return}conflicts.push({old:old,r:r,id:id})}else{S.put(Object.assign({},r,{id:id,t:'mread',createdAt:now()}));res.added++}});
 if(conflicts.length){var ok=opts.confirm?opts.confirm(conflicts):false;conflicts.forEach(function(c){if(!ok){res.skipped++;return}var hist=(c.old.hist||[]).concat([{v:c.old.value,at:c.old.updatedAt||c.old.createdAt,src:c.old.src||''}]).slice(-10);S.put(Object.assign({},c.old,c.r,{id:c.id,t:'mread',hist:hist,createdAt:c.old.createdAt}));res.changed++})}
 return res}

/* ───── UI (rendered inside the GAUsage body) ───── */
var ST={month:ymd().slice(0,7),meter:'',kind:''};
function lt(l){return l?'<span class="gu-lt lt-'+l+'">'+{g:t('🟢 吻合','🟢 Matches','🟢 ត្រូវគ្នា'),y:t('🟡 留意','🟡 Check','🟡 ពិនិត្យ'),r:t('🔴 差很多','🔴 Large gap','🔴 ខុសច្រើន')}[l]+'</span>':''}
function pct(p){return p==null?'—':(p>0?'+':'')+Math.round(p)+'%'}
function flagTxt(x){return x.flag==='down'?t('讀數比上次小（換錶或讀錯？）不算用量','Lower than the last reading (new meter or misread?) — no usage counted','តូចជាងលើកមុន'):x.flag==='reset'?t('換新錶，從這次重新起算','New meter — counting restarts here','កុងទ័រថ្មី'):''}

function render(body,ctx){ctx=ctx||{};var u=U();if(!u){body.innerHTML='<div class="gu-e">GAUsage?</div>';return}
 var ms=meters(true),C=compare(ST.month);
 var h='<div class="gu-bar"><span class="gu-mon"><button data-mm="-1">◀</button><input type="month" value="'+ST.month+'" data-mmv><button data-mm="1">▶</button></span>'+
  '<button class="gu-b p" data-ma="add">＋ '+t('登記讀數','Log a reading','កត់ត្រាលេខ')+'</button>'+
  '<button class="gu-b" data-ma="cam">📷 '+t('拍錶','Photo of meter','ថតកុងទ័រ')+'</button>'+
  '<button class="gu-b" data-ma="file">📂 '+t('相簿／Excel／CSV／PDF','Album / Excel / CSV / PDF','រូប / Excel / CSV / PDF')+'</button>'+
  '<button class="gu-b" data-ma="meters">⚙️ '+t('錶號','Meters','កុងទ័រ')+' ('+ms.filter(function(m){return m.status!=='off'}).length+')</button>'+
  '<button class="gu-b" data-ma="xls">📤 '+t('匯出','Export','នាំចេញ')+'</button>'+
  '<button class="gu-b" data-ma="bills">🔄 '+t('重讀帳單','Reload bills','ផ្ទុកវិក្កយបត្រ')+'</button></div>';
 if(!ms.length)h+='<div class="gu-warn">'+t('還沒有錶號。先按「⚙️ 錶號」加上電錶、水錶（編號、在哪一區、倍率），之後拍照或匯入就會自動對上。','No meters yet. Add the electric and water meters under “⚙️ Meters” (number, area, multiplier); photos and imports then match them.','មិនទាន់មានកុងទ័រ។')+'</div>';
 if(!BILLS.has)h+='<div class="gu-hint">ℹ️ '+t('這台裝置沒有費用頁的資料，所以只看得到錶數用量，不能跟帳單用量比。開一次費用頁就會有。','This device has no Expense page data, so only meter usage is shown and nothing is compared with the bills. Open the Expense page once on this device.','ឧបករណ៍នេះគ្មានទិន្នន័យចំណាយ។')+'</div>';
 /* month comparison */
 h+='<div class="gu-h">🧾 '+t('本月錶數用量 vs 帳單用量','This month: meter usage vs bill usage','ខែនេះ៖ កុងទ័រ ធៀប វិក្កយបត្រ')+'</div>';
 if(!C.length)h+='<div class="gu-e">'+t('這個月沒有讀數，也沒有水電帳單。','No readings and no utility bills this month.','គ្មានទិន្នន័យខែនេះ។')+'</div>';
 else h+='<div class="gu-l">'+C.map(function(R){var unit=KINDS[R.kind]?KINDS[R.kind].unit:'',b=R.bill;
   var line=t('錶數 ','Meters ','កុងទ័រ ')+(R.meterN?f2(R.meterUse)+' '+unit:'—')+' · '+t('帳單 ','Bill ','វិក្កយបត្រ ')+(b?(b.hasCons?f2(b.cons)+' '+unit:t('只有金額','amount only','តែចំនួនទឹកប្រាក់'))+' · '+money(b.amount):'—');
   var note=!b?t('費用頁還沒有這個月的帳單','No bill for this month on the Expense page yet','មិនទាន់មានវិក្កយបត្រ'):!R.meterN?t('帳單只有用量：補登上期、本期讀數就會算出錶差','The bill has usage only: log the opening and closing readings to get the meter difference','បញ្ចូលលេខមុន និងលេខនេះ'):b.hasCons?'':t('帳單沒有用量，只能看錶數','The bill has no usage figure; meter usage only','');
   return '<div class="gu-r"><div class="gu-d">'+(KINDS[R.kind]?KINDS[R.kind].ic:'')+'</div><div style="min-width:0"><div class="gu-n">'+esc(areaName(R.area))+' '+lt(R.light)+'</div><div class="gu-s">'+esc(line)+(note?' · '+esc(note):'')+'</div>'+
    (R.flags.length?'<div class="gu-s" style="color:#b45309">⚠ '+R.flags.map(function(f){return esc(f.m.code+' '+f.x.r.date.slice(5)+'：'+flagTxt(f.x))}).join('；')+'</div>':'')+'</div><div class="gu-q">'+pct(R.pct)+'</div></div>'}).join('')+'</div><div class="gu-hint">'+t('用量算在「本期讀數那天」的月份；帳單的計費期間不一定剛好一個月，差 5% 以內算吻合。','Usage is counted in the month of the closing reading; billing periods may not match calendar months, so within 5% counts as matching.','')+'</div>';
 /* meters */
 h+='<div class="gu-h">⏲ '+t('各錶最新讀數','Latest reading per meter','លេខចុងក្រោយ')+'</div>';
 if(ms.length)h+='<div class="gu-l">'+ms.map(function(m){var L=latest(m),unit=m.unit||(KINDS[m.kind]||{}).unit||'';
   return '<div class="gu-r" data-ma="hist" data-code="'+esc(m.code)+'"><div class="gu-d">'+(KINDS[m.kind]?KINDS[m.kind].ic:'')+'</div><div style="min-width:0"><div class="gu-n">'+esc(m.code)+(m.name?' · '+esc(m.name):'')+(m.status==='off'?' ⏸':'')+'</div><div class="gu-s">'+esc(areaName(m.area))+(num(m.mult)>1?' · ×'+f2(num(m.mult)):'')+' · '+(L?esc(L.r.date)+' '+t('讀數 ','reading ','លេខ ')+f2(L.r.value)+(L.use!=null?' · '+t('比上次 +','since last +','')+f2(L.use)+' '+esc(unit):L.flag&&L.flag!=='first'?' · ⚠ '+esc(flagTxt(L)):''):t('還沒有讀數','no readings yet','មិនទាន់មាន'))+'</div></div><div class="gu-q">›</div></div>'}).join('')+'</div>';
 body.innerHTML=h;
 body.onclick=function(e){var b=e.target.closest('[data-mm]');if(b){ST.month=monthAdd(ST.month,+b.dataset.mm);render(body,ctx);return}var a=e.target.closest('[data-ma]');if(!a)return;var fn=ACT[a.dataset.ma];if(fn)fn(a,body,ctx)};
 body.onchange=function(e){if(e.target.matches('[data-mmv]')&&/^\d{4}-\d{2}$/.test(e.target.value)){ST.month=e.target.value;render(body,ctx)}};
}
function refresh(body,ctx){render(body,ctx)}
function saved(body,ctx){var S=store();S.save();refresh(body,ctx)}

var ACT={
 bills:function(a,body,ctx){loadBills().then(function(){refresh(body,ctx);U().toast(BILLS.has?t('已重讀費用頁帳單','Bills reloaded from the Expense page','បានផ្ទុក'):t('這台裝置沒有費用頁資料','No Expense page data on this device','គ្មានទិន្នន័យ'),BILLS.has?'':'err')})},
 meters:function(a,body,ctx){meterList(body,ctx)},
 hist:function(a,body,ctx){history(meterOf(a.dataset.code),body,ctx)},
 add:function(a,body,ctx){readingForm(null,body,ctx)},
 cam:function(a,body,ctx){scanEntry(body,ctx,true)},
 file:function(a,body,ctx){scanEntry(body,ctx,false)},
 xls:function(){exportXls()}
};

function meterList(body,ctx){var u=U(),ms=meters(true);
 var ov=u.sheet('⚙️ '+t('電錶・水錶','Electric & water meters','កុងទ័រ'),'<div class="gu-bar"><button class="gu-b p" data-new>＋ '+t('新增錶號','Add a meter','បន្ថែម')+'</button></div><div class="gu-l">'+(ms.length?ms.map(function(m){return '<div class="gu-r" data-ed="'+esc(m.id)+'"><div class="gu-d">'+(KINDS[m.kind]?KINDS[m.kind].ic:'')+'</div><div><div class="gu-n">'+esc(m.code)+(m.name?' · '+esc(m.name):'')+(m.status==='off'?' ⏸':'')+'</div><div class="gu-s">'+esc(areaName(m.area))+' · '+esc(m.unit||'')+(num(m.mult)>1?' · ×'+f2(num(m.mult)):'')+'</div></div><div class="gu-q">✏️</div></div>'}).join(''):'<div class="gu-e">'+t('還沒有錶號','No meters yet','មិនទាន់មាន')+'</div>')+'</div>');
 ov.addEventListener('click',function(e){var x=e.target.closest('[data-new],[data-ed]');if(!x)return;ov.remove();meterForm(x.dataset.ed?store().get(x.dataset.ed):null,body,ctx)})}

function meterForm(m,body,ctx){var u=U(),isNew=!m;m=Object.assign({kind:'elec',area:'factory',unit:'kWh',mult:1,status:'on'},m||{});
 var F=[{row:[{k:'code',label:t('錶號','Meter number','លេខកុងទ័រ'),req:true},{k:'name',label:t('名稱／位置','Name / place','ឈ្មោះ / ទីតាំង')}]},
  {row:[{k:'kind',label:t('種類','Type','ប្រភេទ'),type:'select',opts:[['elec','⚡ '+kindName('elec')],['water','🚰 '+kindName('water')]]},{k:'area',label:t('區域','Area','តំបន់'),type:'select',opts:AREAS.map(function(a){return [a.k,areaName(a)]})}]},
  {row:[{k:'unit',label:t('單位','Unit','ឯកតា'),type:'select',opts:[['kWh','kWh'],['m³','m³']]},{k:'mult',label:t('倍率（CT 比）','Multiplier (CT ratio)','មេគុណ'),type:'number'},{k:'status',label:t('狀態','Status','ស្ថានភាព'),type:'select',opts:[['on',t('使用中','In use','កំពុងប្រើ')],['off',t('停用','Not in use','ឈប់ប្រើ')]]}]}];
 var ov=u.sheet((isNew?'➕ ':'✏️ ')+t('錶號','Meter','កុងទ័រ'),u.formHtml(F,m)+'<div class="gu-hint">'+t('倍率：電錶有比流器（CT）時，用量＝錶差 × 倍率；沒有就填 1。','Multiplier: with a current transformer (CT), usage = difference × multiplier; otherwise 1.','')+'</div><div class="gu-ac"><button class="gu-b p" data-save>💾 '+t('儲存','Save','រក្សាទុក')+'</button>'+(isNew?'':'<button class="gu-b r" data-del>🗑 '+t('刪除','Delete','លុប')+'</button>')+'</div>');
 ov.addEventListener('click',function(e){
  if(e.target.closest('[data-save]')){var r=u.readForm(ov.querySelector('.gu-f'),Object.assign({},m));r.code=txt(r.code);if(!r.code){u.toast(t('請填錶號','Enter the meter number','សូមបញ្ចូលលេខ'),'err');return}
   var dup=meterOf(r.code);if(dup&&dup.id!==m.id){u.toast(t('已經有這個錶號','This meter number already exists','មានរួចហើយ'),'err');return}
   if(!(num(r.mult)>0))r.mult=1;r.t='meter';if(!r.id)r.id='MT-'+hash(mKey(r.code)+Date.now());store().put(r);ov.remove();saved(body,ctx);u.toast('✅ '+t('已儲存（上傳完成後才算同步）','Saved (synced once the upload finishes)','បានរក្សាទុក'));return}
  if(e.target.closest('[data-del]')){var n=readingsOf(m.code).length;if(n){u.toast(t('這個錶還有 '+n+' 筆讀數；改成「停用」就好，不能直接刪','This meter still has '+n+' readings; set it to “Not in use” instead','មានទិន្នន័យ'),'err');return}
   if(confirm(t('刪除錶號「','Delete meter “','លុប “')+m.code+'」？')){store().remove(m.id);ov.remove();saved(body,ctx)}}})}

function history(m,body,ctx){if(!m)return;var u=U(),s=series(m).slice().reverse(),unit=m.unit||(KINDS[m.kind]||{}).unit||'';
 var ov=u.sheet((KINDS[m.kind]?KINDS[m.kind].ic:'')+' '+esc(m.code)+(m.name?' · '+esc(m.name):''),'<div class="gu-bar"><button class="gu-b p" data-new>＋ '+t('登記讀數','Log a reading','កត់ត្រាលេខ')+'</button></div>'+
  (s.length?'<div class="gu-l">'+s.map(function(x){return '<div class="gu-r" data-ed="'+esc(x.r.id)+'"><div class="gu-d">'+esc(x.r.date.slice(2))+'</div><div style="min-width:0"><div class="gu-n">'+f2(x.r.value)+(x.r.docId||(x.r.photos&&x.r.photos.length)?' 📎':'')+(x.r.hist&&x.r.hist.length?' ✎':'')+'</div><div class="gu-s">'+(x.prev?t('上次 ','prev ','មុន ')+esc(x.prev.date.slice(5))+' '+f2(x.prev.value):t('第一筆','first reading','ដំបូង'))+(x.flag==='down'||x.flag==='reset'?' · ⚠ '+esc(flagTxt(x)):'')+(x.r.note?' · '+esc(x.r.note):'')+'</div></div><div class="gu-q">'+(x.use!=null?'+'+f2(x.use)+' '+esc(unit):'')+'</div></div>'}).join('')+'</div>':'<div class="gu-e">'+t('還沒有讀數','No readings yet','មិនទាន់មាន')+'</div>'),true);
 ov.addEventListener('click',function(e){var x=e.target.closest('[data-new],[data-ed]');if(!x)return;ov.remove();readingForm(x.dataset.ed?store().get(x.dataset.ed):{meter:m.code},body,ctx)})}

function readingForm(r,body,ctx){var u=U(),isNew=!r||!r.id;r=Object.assign({date:ymd(),meter:ST.meter||'',value:'',note:'',photos:[]},r||{});r.photos=(r.photos||[]).slice();
 var opts=meters().map(function(m){return [m.code,(KINDS[m.kind]?KINDS[m.kind].ic+' ':'')+m.code+(m.name?' · '+m.name:'')]});if(!opts.length){u.toast(t('請先加錶號','Add a meter first','បន្ថែមកុងទ័រ'),'err');meterList(body,ctx);return}
 if(!r.meter)r.meter=opts[0][0];
 var F=[{row:[{k:'date',label:t('抄錶日期','Reading date','ថ្ងៃ'),type:'date',req:true},{k:'meter',label:t('錶號','Meter','កុងទ័រ'),type:'select',opts:opts}]},{row:[{k:'value',label:t('讀數','Reading','លេខ'),type:'number',req:true},{k:'note',label:t('備註','Remark','កំណត់ចំណាំ')}]}];
 var ov=u.sheet((isNew?'➕ ':'✏️ ')+'⏲ '+t('讀數','Reading','លេខ'),u.formHtml(F,r)+'<label style="display:flex;gap:6px;align-items:center;margin:6px 0"><input type="checkbox" data-reset'+(r.reset?' checked':'')+'> '+t('換新錶（這次從頭算，不跟上次相減）','New meter (start again; not compared with the last reading)','កុងទ័រថ្មី')+'</label>'+
  '<div class="gu-bar"><button class="gu-b" data-ph>📷 '+t('錶面照片','Meter photo','រូបថត')+'</button><span data-phn class="gu-s">'+(r.photos.length?'📎 '+r.photos.length:'')+'</span></div>'+
  (r.hist&&r.hist.length?'<div class="gu-hint">✎ '+t('以前的讀數：','Earlier values: ','លេខមុន៖ ')+r.hist.map(function(x){return esc(f2(x.v))+' ('+esc(String(x.at||'').slice(0,10))+')'}).join('、')+'</div>':'')+
  '<div class="gu-hint">'+t('讀數照錶面抄，不要四捨五入；看不清就不要猜，先拍照留著。','Copy the digits exactly as shown; don’t round. If unclear, don’t guess — keep the photo.','')+'</div><div class="gu-ac"><button class="gu-b p" data-save>💾 '+t('儲存','Save','រក្សាទុក')+'</button>'+(isNew?'':'<button class="gu-b r" data-del>🗑 '+t('刪除這筆','Delete this reading','លុប')+'</button>')+'</div>');
 ov.addEventListener('click',function(e){
  if(e.target.closest('[data-ph]')){u.pickFiles('image/*',false,true).then(function(fs){if(!fs.length)return;return u.shrink(fs[0],720,0.72).then(function(im){r.photos=[im];ov.querySelector('[data-phn]').textContent='📎 1'})}).catch(function(){u.toast(t('照片讀取失敗','Could not read the photo','អានរូបថតបរាជ័យ'),'err')});return}
  if(e.target.closest('[data-save]')){var v=u.readForm(ov.querySelector('.gu-f'),{});var val=num(v.value);
   if(!/^\d{4}-\d{2}-\d{2}$/.test(v.date||'')||!meterOf(v.meter)||val==null||val<0){u.toast(t('請填日期、錶號和讀數','Enter the date, meter and reading','សូមបញ្ចូលថ្ងៃ កុងទ័រ និងលេខ'),'err');return}
   var row={date:v.date,meter:meterOf(v.meter).code,value:val,note:txt(v.note),reset:!!ov.querySelector('[data-reset]').checked,photos:r.photos,src:r.src||'manual'};
   if(!isNew&&(row.date!==r.date||mKey(row.meter)!==mKey(r.meter))){if(store().get(readId(row.meter,row.date))&&!store().get(readId(row.meter,row.date))._del){u.toast(t('那個錶那天已經有讀數','That meter already has a reading on that day','មានរួចហើយ'),'err');return}store().remove(r.id)}
   var res=isNew||row.date!==r.date||mKey(row.meter)!==mKey(r.meter)?upsert([row],{confirm:function(c){return confirm(t('這個錶 '+c[0].r.date+' 已經有讀數 '+f2(c[0].old.value)+'，要改成 '+f2(c[0].r.value)+' 嗎？（舊值會留在歷史）','This meter already has '+f2(c[0].old.value)+' on '+c[0].r.date+'. Change it to '+f2(c[0].r.value)+'? (the old value is kept in the history)',''))}}):
    (function(){var hist=r.value!==row.value?(r.hist||[]).concat([{v:r.value,at:r.updatedAt||r.createdAt,src:r.src||''}]).slice(-10):r.hist;store().put(Object.assign({},r,row,{hist:hist}));return {changed:1}})();
   ST.meter=row.meter;ST.month=row.date.slice(0,7);ov.remove();saved(body,ctx);u.toast(res.skipped?t('沒有改','Not changed','មិនបានប្តូរ'):'✅ '+t('已儲存（上傳完成後才算同步）','Saved (synced once the upload finishes)','បានរក្សាទុក'));return}
  if(e.target.closest('[data-del]')){if(confirm(t('刪除 '+r.meter+' '+r.date+' 這一筆讀數？','Delete the '+r.meter+' reading of '+r.date+'?','លុប?'))){store().remove(r.id);ov.remove();saved(body,ctx)}}})}

/* photo / album / Excel / CSV / PDF → shared row-by-row check → readings */
function scanEntry(body,ctx,capture){var u=U();if(!meters().length){u.toast(t('請先加錶號','Add a meter first','បន្ថែមកុងទ័រ'),'err');meterList(body,ctx);return}
 u.pickFiles(capture?'image/*':'image/*,.pdf,.xlsx,.xls,.csv',false,capture).then(function(fs){if(!fs.length)return;return u.needScan().then(function(scan){
  var codes=meters().map(function(m){return m.code}),H=scan.common;
  var fields=[{key:'date',label:t('抄錶日期','Reading date','ថ្ងៃ'),type:'date',alias:H.date.concat(['Reading Date','抄錶日期','抄表日期'])},
   {key:'meter',label:t('錶號','Meter','កុងទ័រ'),type:'text',alias:['Meter','Meter No','Meter Number','錶號','表號','電錶','水錶','電表','水表','លេខកុងទ័រ'],list:function(){return codes}},
   {key:'value',label:t('讀數','Reading','លេខ'),type:'number',alias:['Reading','Meter Reading','Current Reading','Present Reading','讀數','本期讀數','本次讀數','錶數','លេខកុងទ័រ']},
   {key:'note',label:t('備註','Remark','កំណត់ចំណាំ'),type:'text',alias:H.note}];
  function normalize(o){var m=meterOf(o.meter);return {date:scan.date(o.date),meter:m?m.code:txt(o.meter),value:num(o.value),note:txt(o.note),_known:!!m}}
  return scan.open({smartModule:'ga-usage',smartHint:'Electricity or water meter: a photo of the meter face, or a log/table of meter readings. meter = the meter number written on or next to the meter; value = the main register digits copied exactly (no rounding, no units). Unreadable digits stay empty; never guess.',
   L:t,file:fs[0],title:'⏲ '+t('水電錶讀數','Meter readings','លេខកុងទ័រ'),fields:fields,identities:['meter'],detailKeys:['value'],carry:['date','meter'],dateOptional:false,partialSave:true,loadExcel:u.needXL,rotatePaper:false,
   blank:function(){return {date:ymd(),meter:ST.meter||(codes.length===1?codes[0]:'')}},prepare:function(o){return [normalize(o)]},normalize:normalize,
   valid:function(r){return !!(r.date&&r._known&&r.value!=null&&r.value>=0)},
   invalid:t('橘框的列要核對：日期、錶號（要先在「⚙️ 錶號」建好）、讀數。','Rows outlined in orange need checking: date, meter (add it under “⚙️ Meters” first) and reading.','ពិនិត្យថ្ងៃ កុងទ័រ និងលេខ'),
   commit:async function(batch,name){var docs={},rows=batch.map(function(b){var r={date:b.row.date,meter:b.row.meter,value:b.row.value,note:b.row.note,src:name};if(b.page&&b.page.image){var id='UD-'+scan.hash(b.page.image);r.docId=id;docs[id]={id:id,t:'doc',kind:'meter',date:r.date,name:b.page.label,photos:[b.page.image]}}return r});
    var S=store(),before=S.rows.slice(),dirty=S.dirty;
    var res=upsert(rows,{confirm:function(c){return confirm(t(c.length+' 筆讀數跟已存的不同（同一個錶同一天），要用新的嗎？舊值會留在歷史。',c.length+' reading(s) differ from what is saved for the same meter and day. Use the new values? The old values stay in the history.',''))}});
    Object.keys(docs).forEach(function(id){if(rows.some(function(r){return r.docId===id})&&!S.get(id))S.put(docs[id])});
    S.dirty=true;if(!await S.persist()){S.rows=before;S.dirty=dirty;throw Error(t('本機儲存失敗','Local save failed','រក្សាទុកមិនបាន'))}
    if(rows.length)ST.month=rows.map(function(r){return r.date}).sort().pop().slice(0,7);
    S.save();refresh(body,ctx);u.toast(t('新增 ','Added ','បន្ថែម ')+res.added+' · '+t('更新 ','Updated ','កែ ')+res.changed+' · '+t('相同略過 ','Same, skipped ','ដូចគ្នា ')+res.same+(res.skipped?' · '+t('沒改 ','Kept ','រក្សា ')+res.skipped:''))}},capture)})}).catch(function(e){u.toast(e&&e.message||String(e),'err')})}

function exportXls(){var u=U();u.needXL().then(function(){var X=g.XLSX,wb=X.utils.book_new(),R=[['錶號 Meter','種類 Type','區域 Area','日期 Date','讀數 Reading','上次日期 Prev date','上次讀數 Prev reading','倍率 ×','用量 Usage','單位 Unit','註記 Flag','備註 Remark']];
 meters(true).forEach(function(m){series(m).forEach(function(x){R.push([m.code,kindName(m.kind),areaName(m.area),x.r.date,x.r.value,x.prev?x.prev.date:'',x.prev?x.prev.value:'',num(m.mult)||1,x.use==null?'':Math.round(x.use*100)/100,m.unit||'',flagTxt(x),x.r.note||''])})});
 X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(R),'Readings');
 var C=[['月份 Month','種類 Type','區域 Area','錶數用量 Meter usage','帳單用量 Bill usage','帳單金額 Bill amount','差異 Gap %']];
 for(var i=11;i>=0;i--){var mo=monthAdd(ST.month,-i);compare(mo).forEach(function(r){C.push([mo,kindName(r.kind),areaName(r.area),r.meterN?Math.round(r.meterUse*100)/100:'',r.bill&&r.bill.hasCons?Math.round(r.bill.cons*100)/100:'',r.bill?Math.round(r.bill.amount*100)/100:'',r.pct==null?'':Math.round(r.pct*10)/10])})}
 X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(C),'Meter vs bill');X.writeFile(wb,'GA_meter_readings_'+ST.month+'.xlsx')}).catch(function(e){u.toast(e&&e.message||String(e),'err')})}

function label(){return '⏲ '+t('水電錶','Meters','កុងទ័រ')}
var booted=false;
function boot(body,ctx){if(!booted){booted=true;loadBills().then(function(){if(body.isConnected)render(body,ctx)})}render(body,ctx)}
g.GAMeter={VER:VER,label:label,render:boot,_t:{series:series,monthUse:monthUse,compare:compare,buildBills:buildBills,billRows:billRows,upsert:upsert,readId:readId,mKey:mKey,areaOf:areaOf,setBills:function(b){BILLS=b},ST:ST}};
})(window);

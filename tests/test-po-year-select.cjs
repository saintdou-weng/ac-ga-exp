// Synthetic data only. 2026-12-31: PO period needs a year (Dec → next Jan, and past months for drafts).
const fs=require('fs'),path=require('path'),assert=require('assert');
const {JSDOM,VirtualConsole}=require('jsdom'),{IDBFactory}=require('fake-indexeddb');
const root=path.resolve(__dirname,'..'),delay=ms=>new Promise(r=>setTimeout(r,ms));
async function setup(now){
 const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/getContext|navigation|scrollTo/.test(e.message))errors.push(e.message);});
 const html=fs.readFileSync(path.join(root,'procurement.html'),'utf8').replace(/<script[^>]*src="(shared\/[^"?]+)[^"]*"[^>]*><\/script>/g,(_,s)=>'<script>'+fs.readFileSync(path.join(root,s),'utf8')+'</script>');
 const dom=new JSDOM(html,{url:'https://qa.invalid/procurement.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
  const R=w.Date,t0=R.parse(now),s=R.now();w.Date=class extends R{constructor(...a){a.length?super(...a):super(t0+(R.now()-s));}static now(){return t0+(R.now()-s);}};
  w.indexedDB=new IDBFactory();w.confirm=()=>true;w.alert=()=>{};w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};
  w.HTMLCanvasElement.prototype.getContext=()=>null;w.Chart=class{destroy(){} update(){}};w.fetch=async()=>{throw Error('blocked');};}});
 await delay(600);const w=dom.window;w.eval("cu={id:'u1',uid:'qa',role:'applicant',name:'QA'};");
 return {w,errors,$:id=>w.document.getElementById(id),close:()=>dom.window.close()};
}
(async()=>{
 const p=await setup('2026-12-31T12:00:00');try{const {w,$}=p;
  const it=w.eval('allItems()[0]'),po=(id,y,m,status='approved')=>({poId:id,poNumber:id,year:y,month:m,status,applicant:'QA',items:[{id:it.id,name:it.name,qty:7}]});
  const db=[po('PO-NOV',2026,10),po('PO-DEC25',2025,11)];let saves=[],submits=[],years=[];
  w.GA.gasGet=async(a,d)=>{if(a==='getState')return {ok:true,data:null,stateToken:'t'};if(a==='submit'){submits.push(JSON.parse(d.data));return {ok:true,poId:'NEW'};}years.push(a+d.year);return {ok:true,data:db.filter(x=>x.year===d.year)};};
  w.GA.gasPost=async(a,d)=>{saves.push(JSON.parse(JSON.stringify(d)));return {ok:true,stateToken:'t2'};};
  assert.deepEqual(JSON.parse(w.eval('JSON.stringify(_procDefaultPeriod())')),{y:2027,m:0},'late December defaults to next January');
  w.eval("poStatus='approved';curMonth=10;curYear=2026;render();");await w.procDraftOpen(false);
  assert.equal($('po-work-year').value,'2027');assert.equal($('po-work-month').value,'0');assert.equal($('po-work-source').selectedOptions[0].textContent.includes('PO-NOV'),true);
  $('po-work-copy').click();$('po-work-reviewed').checked=true;await $('po-work-save').onclick();
  assert.equal(w.eval('curYear'),2027);assert.equal(saves.at(-1).curYear,2027);assert.equal(saves.at(-1).curMonth,0);assert.equal($('ysel').value,'2027');assert.equal($('msel').value,'0');
  assert($('mmeta')&&w.eval('generatePONumber()').startsWith('PO-2027-01-'));
  w.eval("_procWithSession=async f=>f();openMod=()=>{};");await w.doSubmit();assert.equal(submits.length,1);assert.equal(submits[0].year,2027);assert.equal(submits[0].month,0);
  db.push(po('PO-JAN27',2027,0,'SUBMITTED'));years=[];await w.eval('loadPOHistory()');assert(w.eval('poHistoryData').some(x=>x.poId==='PO-JAN27'),'reviewer list includes next January');assert.equal(w.eval('poHistoryData.length'),2);
  // past month: late entry, source follows the chosen month
  w.eval("poStatus='draft';submitAckId='';curYear=2026;curMonth=11;");await w.procDraftOpen(false);$('po-work-year').value='2026';$('po-work-month').value='5';$('po-work-month').onchange();
  assert($('po-work-source').selectedOptions[0].textContent.includes('PO-DEC25'));assert(/過去的月份/.test($('po-work-message').textContent));
  $('po-work-copy').click();$('po-work-reviewed').checked=true;await $('po-work-save').onclick();assert.equal(w.eval('curMonth'),5);const n=submits.length;w.confirm=()=>false;await w.doSubmit();assert.equal(submits.length,n,'late entry asks first');w.confirm=()=>true;await w.doSubmit();assert.equal(submits.length,n+1);assert.equal(submits.at(-1).year,2026);assert.equal(submits.at(-1).month,5);w.eval("poStatus='draft'");
  const T=new Date(2026,11,31).getTime();assert.equal(w.eval("procIsExpired({status:'SUBMITTED',year:2026,month:5,poId:'PO_"+T+"'})"),false,'late entry stays open');assert.equal(w.eval("procIsExpired({status:'SUBMITTED',year:2026,month:10,poId:'PO_"+new Date(2026,10,3).getTime()+"'})"),true,'normal unfinished PO still expires');
  assert.deepEqual([...$('ysel').options].map(o=>o.value),['2024','2025','2026','2027','2028','2029','2030','2031']);
  // restore keeps the year
  await w.procDraftOpen(true);assert.equal($('po-work-year').value,'2026');assert.equal($('po-work-month').value,'5');
  // header pickers
  $('ysel').value='2027';$('ysel').onchange&&$('ysel').onchange();assert.equal(p.errors.length,0,p.errors.join('\n'));
 }finally{p.close();}
 const j=await setup('2027-01-04T12:00:00');try{const {w}=j;
  assert.equal(w.eval('procStateYear({curMonth:11})'),2026,'old December state without a year stays in 2026');assert.equal(w.eval('procStateYear({curMonth:0})'),2027);assert.equal(w.eval('procStateYear({curMonth:0,curYear:2026})'),2026);
  assert.deepEqual(JSON.parse(w.eval('JSON.stringify(_procDefaultPeriod())')),{y:2027,m:0});
 }finally{j.close();}
 console.log('PASS PO year + month: December to next January, history across years, past-month late entry submitted after confirmation, normal expiry kept, restore, old state without a year');
})().catch(e=>{console.error(e);process.exitCode=1;});

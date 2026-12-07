const test=require('node:test');
const assert=require('node:assert/strict');
const S=require('../shared/vrt-log-scan.js');

test('validates printed and Excel dates and times, including Khmer digits and midnight',()=>{
  assert.equal(S.date('០៧/១២/២០២៦'),'2026-12-07');
  assert.equal(S.date('2026-02-30'),'');
  assert.equal(S.date(46363),'2026-12-07');
  assert.equal(S.time(0),'00:00');
  assert.equal(S.time('០៨ : ៤៥'),'08:45');
  assert.equal(S.time('16:60'),'');
  assert.deepEqual(S.period('2026-12-06','week'),['2026-11-30','2026-12-06']);
});

test('maps bilingual headings, carries a date and retains displayed leading zeros',()=>{
  const fields=[{key:'date',alias:S.common.date},{key:'emp',type:'text',alias:S.common.emp},{key:'tin',alias:S.common.tin}];
  const raw=[['日期 Date','工號 Employee ID','入廠時間 Time In'],['2026-12-07',165,'08:20'],['',165,'13:05']];
  const rows=raw.map(row=>row.map(value=>({value,display:value===165?'00165':undefined})));
  assert.deepEqual(S.tableRows(rows,{fields,identities:['emp']}),[
    {date:'2026-12-07',emp:'00165',tin:'08:20'},
    {date:'2026-12-07',emp:'00165',tin:'13:05'}
  ]);
});

test('positions OCR/PDF cells without a placeholder for an empty arrival time',()=>{
  const fields=[{key:'date',alias:S.common.date},{key:'emp',alias:S.common.emp},{key:'name',alias:S.common.name},{key:'tin',alias:S.common.tin},{key:'tout',alias:S.common.tout}];
  const box=(value,x,y,width=40)=>({value,x,y,right:x+width,h:15});
  const lines=S.wordLines([
    box('Date',0,0),box('Employee',150,0,57),box('ID',213,0,15),box('Name',300,0),box('Time In',440,0,48),box('Time Out',580,0,61),
    box('2026-12-07',0,39,84),box('00165',150,39),box('Sample',300,39,45),box('Person',351,39,49),box('08:40',580,39)
  ]);
  assert.deepEqual(S.tableRows(lines,{fields,identities:['emp'],positioned:true}),[
    {date:'2026-12-07',emp:'00165',name:'Sample Person',tin:'',tout:'08:40'}
  ]);
});

test('repeat imports do not create duplicates after an event is edited or deleted',()=>{
  const key=r=>JSON.stringify([r.date,r.unit,r.start,r.end,r.emp]);
  const r={date:'2026-12-07',unit:'05',start:'08:00',end:'09:00',emp:'00165'};
  const rows=[r,{...r,start:'13:00',end:'14:00'},{...r,emp:'00166'}];
  const added=S.plan(rows,[],key,'U-');
  assert.equal(added.length,3);
  assert.deepEqual(S.plan(rows,added,key,'U-'),[]);
  assert.deepEqual(S.plan([r],[{...added[0],end:'09:10'}],key,'U-'),[]);
  assert.deepEqual(S.plan([r],[{id:added[0].id,_del:true}],key,'U-'),[]);
});

test('exact record times preserve minutes and seconds from both paper and Excel',()=>{
  assert.equal(S.time('09:23:18',true),'09:23:18');
  assert.equal(S.time('០៩:២៣:១៨',true),'09:23:18');
  assert.equal(S.time((9*3600+23*60+18)/86400,true),'09:23:18');
  assert.equal(S.time('9:23:18 PM',true),'21:23:18');
  assert.equal(S.time('09:23:00',true),'09:23');
  assert.equal(S.time('09:23:93',true),'');
  assert.equal(S.time('09:23:18'),'09:23');
});

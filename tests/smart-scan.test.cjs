// Smart Scan backend (gas/vrt-smart-scan.gs) and the VRTLogScan client, with Gemini mocked.
const test=require('node:test');
const assert=require('node:assert/strict');

function gasEnv(props,fetchImpl){
  const store={...props},calls=[];
  globalThis.PropertiesService={getScriptProperties:()=>({getProperty:k=>store[k]??null,setProperty:(k,v)=>{store[k]=v;}})};
  globalThis.CacheService={getScriptCache:()=>{const c=globalThis.__cache||(globalThis.__cache={});return{get:k=>c[k]??null,put:(k,v)=>{c[k]=v;}};}};
  globalThis.LockService={getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})};
  globalThis.Utilities={formatDate:()=>'2026-12-12',sleep:()=>{}};
  globalThis.ContentService={MimeType:{JSON:'json'},createTextOutput:t=>({setMimeType:()=>({text:t})})};
  globalThis.UrlFetchApp={fetch:(url,opt)=>{calls.push({url,opt});return fetchImpl(url,opt);}};
  globalThis.console={...console,log:()=>{}};
  delete require.cache[require.resolve('../gas/vrt-smart-scan.gs')];
  return {B:requireGs(),store,calls};
}
function requireGs(){
  const fs=require('fs'),path=require.resolve('../gas/vrt-smart-scan.gs');
  const m={exports:{}};new Function('module','exports',fs.readFileSync(path,'utf8'))(m,m.exports);return m.exports;
}
const reply=(code,obj)=>({getResponseCode:()=>code,getContentText:()=>JSON.stringify(obj)});
const fields=[{key:'d',label:'Date',type:'date'},{key:'z',label:'Zone',options:[['1','Main'],['2','FG']]},
  {key:'t',label:'Temp',type:'number'},{key:'checker',label:'Inspector',type:'text'}];
const img='QUJD';

test('without a key the backend is off and never calls Gemini',()=>{
  const {B,calls}=gasEnv({},()=>{throw Error('no call expected');});
  assert.deepEqual(B.ssHealth_(),{ok:true,version:'1.0.0',mode:'off',ready:false,model:''});
  assert.deepEqual(B.ssExtract_({action:'extract',module:'gc-temperature',mime:'image/jpeg',data:img,fields}),{ok:false,code:'not_configured'});
  assert.equal(calls.length,0);
});

test('mock mode returns empty, all-uncertain rows and is marked as a test',()=>{
  const {B,calls}=gasEnv({SMART_SCAN_MODE:'mock'},()=>{throw Error('no call');});
  const r=B.ssExtract_({module:'gc-temperature',mime:'image/jpeg',data:img,fields});
  assert.equal(r.ok,true);assert.equal(r.mock,true);
  assert.deepEqual(r.rows[0].uncertain,['d','z','t','checker']);
  assert.equal(calls.length,0);
});

test('rejects bad modules, files, oversize payloads and empty schemas',()=>{
  const {B}=gasEnv({SMART_SCAN_MODE:'mock'},()=>null);
  assert.equal(B.ssValidate_({module:'x',mime:'image/jpeg',data:img,fields}).error,'bad_module');
  assert.equal(B.ssValidate_({module:'generic',mime:'text/html',data:img,fields}).error,'bad_mime');
  assert.equal(B.ssValidate_({module:'generic',mime:'image/jpeg',data:'<script>',fields}).error,'bad_data');
  assert.equal(B.ssValidate_({module:'generic',mime:'image/jpeg',data:'A'.repeat(6*1024*1024+1),fields}).error,'too_large');
  assert.equal(B.ssValidate_({module:'generic',mime:'image/jpeg',data:img,fields:[]}).error,'no_fields');
});

test('live call sends the key only in a header, keeps declared keys and drops guesses',()=>{
  const gem={candidates:[{content:{parts:[{text:JSON.stringify({rows:[
    {values:{d:'2026-12-11',z:'1',t:'27.5',checker:'signed',extra:'x'},uncertain:[]},
    {values:{d:'11/12/2026',z:'9',t:'2O',checker:''},uncertain:['checker','nope']},
    {values:{d:'',z:'',t:'',checker:''},uncertain:['d']}
  ],rotation:90,note:'faint'})}]}}]};
  const {B,calls,store}=gasEnv({GEMINI_API_KEY:'k-secret'},()=>reply(200,gem));
  const r=B.ssExtract_({module:'gc-temperature',mime:'image/jpeg',data:img,fields,title:'Temp'});
  assert.equal(r.ok,true);assert.equal(r.mock,false);assert.equal(r.rotation,90);
  assert.equal(r.rows.length,2);
  assert.deepEqual(r.rows[0],{values:{d:'2026-12-11',z:'1',t:'27.5',checker:'signed'},uncertain:[]});
  assert.deepEqual(r.rows[1].values,{d:'',z:'',t:'',checker:''});
  assert.deepEqual(r.rows[1].uncertain.sort(),['checker','d','t','z']);
  assert.ok(!calls[0].url.includes('k-secret'));
  assert.equal(calls[0].opt.headers['x-goog-api-key'],'k-secret');
  assert.match(calls[0].url,/models\/gemini-3\.8-flash:generateContent$/);
  assert.ok(!JSON.stringify(r).includes('k-secret'));
  assert.equal(store['ss_count_2026-12-12'],'1');
});

test('quota, retry on 429/5xx and plain error codes',()=>{
  let n=0;
  const {B,calls}=gasEnv({GEMINI_API_KEY:'k',SMART_SCAN_DAILY_LIMIT:'2'},()=>reply(++n===1?503:429,{}));
  globalThis.__cache={};
  assert.deepEqual(B.ssExtract_({module:'generic',mime:'image/jpeg',data:img,fields}),{ok:false,code:'quota'});
  assert.equal(calls.length,2);
  const r2=B.ssExtract_({module:'generic',mime:'image/jpeg',data:img,fields});
  assert.equal(r2.ok,false);
  assert.deepEqual(B.ssExtract_({module:'generic',mime:'image/jpeg',data:img,fields}),{ok:false,code:'daily_limit'});
});

test('health in live mode checks the model without spending a scan',()=>{
  const {B,store}=gasEnv({GEMINI_API_KEY:'k',GEMINI_MODEL:'gemini-3.6-flash'},url=>
    url.endsWith('/models/gemini-3.6-flash')?reply(200,{supportedGenerationMethods:['generateContent']}):reply(404,{}));
  assert.deepEqual(B.ssHealth_(),{ok:true,version:'1.0.0',mode:'live',ready:true,model:'gemini-3.6-flash',modelOk:true});
  assert.equal(store['ss_count_2026-12-12'],undefined);
  const {B:B2}=gasEnv({GEMINI_API_KEY:'bad'},()=>reply(403,{}));
  assert.equal(B2.ssHealth_().code,'key_rejected');
});

test('client maps rows onto the module fields and marks uncertain keys, mock marks all',async()=>{
  const S=require('../shared/vrt-log-scan.js');
  const opts={fields:[{key:'d',type:'date'},{key:'p',options:[['','—'],['morning','AM']]},{key:'t',type:'number'}]};
  assert.deepEqual(S.smart.fields(opts),[{key:'d',label:'d',type:'date',options:undefined},
    {key:'p',label:'p',type:'option',options:[['morning','AM']]},{key:'t',label:'t',type:'number',options:undefined}]);
  const rows=S.smart.rows({rows:[{values:{d:'2026-12-11',t:'26'},uncertain:['t','x']}]},opts);
  assert.deepEqual(rows,[{d:'2026-12-11',p:'',t:'26'}]);
  assert.deepEqual(rows[0]._uncertain,['t']);
  assert.deepEqual(S.smart.rows({mock:true,rows:[{values:{},uncertain:[]}]},opts)[0]._uncertain,['d','p','t']);
  assert.equal(await S.smart.available(),null,'no endpoint configured means Tesseract only');
  globalThis.VRT_SMART_SCAN_URL='https://evil.example/exec';
  globalThis.fetch=()=>{throw Error('must not call a non-Apps-Script url');};
  assert.equal(await S.smart.available(),null);
  delete globalThis.VRT_SMART_SCAN_URL;
});

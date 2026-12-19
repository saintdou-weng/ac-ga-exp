/* GASExp overview/damage chrome only. The native nodes remain responsible for every action. */
(()=>{
'use strict';
const D=document,H=D.documentElement,kind=H.dataset.gaCompactPresentation,bar=D.getElementById('ga-utilities');
if(!bar||!['home','damage','module'].includes(kind)||new URLSearchParams(location.search).has('qr'))return;
const style=D.createElement('style');style.textContent=`
#ga-utilities{display:flex;align-items:center;gap:4px;max-width:100%;min-width:0;flex-wrap:nowrap;margin:4px 0 6px;padding:2px 3px;overflow:auto;scrollbar-width:thin;overscroll-behavior-x:contain}
#ga-utilities:empty{display:none}
#ga-utilities>*{flex:none;margin:0!important;max-width:none}
#ga-utilities #gas-layout-dock,#ga-utilities .ga-utils-fold{display:flex!important;align-items:center;flex-wrap:nowrap!important;gap:4px;margin:0!important;padding:0!important;min-width:0}
#ga-utilities #gas-layout-dock[hidden],#ga-utilities .ga-utils-fold[hidden],#ga-utilities button[hidden]{display:none!important}
#ga-utilities #vrtRRRow{display:flex!important;margin:0!important;padding:0!important;width:auto!important}
#ga-utilities :is(button,select,summary){box-sizing:border-box!important;white-space:nowrap!important;font:650 .76rem/1.2 system-ui!important;min-height:32px!important;min-width:32px!important;height:auto!important;max-height:none!important;padding:4px 7px!important;margin:0!important;transform:none!important;border-radius:8px!important;letter-spacing:0!important}
#ga-utilities .ga-utils-fold button:not(:disabled){cursor:pointer}
#ga-utilities .ga-utils-fold button:disabled{opacity:.55}
.ga-utilities-forwarded,#vhs-bar:empty{display:none!important}
.ga-mf-fields{display:flex;align-items:center;gap:5px;flex-wrap:wrap;min-width:0}
:is(.compactFilters,.table-header,.frow)>.vrt-gf-head[data-vrt-gf-group="filter"]{display:inline-flex;flex:none;margin:2px 0!important;min-height:0;padding:2px 5px!important;gap:5px}
:is(.compactFilters,.table-header,.frow)>.vrt-gf-head[data-vrt-gf-group="filter"]>button{font-size:.72rem!important;min-height:28px!important;padding:2px 5px!important}
html[data-ga-compact-presentation="module"] #ga-utilities{margin-inline:8px!important}
#ga-damage-info{display:inline-flex;align-items:center;flex:none;max-width:520px}
#ga-damage-info summary{cursor:pointer;display:flex;align-items:center;justify-content:center;list-style:none;padding:4px 7px;border:1px solid #7791a4;background:#edf4fa;color:#183446}
#ga-damage-info summary::-webkit-details-marker{display:none}
#ga-damage-info #damage-online-strip{position:fixed!important;left:10px;right:10px;top:72px;max-width:500px;margin-inline:auto!important;z-index:1100;box-shadow:0 6px 20px #18324735}
#ga-damage-info:not([open]) #damage-online-strip{display:none!important}
html[data-ga-compact-presentation="home"] .vfh[data-vfh-collapsed="1"] .vfh-orbit-tools{display:none!important}
html[data-ga-compact-presentation] #vmBox:has(#vpBtn[data-gas-dock-forwarded]) #vpBtn{display:none!important}
@media(max-width:760px){
 html[data-ga-compact-presentation="module"] :is(.topbar-logo,.topbar-title,.h-title,#ga-header .ga-brand-title){font-size:.91rem!important;line-height:1.25!important}
 html[data-ga-compact-presentation="module"] :is(.topbar-sub,.h-sub){font-size:.71rem!important;line-height:1.24!important}
 html[data-ga-compact-presentation="module"] :is(.topbar>.lang-btn,.topbar .lang-toggle button,.header .lg button,#header .lang-sw button){font-size:.75rem!important;padding:3px 6px!important;min-height:30px!important}
 html[data-ga-compact-presentation="module"] :is(.tabs,.ftabs,#page-tabs,.exp-nav) > :is(button,.tab){font-size:.78rem!important;line-height:1.25!important;min-height:34px!important;padding:4px 7px!important}

 html[data-ga-compact-presentation="home"] .wrap>header.plat{padding:8px 7px!important;margin-bottom:4px!important;gap:5px!important}
 html[data-ga-compact-presentation="home"] .wrap>header.plat h1{font-size:clamp(1rem,5vw,1.28rem)!important;line-height:1.15!important;margin:3px 0!important}
 html[data-ga-compact-presentation="home"] .wrap>header.plat .logo-tag,html[data-ga-compact-presentation="home"] .wrap>header.plat .h-sub{font-size:.72rem!important;line-height:1.35!important;letter-spacing:normal!important}
 html[data-ga-compact-presentation="home"] .wrap>header.plat .h-actions{gap:4px!important}
 html[data-ga-compact-presentation="home"] .wrap>header.plat .h-actions :is(.pbtn,.ga-lang button){font-size:.76rem!important;min-height:33px!important;letter-spacing:0!important;padding:4px 7px!important}
 html[data-ga-compact-presentation="home"] .grid[data-gas-home-grid] .card :is(.card-desc,.card-flow,.card-en){font-size:.76rem!important;line-height:1.38!important;letter-spacing:normal!important}
 html[data-ga-compact-presentation="home"] .grid[data-gas-home-grid] .card .card-name{font-size:1.03rem!important;line-height:1.2!important}
 html[data-ga-compact-presentation="home"] .grid[data-gas-home-grid] .card{padding:9px 8px!important;min-width:0}
 html[data-ga-compact-presentation="home"] .grid[data-gas-home-grid] .card-ico{font-size:1.22rem!important;max-width:42px;max-height:42px}
 html[data-ga-compact-presentation="damage"] .wrap>.tabs{padding:2px 0!important;gap:4px!important;min-height:0!important}
 html[data-ga-compact-presentation="damage"] .wrap>.tabs>button{min-height:35px!important;font-size:.78rem!important;padding:4px 7px!important;line-height:1.25!important;white-space:nowrap}
 html[data-ga-compact-presentation="damage"] .periodCard{padding:5px!important;margin:4px 0 6px!important}
 html[data-ga-compact-presentation="damage"] .periodCard :is(.periodModes,.periodNav,.viewToggle) :is(button,select){font-size:.76rem!important;min-height:32px!important;height:auto!important;padding:4px 5px!important;line-height:1.25!important}
 html[data-ga-compact-presentation="damage"] #p-records .compactFilters :is(select,input){font-size:.78rem!important;min-height:32px!important;padding:4px 6px!important}
}
@media print{#ga-utilities{display:none!important}}
`;D.head.append(style);
const Df=D.createElement('div');Df.className='ga-utils-fold';Df.hidden=true;
const callbacks=[];let pending=false;
function move(child,parent){if(child&&child.parentElement!==parent)parent.append(child);}
if(kind!=='home')mountFoldButtons();
function mountFoldButtons(){
bar.append(Df);
for(const key of ['allOpen','allClose']){
const b=D.createElement('button');b.type='button';b.className='btn';b.onclick=()=>activeFold()?.querySelector('[data-vrt-gf-button="'+key+'"]:not(:disabled)')?.click();Df.append(b);callbacks.push([key,b]);
}
}
function activeFold(){
 if(kind==='damage')return D.querySelector('.pane.on > .vrt-gf-global');
 const active=[...D.querySelectorAll('[data-vrt-fold-root] > .vrt-gf-global')].filter(n=>n.parentElement.getClientRects().length);
 return active.length===1?active[0]:null;
}
function sync(){
 pending=false;
 if(kind==='home'){
   const report=D.getElementById('vrtRRRow');if(report)move(report,bar);
   const old=D.getElementById('vhs-bar');
   for(const node of [...(old?.children||[])])if(node.matches('button,select'))move(node,bar);
 }else{
   const active=activeFold();
   for(const old of D.querySelectorAll('[data-vrt-fold-root] > .vrt-gf-global'))old.classList.toggle('ga-utilities-forwarded',old===active);
   const hidden=!active;if(Df.hidden!==hidden)Df.hidden=hidden;
   for(const [key,b] of callbacks){const src=active?.querySelector('[data-vrt-gf-button="'+key+'"]');if(src){if(b.textContent!==src.textContent)b.textContent=src.textContent;if(b.disabled!==src.disabled)b.disabled=src.disabled;}}
   const src=kind==='damage'?D.getElementById('damage-online-strip'):null;if(src){
     let info=D.getElementById('ga-damage-info');
     if(!info){info=D.createElement('details');info.id='ga-damage-info';info.append(D.createElement('summary'));bar.append(info);}
     const label=src.querySelector('b')?.textContent||'ℹ Workflow',sum=info.firstElementChild;
     if(sum.textContent!==label)sum.textContent=label;
     move(src,info);
   }
 }
}
const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(sync)}};
new MutationObserver(schedule).observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','disabled']});
schedule();
if(kind==='damage')D.addEventListener('click',ev=>{const info=D.getElementById('ga-damage-info');if(info?.open&&!info.contains(ev.target))info.open=false;});
})();

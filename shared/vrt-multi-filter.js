/* VRT shared multi-select filter (D58).
   Turns a native <select multiple> into the PSJHR-style collapsible picker: search, select shown,
   clear, selected count, phone-friendly. The native select stays the source of truth: pages keep
   reading selectedOptions and listening for 'change', so their filter logic does not change.
   Empty selection = no limit. Options rebuilt by the page keep the choices that still exist. */
(function (g) {
  'use strict';
  const d = g.document;
  if (!d || g.VRTMulti) return;
  const lang = () => { try { return (d.documentElement.lang || '').toLowerCase().startsWith('km') ? 'km' : (localStorage.getItem('lang') || localStorage.getItem('vrt_lang') || '').startsWith('en') ? 'en' : 'zh'; } catch (e) { return 'zh'; } };
  const T = (zh, en, km) => ({zh, en, km: km || en})[lang()];
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const css = '.vrt-mf{position:relative;display:inline-block;min-width:120px;max-width:100%;font:inherit;font-size:12px;vertical-align:middle}' +
    '.vrt-mf>summary{list-style:none;cursor:pointer;border:1px solid #cbd5e1;border-radius:8px;padding:6px 26px 6px 9px;background:#fff;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:32px;box-sizing:border-box;position:relative}' +
    '.vrt-mf>summary::-webkit-details-marker{display:none}.vrt-mf>summary:after{content:"▾";position:absolute;right:9px;top:50%;transform:translateY(-50%);color:#64748b}' +
    '.vrt-mf[open]>summary{border-color:#0f766e;box-shadow:0 0 0 2px rgba(15,118,110,.15)}.vrt-mf.on>summary{background:#ecfdf5;border-color:#0f766e;color:#065f46;font-weight:600}' +
    '.vrt-mf-pop{position:absolute;z-index:60;left:0;top:calc(100% + 4px);width:max(100%,240px);max-width:min(92vw,360px);background:#fff;color:#0f172a;border:1px solid #cbd5e1;border-radius:10px;box-shadow:0 10px 30px rgba(15,23,42,.18);padding:8px;box-sizing:border-box}' +
    '.vrt-mf-pop input[type=search]{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:7px;padding:7px 8px;font:inherit;margin-bottom:6px}' +
    '.vrt-mf-act{display:flex;gap:6px;justify-content:space-between;align-items:center;margin-bottom:6px}.vrt-mf-act button{border:1px solid #cbd5e1;background:#f8fafc;border-radius:7px;padding:5px 9px;font:inherit;cursor:pointer;min-height:30px}' +
    '.vrt-mf-act [data-done]{background:#0f766e;color:#fff;border-color:#0f766e}.vrt-mf-act span{color:#475569}.vrt-mf-list{max-height:min(46vh,280px);overflow:auto;display:grid;gap:2px}' +
    '.vrt-mf-list label{display:flex;gap:8px;align-items:center;padding:6px 4px;border-radius:6px;cursor:pointer;min-height:30px}.vrt-mf-list label:hover{background:#f1f5f9}' +
    '.vrt-mf-list input[type=checkbox]{appearance:auto!important;-webkit-appearance:checkbox!important;display:inline-block!important;visibility:visible!important;opacity:1!important;position:static!important;width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;flex:0 0 18px!important;margin:0!important;accent-color:#0f766e;pointer-events:auto!important}.vrt-mf-list label:has(input:checked){background:#e0f2ef;color:#115e59;font-weight:600}.vrt-mf-empty{color:#64748b;padding:8px 4px}' +
    '.vrt-mf-pop[popover]{position:fixed!important;inset:auto;margin:0!important;max-width:calc(100vw - 16px)!important;box-sizing:border-box;overflow:auto;overscroll-behavior:contain;z-index:2147483000!important}.vrt-mf-pop[popover]:popover-open{display:block}.vrt-mf-pop .vrt-mf-list{min-height:0;overscroll-behavior:contain}.vrt-mf-pop .vrt-mf-act{flex-wrap:wrap}.vrt-mf-pop .vrt-mf-list label{overflow-wrap:anywhere}.vrt-mf-pop input[type=search]{min-width:0!important}' +
    '@media (max-width:640px){.vrt-mf-pop{max-width:calc(100vw - 16px)!important}.vrt-mf{flex:1 1 125px;min-width:100px;max-width:100%}.vrt-mf>summary{min-height:36px;padding:7px 24px 7px 8px}.vrt-mf-pop .vrt-mf-act button{max-width:100%;white-space:normal}}' +
    '.vrt-mf-src{position:absolute!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none!important;overflow:hidden!important}';
  function style() { if (d.getElementById('vrt-mf-css')) return; const s = d.createElement('style'); s.id = 'vrt-mf-css'; s.textContent = css; d.head.append(s); }

  let last = null;
  function enhance(sel, opts) {
    if (!sel || sel.dataset.vrtMf || !sel.multiple) return null;
    opts = opts || {};
    style();
    sel.dataset.vrtMf = '1';
    const allOpt = Array.from(sel.options).find(o => o.value === '');
    const label = opts.label || sel.getAttribute('data-label') || (allOpt && allOpt.textContent.trim()) || sel.getAttribute('aria-label') || T('全部', 'All');
    const box = d.createElement('details'); box.className = 'vrt-mf';
    box.innerHTML = '<summary></summary><div class="vrt-mf-pop"><input type="search" autocomplete="off"><div class="vrt-mf-act"><button type="button" data-all></button><span data-n></span><button type="button" data-clear></button><button type="button" data-done></button></div><div class="vrt-mf-list" role="group"></div></div>';
    sel.classList.add('vrt-mf-src'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    sel.after(box);
    const sum = box.querySelector('summary'), q = box.querySelector('input'), list = box.querySelector('.vrt-mf-list'), n = box.querySelector('[data-n]');
    const pop=box.querySelector('.vrt-mf-pop');
    const topLayer=typeof pop.showPopover==='function';
    if(topLayer)pop.setAttribute('popover','manual');
    function position(allowScroll=false){
      if(!box.open||!box.isConnected)return;
      let r=sum.getBoundingClientRect();
      const vw=d.documentElement.clientWidth,vh=d.documentElement.clientHeight;
      const vv=g.visualViewport, bottom=vv?Math.min(vh,vv.offsetTop+vv.height):vh;
      const right=vv?Math.min(vw,vv.offsetLeft+vv.width):vw;
      const leftBound=(vv?vv.offsetLeft:0)+8;
      if(allowScroll&&bottom-r.bottom<180){sum.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});r=sum.getBoundingClientRect();}
      const width=Math.max(0,Math.min(Math.max(r.width,240),360,right-leftBound-8));
      const left=Math.max(leftBound,Math.min(r.left,right-width-8));
      const above=Math.max(0,r.top-(vv?vv.offsetTop:0)-12);const below=Math.max(0,bottom-r.bottom-12);const useAbove=topLayer&&below<170&&above>below;const space=useAbove?above:below;const top=useAbove?Math.max((vv?vv.offsetTop:0)+8,r.top-Math.min(410,space)-4):r.bottom+4;
      if(topLayer){pop.style.setProperty('left',left+'px','important');pop.style.setProperty('top',top+'px','important');pop.style.setProperty('bottom','auto','important');pop.style.setProperty('right','auto','important');}
      else {pop.style.setProperty('left',(left-r.left)+'px','important');pop.style.setProperty('top','calc(100% + 4px)','important');pop.style.setProperty('bottom','auto','important');pop.style.setProperty('right','auto','important');}
      pop.style.setProperty('width',width+'px','important');
      pop.style.setProperty('max-height',Math.max(0,space)+'px','important');
      list.style.maxHeight=Math.max(0,Math.min(280,space-130))+'px';
    }
    box._vrtMfPosition=position;
    box.querySelector('[data-all]').textContent = T('全選顯示', 'Select shown', 'ជ្រើសទាំងអស់');
    box.querySelector('[data-clear]').textContent = T('清除', 'Clear', 'សម្អាត');
    const done=box.querySelector('[data-done]');done.textContent=T('完成','Done','រួចរាល់');done.onclick=()=>{last=null;box.open=false;if(topLayer&&pop.matches(':popover-open'))pop.hidePopover();};
    q.placeholder = T('搜尋…', 'Search…', 'ស្វែងរក…');
    const real = () => Array.from(sel.options).filter(o => o.value !== '' && !o.disabled);
    function head() {
      const items = real(), chosen = items.filter(o => o.selected);
      // A selected "All" option means no limit; keep it unselected so pages read [] for "all".
      if (allOpt && allOpt.selected) allOpt.selected = false;
      const name = opts.name || label.replace(/全部|\bAll\b/gi, '').replace(/\s+/g, ' ').trim() || T('已選', 'Selected');
      sum.textContent = !chosen.length ? label : chosen.length === 1 ? chosen[0].textContent.trim() : name + ' · ' + chosen.length;
      box.classList.toggle('on', chosen.length > 0);
      sum.title = chosen.map(o => o.textContent.trim()).join(', ');
      n.textContent = chosen.length ? T('已選 ' + chosen.length, chosen.length + ' selected', 'បានជ្រើស ' + chosen.length) : T('不限', 'Any', 'ទាំងអស់');
      // Keep the open list where it is (no rebuild, no scroll jump): only sync the ticks.
      const on = new Set(chosen.map(o => o.value));
      list.querySelectorAll('input[type=checkbox]').forEach(c => { c.checked = on.has(c.value); });
    }
    function paint() {
      const items = real();
      const term = q.value.trim().toLowerCase();
      const shown = items.filter(o => !term || o.textContent.toLowerCase().includes(term) || o.value.toLowerCase().includes(term));
      list.innerHTML = shown.length ? shown.map(o => '<label><input type="checkbox" value="' + esc(o.value) + '"><span>' + esc(o.textContent.trim()) + '</span></label>').join('')
        : '<div class="vrt-mf-empty">' + esc(items.length ? T('沒有符合的選項', 'No match', 'គ្មាន') : T('沒有資料', 'No data', 'គ្មានទិន្នន័យ')) + '</div>';
      head();
    }
    // Pages that redraw their whole filter bar on change: a select with data-vrt-key reopens where it was.
    function fire() { head(); if (sel.dataset.vrtKey) last = {key: sel.dataset.vrtKey, term: q.value, top: list.scrollTop, at: Date.now()}; sel.dispatchEvent(new Event('change', {bubbles: true})); }
    list.addEventListener('change', e => {
      const o = real().find(x => x.value === e.target.value); if (!o) return;
      o.selected = e.target.checked; fire();
    });
    box.querySelector('[data-all]').onclick = () => {
      const term = q.value.trim().toLowerCase();
      real().forEach(o => { if (!term || o.textContent.toLowerCase().includes(term) || o.value.toLowerCase().includes(term)) o.selected = true; });
      fire();
    };
    box.querySelector('[data-clear]').onclick = () => { real().forEach(o => { o.selected = false; }); q.value = ''; fire(); };
    q.addEventListener('input', paint);
    box.addEventListener('toggle', () => {
      if(box.open){d.querySelectorAll('details.vrt-mf[open]').forEach(b=>{if(b!==box)b.open=false;});paint();position(true);if(topLayer&&!pop.matches(':popover-open'))pop.showPopover();position();if(g.matchMedia&&!g.matchMedia('(pointer:coarse)').matches)q.focus({preventScroll:true});}
      else if(topLayer&&pop.matches(':popover-open'))pop.hidePopover();
    });
    // The page may rebuild options or set selections in code; repaint without firing change.
    new MutationObserver(ms => { if (ms.some(m => m.type === 'childList')) paint(); else head(); }).observe(sel, {childList: true, subtree: true, attributes: true, attributeFilter: ['selected']});
    sel.addEventListener('change', () => head());
    sel._vrtMfRepaint = paint;
    paint();
    if (sel.dataset.vrtKey && last && last.key === sel.dataset.vrtKey && Date.now() - last.at < 2000) {
      const keep = last; last = null; q.value = keep.term; box.open = true; paint(); list.scrollTop = keep.top;
    }
    return {box, refresh: paint, values: () => real().filter(o => o.selected).map(o => o.value)};
  }
  d.addEventListener('click', e => { d.querySelectorAll('details.vrt-mf[open]').forEach(b => { if (!b.contains(e.target)) b.open = false; }); });
  d.addEventListener('keydown', e => { if (e.key === 'Escape') d.querySelectorAll('details.vrt-mf[open]').forEach(b => { b.open = false; }); });

  let pendingFrame=0;
  function reposition(){if(pendingFrame)return;pendingFrame=g.requestAnimationFrame(()=>{pendingFrame=0;d.querySelectorAll('details.vrt-mf[open]').forEach(b=>b._vrtMfPosition&&b._vrtMfPosition());});}
  g.addEventListener('scroll',reposition,true);g.addEventListener('resize',reposition);
  if(g.visualViewport){g.visualViewport.addEventListener('resize',reposition);g.visualViewport.addEventListener('scroll',reposition);}
  /* Enhance matching selects now and whenever the page adds new ones. */
  function auto(selector) {
    selector = selector || 'select[multiple][data-vrt-multi]';
    const run = root => (root.querySelectorAll ? root.querySelectorAll(selector) : []).forEach(s => enhance(s));
    const go = () => {
      run(d);
      new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(nd => { if (nd.nodeType === 1) { if (nd.matches && nd.matches(selector)) enhance(nd); run(nd); } })))
        .observe(d.body, {childList: true, subtree: true});
    };
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go, {once: true}); else go();
  }
  /* Reads the chosen values of a select (multi or single) as an array; [] means all. */
  function values(sel) { if (typeof sel === 'string') sel = d.getElementById(sel); return sel ? Array.from(sel.selectedOptions || []).map(o => o.value).filter(v => v !== '') : []; }
  /* Keeps choices that still exist after the page refills a select's options. */
  function refill(sel, options, keepFirst) {
    if (typeof sel === 'string') sel = d.getElementById(sel); if (!sel) return;
    const cur = new Set(values(sel)), head = keepFirst && sel.options[0] ? sel.options[0].cloneNode(true) : null;
    sel.innerHTML = ''; if (head) { head.selected = false; sel.append(head); }
    options.forEach(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; const el = new Option(t, v); el.selected = cur.has(String(v)); sel.append(el); });
    if (sel._vrtMfRepaint) sel._vrtMfRepaint();
  }
  /* 2026-12-18 篩選面板可展開／收起（Paul：多篩選的要可以展開收起）。
     一個區塊裡有 3 個以上多選篩選 → 在區塊最上面加一條「篩選」列，點一下收起／展開。
     收起時這條列直接寫出目前選了什麼（沒選就寫「全部」）。每頁、每個區塊各自記住開或關。
     只是顯示偏好：不改任何篩選值、不寫任何資料。區塊裡有表格／圖表的不動（避免把內容一起藏掉）。 */
  const FF_KEY = 'vrt_filter_fold_v1:';
  const ffCss = '.vrt-ff-bar{grid-column:1/-1;display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;min-height:36px;padding:6px 10px;margin:0 0 4px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;color:#0f172a;font:inherit;font-size:12px;text-align:left;cursor:pointer;touch-action:manipulation}' +
    '.vrt-ff-bar b{white-space:nowrap}.vrt-ff-bar .vrt-ff-sum{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#475569}.vrt-ff-bar .vrt-ff-sum.on{color:#065f46;font-weight:600}' +
    '.vrt-ff-bar .vrt-ff-act{white-space:nowrap;color:#0f766e;font-weight:600}.vrt-ff-bar:focus-visible{outline:2px solid #0f766e;outline-offset:2px}' +
    '.vrt-ff-closed>:not(.vrt-ff-bar):not([data-vrt-ff-keep]){display:none!important}.vrt-ff-closed>[data-vrt-ff-keep]{margin-top:4px}.vrt-ff-closed{padding-bottom:0!important;min-height:0!important}.vrt-ff-closed>.vrt-ff-bar{margin:0}';
  const isPhone = () => !!(g.matchMedia && g.matchMedia('(max-width:760px)').matches);
  function ffRead(k) { try { const v = localStorage.getItem(FF_KEY + k); return v == null ? null : v === '1'; } catch (e) { return null; } }
  function ffSave(k, closed) { try { localStorage.setItem(FF_KEY + k, closed ? '1' : '0'); } catch (e) {} }
  function ffName(sel) {
    const lab = sel.closest('label'); const sp = lab && lab.querySelector('span');
    const t = (sp && sp.textContent) || sel.getAttribute('data-label') || sel.getAttribute('aria-label') || (sel.options[0] && sel.options[0].value === '' ? sel.options[0].textContent : '') || '';
    return t.replace(/全部\s*\/?\s*|\bAll\b/gi, '').replace(/\s+/g, ' ').trim();
  }
  /* 單選下拉、勾選框式的分類（PSJHR、PSJGAS 用的那種）也算篩選；只用在頁面自己標了 data-vrt-filter-fold 的區塊。 */
  function ffCount(panel) {
    let n = 0;
    panel.querySelectorAll('select').forEach(s => { if (!s.closest('[data-vrt-ff-keep]')) n++; });
    panel.querySelectorAll('details:not(.vrt-mf)').forEach(dt => { if (dt.querySelector('input[type=checkbox],input[type=radio]')) n++; });
    return n;
  }
  function ffClean(t) { return String(t || '').replace(/[:：·]\s*(全部|ALL|All|ទាំងអស់)?\s*[\d,]*\s*$/, '').replace(/\s+/g, ' ').trim(); }
  function ffSummaryWide(panel) {
    const parts = [];
    panel.querySelectorAll('select').forEach(sel => {
      if (sel.closest('[data-vrt-ff-keep]')) return;
      const ch = Array.from(sel.selectedOptions || []).filter(o => o.value !== '');
      if (!ch.length) return;
      const first = sel.options[0] && sel.options[0].value === '' ? sel.options[0].textContent : '';
      const nm = sel.multiple ? ffName(sel).split(' / ')[0] : ffClean(first || sel.getAttribute('aria-label') || '');
      parts.push((nm ? nm + '：' : '') + (ch.length <= 2 ? ch.map(o => o.textContent.trim()).join('、') : ch.length + ' ' + T('項', 'items', 'ធាតុ')));
    });
    panel.querySelectorAll('details:not(.vrt-mf)').forEach(dt => {
      const on = Array.from(dt.querySelectorAll('input[type=checkbox]:checked,input[type=radio]:checked'));
      if (!on.length) return;
      const sm = dt.querySelector('summary'), nm = ffClean(sm ? sm.textContent : '');
      const txt = i => ((i.closest('label') || {}).textContent || i.value || '').replace(/\s*·\s*\d[\d,]*\s*$/, '').replace(/\s*\(\d[\d,]*\)\s*$/, '').trim();
      parts.push((nm ? nm + '：' : '') + (on.length <= 2 ? on.map(txt).join('、') : on.length + ' ' + T('項', 'items', 'ធាតុ')));
    });
    return parts;
  }
  function ffSummary(panel) {
    if (panel.hasAttribute('data-vrt-filter-fold')) return ffSummaryWide(panel);
    const parts = [];
    panel.querySelectorAll('select[multiple]').forEach(sel => {
      const ch = Array.from(sel.selectedOptions || []).filter(o => o.value !== '');
      if (!ch.length) return;
      const nm = ffName(sel).split(' / ')[0];
      parts.push((nm ? nm + '：' : '') + (ch.length <= 2 ? ch.map(o => o.textContent.trim()).join('、') : ch.length + ' ' + T('項', 'items', 'ធាតុ')));
    });
    return parts;
  }
  function ffPaint(panel) {
    const bar = panel._vrtFfBar; if (!bar) return;
    const closed = panel.classList.contains('vrt-ff-closed'), parts = ffSummary(panel);
    bar.setAttribute('aria-expanded', String(!closed));
    bar.innerHTML = '<b>' + (closed ? '▸' : '▾') + ' 🔎 ' + esc(T('篩選', 'Filters', 'តម្រង')) + (parts.length ? ' (' + parts.length + ')' : '') + '</b>' +
      '<span class="vrt-ff-sum' + (parts.length ? ' on' : '') + '">' + esc(parts.length ? parts.join(' · ') : T('全部（未篩選）', 'All (no filter)', 'ទាំងអស់')) + '</span>' +
      '<span class="vrt-ff-act">' + esc(closed ? T('展開', 'Expand', 'បើក') : T('收起', 'Collapse', 'បិទ')) + '</span>';
  }
  let ffQueued = false;
  function ffScan() {
    ffQueued = false;
    const boxes = Array.from(d.querySelectorAll('details.vrt-mf'));
    const panels = new Set();
    boxes.forEach(b => {
      let p = b.parentElement;
      while (p && p !== d.body) {
        if (p.querySelectorAll('details.vrt-mf').length >= 3) break;
        p = p.parentElement;
      }
      if (!p || p === d.body || p.matches('main,#main,#app,#page,.sec,section,dialog,[role=dialog],[data-vrt-no-filter-fold]')) return;
      if (p.querySelector('table,canvas,.kpi,.kpis,.kpi-strip,.card')) return;
      panels.add(p);
    });
    d.querySelectorAll('[data-vrt-filter-fold]').forEach(p => {
      if (p.querySelector('table,canvas')) return;
      if (ffCount(p) < 3) { if (p._vrtFfBar) { p._vrtFfBar.remove(); p.classList.remove('vrt-ff-closed'); } return; }
      p.querySelectorAll(':scope>input:not([type]),:scope>input[type=text],:scope>input[type=search]').forEach(i => i.setAttribute('data-vrt-ff-keep', ''));
      panels.add(p);
    });
    panels.forEach(panel => {
      if (!panel._vrtFfKey) {
        const own = panel.getAttribute('data-vrt-filter-fold') || panel.id || '';
        const host = panel.parentElement && panel.parentElement.closest('[id]'), cls = Array.from(panel.classList).filter(c => !/^vrt-ff/.test(c)).join('.');
        const same = Array.from((host || d).querySelectorAll(panel.tagName + (cls ? '.' + cls.split('.').map(c => (g.CSS && CSS.escape ? CSS.escape(c) : c)).join('.') : ''))).indexOf(panel);
        panel._vrtFfKey = location.pathname + '|' + (own || ((host && host.id) || 'root') + ':' + cls + ':' + Math.max(0, same));
        const saved = ffRead(panel._vrtFfKey);
        panel.classList.toggle('vrt-ff-closed', saved == null ? isPhone() : saved);
        panel.addEventListener('change', () => ffPaint(panel));
      }
      let bar = panel._vrtFfBar;
      if (!bar || bar.parentElement !== panel || panel.firstElementChild !== bar) {
        if (!bar) {
          bar = d.createElement('button'); bar.type = 'button'; bar.className = 'vrt-ff-bar';
          bar.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const c = !panel.classList.contains('vrt-ff-closed'); panel.classList.toggle('vrt-ff-closed', c); ffSave(panel._vrtFfKey, c); ffPaint(panel); });
          panel._vrtFfBar = bar;
        }
        panel.prepend(bar);
      }
      ffPaint(panel);
    });
  }
  function ffSchedule() { if (ffQueued) return; ffQueued = true; (g.requestAnimationFrame || setTimeout)(ffScan); }
  function ffBoot() {
    if (!d.getElementById('vrt-ff-css')) { const s = d.createElement('style'); s.id = 'vrt-ff-css'; s.textContent = ffCss; d.head.append(s); }
    new MutationObserver(ms => { if (ms.some(m => !(m.target.closest && m.target.closest('.vrt-ff-bar')) && Array.from(m.addedNodes).some(n => n.nodeType === 1 && !(n.classList && n.classList.contains('vrt-ff-bar'))))) ffSchedule(); }).observe(d.body, {childList: true, subtree: true});
    d.addEventListener('change', ffSchedule, true);
    ffSchedule();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ffBoot, {once: true}); else ffBoot();
  g.VRTMulti = {enhance, auto, values, refill, foldPanels: ffSchedule};
})(typeof window !== 'undefined' ? window : globalThis);

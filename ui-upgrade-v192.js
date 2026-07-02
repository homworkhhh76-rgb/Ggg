/* v190 UI behavior: safe desktop sidebar, Font Awesome icons, non-blocking loaders */
(function(){
  'use strict';
  const DESKTOP = '(min-width: 992px)';
  const mq = window.matchMedia(DESKTOP);
  const groupMeta = {
    main:{label:'الرئيسية', icon:'fa-house'},
    billing:{label:'مالية', icon:'fa-file-invoice-dollar'},
    sales:{label:'مبيعات', icon:'fa-chart-line'},
    products:{label:'أصناف', icon:'fa-table-cells-large'},
    purchases:{label:'مشتريات', icon:'fa-cart-shopping'},
    users:{label:'أطراف', icon:'fa-users'},
    reports:{label:'تقارير', icon:'fa-chart-bar'},
    settings:{label:'إعدادات', icon:'fa-gear'}
  };
  const pageIcon = {
    dashboard:'fa-gauge-high', branches:'fa-store', invoices:'fa-file-invoice', accounts:'fa-wallet', vouchers:'fa-receipt', coupons:'fa-ticket', invoicePaymentSettings:'fa-credit-card', expenses:'fa-money-bill-wave', cashier:'fa-cash-register', products:'fa-boxes-stacked', categories:'fa-table-cells-large', units:'fa-ruler-combined', manufacturing:'fa-industry', inventory:'fa-clipboard-list', warehouse:'fa-warehouse', barcodeLabels:'fa-barcode', productOffers:'fa-gift', purchaseEntry:'fa-cart-plus', purchases:'fa-cart-shopping', purchaseReference:'fa-book', purchaseData:'fa-file-export', loyaltyPoints:'fa-star', customers:'fa-users', employees:'fa-id-card-clip', representatives:'fa-truck-fast', workers:'fa-helmet-safety', suppliers:'fa-user-tag', analytics:'fa-chart-pie', finance:'fa-chart-line', settings:'fa-gear', menuSettings:'fa-bars-staggered', taxSettings:'fa-percent', printSettings:'fa-print', backup:'fa-download', notifications:'fa-bell'
  };
  function ready(fn){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn,{once:true}):fn();}
  function addFontAwesome(){}
  function setIcon(holder, icon){
    if(!holder) return;
    holder.innerHTML = '<i class="fa-solid '+icon+'" aria-hidden="true"></i>';
  }
  function normalizeText(el, txt){
    if(!el) return;
    const spans=[...el.children].filter(x=>!x.classList.contains('nav-ico')&&!x.classList.contains('sub-svg-ico')&&!x.classList.contains('chev'));
    if(spans[0]) spans[0].textContent=txt;
  }
  function prepareSidebar(){
    const sidebar=document.getElementById('sidebar');
    if(!sidebar || sidebar.dataset.ctPrepared==='1') return;
    sidebar.dataset.ctPrepared='1';
    sidebar.classList.add('ct-sidebar');
    const close=document.getElementById('closeSide');
    if(close){ close.setAttribute('title','فتح / طي القائمة'); close.setAttribute('aria-label','فتح / طي القائمة'); close.innerHTML=''; }
    document.querySelectorAll('.side-group').forEach(group=>{
      const key=group.getAttribute('data-side-group');
      const meta=groupMeta[key] || {label:(group.querySelector('.side-group-toggle span:not(.nav-ico):not(.chev)')?.textContent||'قسم').trim().split(/\s+/)[0], icon:'fa-circle'};
      const btn=group.querySelector('.side-group-toggle');
      group.dataset.ctLabel=meta.label;
      if(btn){ normalizeText(btn, meta.label); setIcon(btn.querySelector('.nav-ico'), meta.icon); }
    });
    document.querySelectorAll('.side-sub a.nav-link, .side-links>a.nav-link').forEach(a=>{
      const pg=a.getAttribute('data-page') || '';
      const icon=pageIcon[pg] || (((a.getAttribute('href')||'').includes('supplier')) ? 'fa-user-tag' : 'fa-circle');
      const ico=a.querySelector('.sub-svg-ico,.nav-ico');
      setIcon(ico,icon);
      const txt=a.querySelector('span:not(.sub-svg-ico):not(.nav-ico)');
      if(txt && !mq.matches){/* keep original mobile */}
    });
    const notif=document.querySelector('.side-links>a.nav-link[data-page="notifications"]');
    if(notif){ normalizeText(notif,'تنبيهات'); setIcon(notif.querySelector('.nav-ico'),'fa-bell'); }
    const install=document.querySelector('.install-app-footer-btn');
    if(install){ normalizeText(install,'تثبيت'); setIcon(install.querySelector('.nav-ico'),'fa-download'); }
    document.querySelectorAll('a.nav-link[data-page]').forEach(a=>{
      const pg=a.getAttribute('data-page')||'';
      const icon=pageIcon[pg];
      if(icon) setIcon(a.querySelector('.nav-ico,.sub-svg-ico'), icon);
    });
    const menuBtn=document.getElementById('menuBtn');
    if(menuBtn){ menuBtn.setAttribute('title','فتح / طي القائمة'); }
  }
  function setSidebarOpen(open){
    const side=document.getElementById('sidebar');
    document.body.classList.toggle('ct-sidebar-open', !!open);
    document.body.classList.toggle('sidebar-open', !!open);
    if(side) side.classList.toggle('expanded', !!open);
  }
  function setDesktopState(){
    const on=mq.matches;
    document.body.classList.toggle('ct-desktop-sidebar',on);
    if(on){
      setSidebarOpen(false);
      const side=document.getElementById('sidebar');
      const overlay=document.getElementById('sideOverlay');
      side&&side.classList.remove('show');
      overlay&&overlay.classList.remove('show');
    }else{
      document.body.classList.remove('ct-sidebar-open','sidebar-open','ct-desktop-sidebar');
      const side=document.getElementById('sidebar');
      side&&side.classList.remove('expanded');
    }
  }
  function openSidebar(group){
    if(!mq.matches) return;
    setSidebarOpen(true);
    if(group){
      document.querySelectorAll('.side-group.open').forEach(g=>{if(g!==group)g.classList.remove('open')});
      group.classList.add('open','active');
    }
  }
  function closeSidebar(){ if(mq.matches) setSidebarOpen(false); }
  function toggleSidebar(){ if(!mq.matches) return; setSidebarOpen(!document.body.classList.contains('ct-sidebar-open')); }
  function bindSidebar(){
    document.addEventListener('click',function(e){
      if(!mq.matches) return;
      const close=e.target.closest('#closeSide,#menuBtn');
      if(close){ e.preventDefault(); e.stopImmediatePropagation(); toggleSidebar(); return; }
      const groupBtn=e.target.closest('.side-group-toggle');
      if(groupBtn){
        const group=groupBtn.closest('.side-group');
        e.preventDefault(); e.stopImmediatePropagation();
        if(!document.body.classList.contains('ct-sidebar-open')){ openSidebar(group); return; }
        group.classList.toggle('open');
        group.classList.add('active');
        return;
      }
      const collapsedLink=e.target.closest('.side-links>a.nav-link');
      if(collapsedLink && !document.body.classList.contains('ct-sidebar-open')){
        e.preventDefault();
        e.stopImmediatePropagation();
        openSidebar();
        return;
      }
    },true);
  }
  function markActiveGroup(){
    const path=(location.pathname.split('/').pop()||'dashboard.html').toLowerCase();
    document.querySelectorAll('.side-group').forEach(g=>g.classList.remove('active'));
    document.querySelectorAll('.side-group a[href]').forEach(a=>{
      const href=(a.getAttribute('href')||'').split('?')[0].toLowerCase();
      if(href && href===path){ const g=a.closest('.side-group'); if(g){g.classList.add('active'); g.classList.add('open');}}
    });
  }
  function nonBlockingButtons(){
    document.addEventListener('click',function(e){
      const b=e.target.closest('button');
      if(!b || b.disabled || b.classList.contains('icon-btn') || b.closest('.side-links')) return;
      const txt=(b.textContent||'').trim();
      const action=(b.dataset.action||'').toLowerCase();
      if(/حفظ|إضافة|تصدير|طباعة|دخول|بيع/.test(txt) || /save|add|export|print|login/.test(action)){
        b.classList.add('ct-btn-loading');
        setTimeout(()=>b.classList.remove('ct-btn-loading'),1600);
      }
    },false);
  }
  function decorateToasts(){
    const t=document.getElementById('toast');
    if(!t || t.dataset.ctToastObs) return;
    t.dataset.ctToastObs='1';
    const obs=new MutationObserver(()=>{
      const bg=(t.style.background||'').toLowerCase();
      t.classList.toggle('bad', /b91|dc2626|ef4444|red/.test(bg));
      t.classList.toggle('warn', /924|f59|warn|orange/.test(bg));
    });
    obs.observe(t,{attributes:true, attributeFilter:['style','class']});
  }
  function init(){
    addFontAwesome();
    prepareSidebar();
    setDesktopState();
    markActiveGroup();
    bindSidebar();
    nonBlockingButtons();
    decorateToasts();
    mq.addEventListener?mq.addEventListener('change',setDesktopState):mq.addListener(setDesktopState);
  }
  ready(init);
})();


/* v191 exact selects, export icons rebuild, no-id labels */
(function(){
  'use strict';
  const mq=window.matchMedia('(min-width: 992px)');
  const sensitiveRe=/account|acc|حساب|supplier|مورد/i;
  const searchableRe=/account|acc|حساب|supplier|مورد|customer|عميل|client|product|منتج|item|صنف|warehouse|مخزن/i;
  const activeLists=new Set();
  let openItem=null;
  function ready(fn){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn,{once:true}):fn();}
  function addFA(){}
  function ctxText(sel){return [sel.id, sel.name, sel.className, sel.getAttribute('aria-label'), sel.getAttribute('placeholder'), sel.closest('.field')?.textContent].filter(Boolean).join(' ');}
  function cleanLabel(text, sel){
    let t=String(text||'').replace(/\s+/g,' ').trim();
    const ctx=ctxText(sel);
    t=t.replace(/(?:^|\s)(?:ID|Id|id|#)\s*[:#-]?\s*\d+\s*[-|:]?\s*/g,' ');
    t=t.replace(/\s*[-|–—]\s*(?:ID|Id|id|#)\s*[:#-]?\s*\d+\s*$/g,'');
    if(sensitiveRe.test(ctx)){
      t=t.replace(/^\s*\d+\s*[-|:–—)]+\s*/,'');
      t=t.replace(/^\s*\(?\d+\)?\s+/,'');
      t=t.replace(/\s*\(\s*\d+\s*\)\s*$/,'');
      t=t.replace(/\s*[-|:–—]\s*\d+\s*$/,'');
    }
    return t.trim() || String(text||'').trim() || 'اختيار';
  }
  function shouldEnhance(sel){
    if(!sel || sel.dataset.ctSelectEnhanced==='1' || sel.multiple || sel.size>1) return false;
    if(sel.closest('.ct-custom-select-container')) return false;
    if(sel.classList.contains('ct-native-select')) return false;
    return true;
  }
  function selectedText(sel){
    const opt=sel.options[sel.selectedIndex];
    if(!opt) return sel.getAttribute('placeholder')||sel.dataset.placeholder||'اختيار';
    return cleanLabel(opt.textContent, sel);
  }
  function closeOpen(){
    if(openItem){
      openItem.wrap.classList.remove('open');
      openItem.list.classList.remove('open');
      openItem=null;
    }
  }
  function positionList(wrap,list){
    const r=wrap.getBoundingClientRect();
    const vw=window.innerWidth;
    const ctx=wrap.dataset.ctContext||'';
    const minW=Math.max(r.width, searchableRe.test(ctx)?360:280);
    const width=Math.min(vw-20, Math.max(minW, Math.min(560, vw-20)));
    list.style.minWidth=Math.min(minW, vw-20)+'px';
    list.style.width=width+'px';
    list.style.maxWidth=(vw-20)+'px';
    list.style.top=Math.min(window.innerHeight-70, r.bottom)+'px';
    let left=r.right-width;
    left=Math.max(10, Math.min(left, vw-width-10));
    list.style.left=left+'px';
    list.style.right='auto';
  }
  function buildList(sel, wrap, list){
    list.innerHTML='';
    const ctx=ctxText(sel);
    const opts=[...sel.options];
    const needSearch=opts.length>=7 || searchableRe.test(ctx);
    let searchInput=null;
    if(needSearch){
      const sw=document.createElement('li'); sw.className='ct-select-search-wrap';
      searchInput=document.createElement('input'); searchInput.className='ct-select-search'; searchInput.type='search'; searchInput.placeholder='بحث...';
      sw.appendChild(searchInput); list.appendChild(sw);
    }
    const values=[];
    opts.forEach((opt,idx)=>{
      const li=document.createElement('li');
      li.className='ct-option-item';
      if(opt.disabled) li.classList.add('disabled');
      if(opt.selected) li.classList.add('selected');
      const label=cleanLabel(opt.textContent, sel);
      li.textContent=label;
      li.dataset.value=opt.value;
      li.dataset.search=(label+' '+opt.value).toLowerCase();
      li.addEventListener('click',e=>{
        e.preventDefault(); e.stopPropagation();
        if(opt.disabled) return;
        sel.value=opt.value;
        sel.selectedIndex=idx;
        sel.dispatchEvent(new Event('input',{bubbles:true}));
        sel.dispatchEvent(new Event('change',{bubbles:true}));
        updateHeader(sel, wrap);
        closeOpen();
      });
      values.push(li); list.appendChild(li);
    });
    if(searchInput){
      searchInput.addEventListener('input',()=>{
        const q=searchInput.value.trim().toLowerCase();
        let shown=0;
        values.forEach(li=>{ const ok=!q || li.dataset.search.includes(q); li.style.display=ok?'':'none'; if(ok)shown++; });
        let empty=list.querySelector('.ct-option-empty');
        if(!shown){ if(!empty){empty=document.createElement('li'); empty.className='ct-option-empty'; empty.textContent='لا توجد نتائج'; list.appendChild(empty);} }
        else if(empty) empty.remove();
      });
      setTimeout(()=>searchInput.focus({preventScroll:true}),30);
    }
  }
  function updateHeader(sel, wrap){
    const title=wrap.querySelector('.ct-select-title');
    if(!title) return;
    title.textContent=selectedText(sel);
    title.classList.toggle('has-value', !!sel.value || sel.selectedIndex>0);
  }
  function enhance(sel){
    if(!shouldEnhance(sel)) return;
    sel.dataset.ctSelectEnhanced='1';
    sel.classList.add('ct-native-select');
    const wrap=document.createElement('div');
    wrap.className='ct-custom-select-container';
    wrap.dataset.ctContext=ctxText(sel);
    const header=document.createElement('div'); header.className='ct-select-header'; header.tabIndex=0;
    const title=document.createElement('span'); title.className='ct-select-title'; title.textContent=selectedText(sel); if(sel.value||sel.selectedIndex>0) title.classList.add('has-value');
    const arrow=document.createElement('i'); arrow.className='fa-solid fa-chevron-down ct-select-arrow';
    header.append(title,arrow); wrap.appendChild(header);
    const list=document.createElement('ul'); list.className='ct-select-options-list'; document.body.appendChild(list); activeLists.add({sel,wrap,list});
    sel.parentNode.insertBefore(wrap, sel.nextSibling);
    function open(){
      if(openItem && openItem.wrap!==wrap) closeOpen();
      buildList(sel,wrap,list); positionList(wrap,list); wrap.classList.add('open'); list.classList.add('open'); openItem={sel,wrap,list};
    }
    header.addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); openItem&&openItem.wrap===wrap?closeOpen():open(); });
    header.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault(); open();} if(e.key==='Escape')closeOpen(); });
    sel.addEventListener('change',()=>updateHeader(sel,wrap));
    const mo=new MutationObserver(()=>updateHeader(sel,wrap)); mo.observe(sel,{childList:true,subtree:true,attributes:true,attributeFilter:['value','disabled']});
  }
  function enhanceAll(root=document){ root.querySelectorAll('select').forEach(enhance); }
  function syncHeaders(){ activeLists.forEach(o=>{ if(!document.body.contains(o.sel)){ o.list.remove(); activeLists.delete(o); } else updateHeader(o.sel,o.wrap); }); }
  function rebuildExportIcons(root=document){
    const matches=[...root.querySelectorAll('button,a,.mini-btn,.primary-btn,.ghost-btn,.icon-btn')];
    matches.forEach(el=>{
      if(el.dataset.ctIconDone==='1') return;
      const txt=(el.textContent||el.getAttribute('title')||el.getAttribute('aria-label')||'').trim();
      let icon='';
      if(/pdf|بي دي اف/i.test(txt)) icon='fa-file-pdf';
      else if(/excel|إكسل|اكسل|xlsx|xls/i.test(txt)) icon='fa-file-excel';
      else if(/طباعة|print/i.test(txt)) icon='fa-print';
      else if(/صورة|image|png|jpg/i.test(txt)) icon='fa-image';
      if(!icon) return;
      el.querySelectorAll('svg,img,i').forEach(x=>x.remove());
      const i=document.createElement('i'); i.className='fa-solid '+icon+' ct-action-icon'; i.setAttribute('aria-hidden','true');
      el.prepend(i); el.classList.add('ct-export-action'); el.dataset.ctIconDone='1';
    });
  }
  function normalizeSidebarText(){
    const groupLabels={main:'الرئيسية',billing:'مالية',sales:'مبيعات',products:'أصناف',purchases:'شراء',users:'أطراف',reports:'تقارير',settings:'إعدادات'};
    const icons={main:'fa-layer-group',billing:'fa-file-invoice-dollar',sales:'fa-chart-line',products:'fa-box',purchases:'fa-cart-shopping',users:'fa-users',reports:'fa-chart-bar',settings:'fa-gear'};
    document.querySelectorAll('.side-group').forEach(g=>{
      const key=g.dataset.sideGroup||'';
      const btn=g.querySelector('.side-group-toggle'); if(!btn)return;
      const txt=btn.querySelector('span:not(.nav-ico):not(.chev)'); if(txt&&groupLabels[key]) txt.textContent=groupLabels[key];
      const ico=btn.querySelector('.nav-ico'); if(ico&&icons[key]) ico.innerHTML='<i class="fa-solid '+icons[key]+' main-icon"></i>';
    });
  }
  function init(){
    addFA();
    normalizeSidebarText();
    enhanceAll();
    rebuildExportIcons();
    document.addEventListener('click',e=>{ if(openItem && !openItem.wrap.contains(e.target) && !openItem.list.contains(e.target)) closeOpen(); },true);
    window.addEventListener('resize',()=>{if(openItem)positionList(openItem.wrap,openItem.list);});
    window.addEventListener('scroll',()=>{if(openItem)positionList(openItem.wrap,openItem.list);},true);
    const obs=new MutationObserver(muts=>{ for(const m of muts){ m.addedNodes.forEach(n=>{ if(n.nodeType===1){ enhanceAll(n); rebuildExportIcons(n); } }); } });
    obs.observe(document.documentElement,{childList:true,subtree:true});
    setInterval(syncHeaders,1200);
  }
  ready(init);
})();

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
    users:{label:'المستخدمين', icon:'fa-users'},
    reports:{label:'تقارير', icon:'fa-chart-line'},
    settings:{label:'إعدادات', icon:'fa-sliders'}
  };
  const pageIcon = {
    dashboard:'fa-gauge-high', branches:'fa-store', invoices:'fa-file-invoice', accounts:'fa-wallet', vouchers:'fa-receipt', coupons:'fa-ticket', invoicePaymentSettings:'fa-credit-card', expenses:'fa-money-bill-wave', cashier:'fa-cash-register', products:'fa-boxes-stacked', categories:'fa-table-cells-large', units:'fa-ruler-combined', manufacturing:'fa-industry', inventory:'fa-clipboard-list', warehouse:'fa-warehouse', barcodeLabels:'fa-barcode', productOffers:'fa-gift', purchaseEntry:'fa-cart-plus', purchases:'fa-cart-shopping', purchaseReference:'fa-book', purchaseData:'fa-file-export', loyaltyPoints:'fa-star', customers:'fa-users', employees:'fa-id-card-clip', representatives:'fa-truck-fast', workers:'fa-helmet-safety', suppliers:'fa-user-tag', analytics:'fa-chart-pie', finance:'fa-chart-line', settings:'fa-sliders', menuSettings:'fa-bars-staggered', taxSettings:'fa-percent', printSettings:'fa-print', backup:'fa-download', notifications:'fa-bell'
  };
  function ready(fn){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn,{once:true}):fn();}
  function addFontAwesome(){ /* v195: icons are inline SVG, no external font needed */ }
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
  function addFA(){ /* v195: icons are inline SVG, no external font needed */ }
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
      t=t.replace(/\s*[-|:–—]\s*[A-Za-z]{2,}[_-][A-Za-z0-9_-]{4,}\s*$/,'');
      t=t.replace(/\s*\((?:[A-Za-z]{2,}[_-][A-Za-z0-9_-]{4,}|[A-Za-z0-9_-]{12,})\)\s*$/,'');
      t=t.replace(/^\s*[A-Za-z]{2,}[_-][A-Za-z0-9_-]{4,}\s*[-|:–—)]+\s*/,'');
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
    const optionMax=[...list.querySelectorAll('.ct-option-item')].reduce((m,li)=>Math.max(m,(li.textContent||'').trim().length*7.5+64),0);
    let needed=Math.max(r.width, Math.min(560, optionMax || r.width));
    needed=Math.min(vw-20, needed);
    list.style.minWidth=r.width+'px';
    list.style.width=needed+'px';
    list.style.maxWidth=(vw-20)+'px';
    list.style.top=Math.min(window.innerHeight-70, r.bottom)+'px';
    let left=r.right-needed;
    left=Math.max(10, Math.min(left, vw-needed-10));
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
    const groupLabels={main:'الرئيسية',billing:'مالية',sales:'مبيعات',products:'أصناف',purchases:'شراء',users:'المستخدمين',reports:'تقارير',settings:'إعدادات'};
    const icons={main:'fa-layer-group',billing:'fa-file-invoice-dollar',sales:'fa-chart-line',products:'fa-box',purchases:'fa-cart-shopping',users:'fa-users',reports:'fa-chart-line',settings:'fa-sliders'};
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

/* ==========================================================
   v193 hard rebuild desktop sidebar: removes old sidebar markup
   ========================================================== */
(function(){
  'use strict';
  const mq=window.matchMedia('(min-width: 992px)');
  function ready(fn){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn,{once:true}):fn();}
  function addFA(){ /* v195: icons are inline SVG, no external font needed */ }
  const menu=[
    {key:'home', label:'الرئيسية', icon:'fa-layer-group', href:'dashboard.html'},
    {key:'finance', label:'مالية', icon:'fa-file-invoice-dollar', items:[
      ['الفواتير','invoices.html'],['الحسابات','accounts.html'],['سندات القبض والصرف','vouchers.html'],['الكوبونات','coupons.html'],['إعدادات دفع الفواتير','invoice-payment-settings.html'],['المصروفات','expenses.html'],['تصدير واستيراد البيانات','backup.html']
    ]},
    {key:'sales', label:'مبيعات', icon:'fa-chart-line', items:[['الكاشير','cashier.html'],['سجل الفواتير','invoices.html'],['العروض','product-offers.html'],['المناديب','representatives.html']]},
    {key:'purchase', label:'شراء', icon:'fa-cart-shopping', items:[['إضافة مشتريات','purchase-entry.html'],['سجل المشتريات','purchases.html'],['بيانات الشراء','purchase-data.html'],['مرجع المشتريات','purchase-reference.html'],['مرتجع المشتريات','purchase-returns.html']]},
    {key:'items', label:'أصناف', icon:'fa-box', items:[['المنتجات','products.html'],['التصنيفات','categories.html'],['الوحدات','units.html'],['الجرد','inventory.html'],['الباركود','barcode-labels.html'],['التالف','waste.html'],['التصنيع','manufacturing.html']]},
    {key:'stock', label:'مخازن', icon:'fa-store', items:[['المخازن','warehouse.html'],['الفروع','branches.html'],['الجرد','inventory.html']]},
    {key:'people', label:'المستخدمين', icon:'fa-users', items:[['العملاء','customers.html'],['الموردين','suppliers.html'],['الموظفين','employees.html'],['العمال','workers.html'],['المناديب','representatives.html']]},
    {key:'reports', label:'تقارير', icon:'fa-chart-line', items:[['التحليلات','analytics.html'],['المالية','finance.html'],['لوحة التحكم','dashboard.html']]},
    {key:'settings', label:'إعدادات', icon:'fa-sliders', items:[['إعدادات عامة','settings.html'],['الطباعة','print-settings.html'],['الضرائب','tax-settings.html'],['القائمة','menu-settings.html'],['النقاط','loyalty-points.html'],['الاختصارات','shortcuts.html'],['التنبيهات','notifications.html']]}
  ];
  function pageName(){return (location.pathname.split('/').pop()||'dashboard.html').split('?')[0].toLowerCase();}
  function isActiveHref(href){return (href||'').split('?')[0].toLowerCase()===pageName();}
  function activeKey(){
    const page=pageName();
    for(const g of menu){
      if(g.href && isActiveHref(g.href)) return g.key;
      if(g.items && g.items.some(x=>isActiveHref(x[1]))) return g.key;
    }
    if(page==='index.html' || page==='') return 'home';
    return '';
  }
  function linkHtml(label,href,cls='ct-submenu-link'){
    return `<a class="${cls}${isActiveHref(href)?' inner-active':''}" href="${href}">${label}</a>`;
  }
  function groupHtml(g,ak){
    const isActive=g.key===ak;
    if(g.href && !g.items){
      return `<li class="ct-menu-item ${isActive?'active':''}" data-key="${g.key}"><a class="ct-menu-link" href="${g.href}"><i class="fas ${g.icon} ct-main-icon"></i><span class="ct-menu-text">${g.label}</span></a></li>`;
    }
    return `<li class="ct-menu-item ${isActive?'active':''}" data-key="${g.key}">
      <div class="ct-menu-link" data-ct-toggle-submenu><i class="fas ${g.icon} ct-main-icon"></i><span class="ct-menu-text">${g.label}</span><i class="fas fa-chevron-left ct-arrow-icon"></i></div>
      <ul class="ct-submenu">${(g.items||[]).map(it=>`<li>${linkHtml(it[0],it[1])}</li>`).join('')}</ul>
    </li>`;
  }
  function rebuild(){
    if(!mq.matches) return;
    addFA();
    const side=document.getElementById('sidebar');
    if(!side || side.dataset.ctV193==='1') return;
    const ak=activeKey();
    side.className='sidebar ct-v193-sidebar';
    side.dataset.ctV193='1';
    side.innerHTML=`
      <div class="ct-side-header">
        <div class="ct-side-logo"><img src="oscar-logo.png" alt="كاش توب"><span>كاش توب</span></div>
        <button type="button" class="ct-side-toggle" aria-label="فتح وإغلاق القائمة"><i class="fas fa-chevron-left"></i></button>
      </div>
      <ul class="ct-menu-list">${menu.map(g=>groupHtml(g,ak)).join('')}</ul>
      <div class="ct-sidebar-footer"><a class="ct-menu-link" href="#" id="ctInstallFromSidebar"><i class="fas fa-download ct-main-icon"></i><span class="ct-menu-text">تثبيت</span></a></div>
    `;
    document.body.classList.remove('ct-desktop-sidebar','ct-sidebar-open','sidebar-open');
    document.body.classList.add('ct-v193-desktop');
    document.body.classList.remove('ct-v193-sidebar-open');
    document.querySelectorAll('#sideOverlay,.overlay').forEach(o=>o.classList.remove('show'));
  }
  function openSidebar(){
    if(!mq.matches) return;
    document.body.classList.add('ct-v193-sidebar-open');
    document.body.classList.remove('ct-sidebar-open','sidebar-open');
  }
  function closeSidebar(){
    if(!mq.matches) return;
    document.body.classList.remove('ct-v193-sidebar-open');
    document.body.classList.remove('ct-sidebar-open','sidebar-open');
  }
  function toggleSidebar(){
    if(document.body.classList.contains('ct-v193-sidebar-open')) closeSidebar(); else openSidebar();
  }
  function bind(){
    document.addEventListener('click',function(e){
      const side=document.getElementById('sidebar');
      if(!mq.matches || !side || !side.classList.contains('ct-v193-sidebar')) return;
      const t=e.target.closest('.ct-side-toggle');
      if(t){ e.preventDefault(); e.stopPropagation(); toggleSidebar(); return; }
      const sub=e.target.closest('[data-ct-toggle-submenu]');
      if(sub && side.contains(sub)){
        e.preventDefault(); e.stopPropagation();
        const li=sub.closest('.ct-menu-item');
        if(!document.body.classList.contains('ct-v193-sidebar-open')){
          openSidebar();
          if(li){ document.querySelectorAll('#sidebar.ct-v193-sidebar .ct-menu-item.open').forEach(x=>{if(x!==li)x.classList.remove('open')}); li.classList.add('open','active'); }
          return;
        }
        if(li){
          const willOpen=!li.classList.contains('open');
          document.querySelectorAll('#sidebar.ct-v193-sidebar .ct-menu-item.open').forEach(x=>{if(x!==li)x.classList.remove('open')});
          li.classList.toggle('open', willOpen);
          document.querySelectorAll('#sidebar.ct-v193-sidebar .ct-menu-item.active').forEach(x=>{if(x!==li)x.classList.remove('active')});
          li.classList.add('active');
        }
        return;
      }
      const collapsedMain=e.target.closest('#sidebar.ct-v193-sidebar .ct-menu-item:not(:has(.ct-submenu)) .ct-menu-link');
      if(collapsedMain && !document.body.classList.contains('ct-v193-sidebar-open')){
        // direct links still navigate; no blocking
      }
    }, false);
  }
  function keepLayout(){
    if(mq.matches){
      const side=document.getElementById('sidebar');
      if(side && side.dataset.ctV193!=='1') rebuild();
      document.body.classList.add('ct-v193-desktop');
      document.body.classList.remove('ct-desktop-sidebar','ct-sidebar-open','sidebar-open');
    }else{
      document.body.classList.remove('ct-v193-desktop','ct-v193-sidebar-open');
    }
  }
  function init(){rebuild();bind();keepLayout();mq.addEventListener?mq.addEventListener('change',keepLayout):mq.addListener(keepLayout);}
  ready(init);
  // run once more after older upgrade scripts finish applying classes
  setTimeout(keepLayout,50);
  setTimeout(keepLayout,350);
})();


/* ==========================================================
   v194 requested behavior fixes
   ========================================================== */
(function(){
  'use strict';
  const mq=window.matchMedia('(min-width: 992px)');
  function ready(fn){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn,{once:true}):fn();}
  function addFA(){ /* v195: icons are inline SVG, no external font needed */ }
  function addCairo(){
    if(document.querySelector('link[data-ct-cairo]')) return;
    const p1=document.createElement('link'); p1.rel='preconnect'; p1.href='https://fonts.googleapis.com'; p1.dataset.ctCairo='1';
    const p2=document.createElement('link'); p2.rel='preconnect'; p2.href='https://fonts.gstatic.com'; p2.crossOrigin=''; p2.dataset.ctCairo='1';
    const l=document.createElement('link'); l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap'; l.dataset.ctCairo='1';
    document.head.append(p1,p2,l);
  }
  function classifyToast(t){
    if(!t) return;
    const bg=(t.style.background||getComputedStyle(t).backgroundColor||'').toLowerCase();
    const bad=t.classList.contains('ct-bad') || /b91|dc2626|ef4444|e03131|rgb\(185|rgb\(224|red/.test(bg);
    const warn=t.classList.contains('ct-warn') || /924|f59|orange|rgb\(146/.test(bg);
    t.classList.toggle('bad',bad); t.classList.toggle('warn',!bad && warn);
    t.dataset.toastType=bad?'bad':(warn?'warn':'ok');
    t.setAttribute('role','status');
  }
  function watchToast(){
    document.querySelectorAll('#toast,.toast').forEach(t=>{
      if(t.dataset.ctToastV194) return; t.dataset.ctToastV194='1'; classifyToast(t);
      new MutationObserver(()=>classifyToast(t)).observe(t,{attributes:true,childList:true,subtree:true,attributeFilter:['style','class']});
    });
  }
  function iconHtml(name){return '<i class="fa-solid '+name+'" aria-hidden="true"></i>';}
  function cleanTopIcons(root=document){
    root.querySelectorAll('.icon-btn,.top-actions a,.top-actions button,#menuBtn').forEach(el=>{
      const txt=(el.textContent||'').trim();
      const title=(el.getAttribute('title')||el.getAttribute('aria-label')||'').trim();
      let icon='';
      if(el.id==='menuBtn' || txt==='☰') icon='fa-bars';
      else if(txt==='⚙' || /الإعدادات|settings/i.test(title)) icon='fa-sliders';
      else if(txt==='🔔' || /تنبيه|notification/i.test(title)) icon='fa-bell';
      if(icon && !el.querySelector('i.fa-solid,.ct-svg-icon')){
        const badge=el.querySelector('.top-notification-badge');
        el.innerHTML=iconHtml(icon)+(el.classList.contains('pill-btn')||el.classList.contains('ct-create-invoice')?'<span>'+txt+'</span>':'');
        if(badge) el.appendChild(badge);
      }
    });
  }
  function pageTitle(){
    return document.querySelector('.top-card h1')?.textContent?.trim() || document.querySelector('.page-title')?.textContent?.trim() || document.title.replace(/\s*-\s*كاش توب.*/,'').trim();
  }
  function unifyHeader(){
    if(!mq.matches) return;
    const top=document.querySelector('.top-card'); if(!top) return;
    top.classList.add('ct-unified-header');
    const brand=top.querySelector('.brand');
    if(brand && !brand.querySelector('.brand-logo')){
      const logo=document.createElement('div'); logo.className='brand-logo ct-header-logo'; logo.innerHTML='<img src="oscar-logo.png" alt="كاش توب">';
      const menu=brand.querySelector('#menuBtn');
      if(menu && menu.nextSibling) brand.insertBefore(logo, menu.nextSibling); else brand.insertBefore(logo, brand.firstChild);
    }else if(brand){ brand.querySelector('.brand-logo')?.classList.add('ct-header-logo'); }
    let actions=top.querySelector('.top-actions');
    if(!actions){ actions=document.createElement('div'); actions.className='top-actions'; top.appendChild(actions); }
    if(!actions.querySelector('[data-ct-create-invoice],[href="cashier.html"],[href="./cashier.html"]') && !/cashier\.html/.test(location.pathname)){
      const a=document.createElement('a'); a.href='cashier.html'; a.className='ct-create-invoice'; a.dataset.ctCreateInvoice='1'; a.innerHTML=iconHtml('fa-file-invoice')+'<span>إنشاء فاتورة</span>'; actions.prepend(a);
    }
    if(!actions.querySelector('[href="settings.html"],[data-ct-settings]')){
      const a=document.createElement('a'); a.href='settings.html'; a.className='icon-btn'; a.dataset.ctSettings='1'; a.title='الإعدادات'; a.setAttribute('aria-label','الإعدادات'); a.innerHTML=iconHtml('fa-sliders'); actions.appendChild(a);
    }
    cleanTopIcons(top);
  }
  const ACTION_ICONS={
    'تعديل':'fa-pen','حذف':'fa-trash-alt','حدف':'fa-trash-alt','عرض':'fa-eye','طباعة':'fa-print','حفظ':'fa-floppy-disk','إلغاء':'fa-xmark','تنزيل':'fa-download','تحميل':'fa-download'
  };
  function iconizeActions(root=document){
    root.querySelectorAll('button.mini-btn,button.ghost-btn,button.danger-btn,a.mini-btn').forEach(btn=>{
      if(btn.dataset.ctV194ActionIcon==='1') return;
      const txt=(btn.textContent||btn.title||'').replace(/\s+/g,' ').trim();
      let icon='';
      for(const [k,v] of Object.entries(ACTION_ICONS)){ if(txt===k || txt.startsWith(k+' ') || txt.includes(k)){icon=v;break;} }
      if(!icon) return;
      btn.dataset.ctV194ActionIcon='1';
      btn.dataset.actionIcon=icon.includes('trash')?'delete':(icon.includes('pen')?'edit':'action');
      btn.title=txt; btn.setAttribute('aria-label',txt);
      if(/^(تعديل|حذف|حدف|عرض)$/.test(txt)){
        btn.classList.add('action-icon-btn');
        btn.innerHTML=iconHtml(icon);
      }else if(!btn.querySelector('i.fa-solid')){
        btn.insertAdjacentHTML('afterbegin',iconHtml(icon));
      }
    });
  }
  let ctV195UiQueued=false;
  function scheduleV195Ui(root){
    if(ctV195UiQueued) return;
    ctV195UiQueued=true;
    requestAnimationFrame(()=>{
      ctV195UiQueued=false;
      watchToast(); unifyHeader(); cleanTopIcons(root||document); iconizeActions(root||document);
    });
  }
  function init(){
    addFA(); addCairo(); watchToast(); unifyHeader(); cleanTopIcons(); iconizeActions();
    new MutationObserver(ms=>{ for(const m of ms){ m.addedNodes.forEach(n=>{ if(n.nodeType===1){ scheduleV195Ui(n); } }); } }).observe(document.documentElement,{childList:true,subtree:true});
    window.addEventListener('resize',()=>{unifyHeader();});
  }
  ready(init);
})();

/* ==========================================================
   v195 inline SVG icons: no external icon font required
   ========================================================== */
(function(){
  'use strict';
  function ready(fn){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn,{once:true}):fn();}
  const paths={
    'house':'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10','gauge-high':'M4 14a8 8 0 1 1 16 0M12 14l4-5M9 18h6','store':'M4 10h16l-1-5H5l-1 5Zm1 0v10h14V10M8 20v-6h8v6','file-invoice':'M7 3h7l3 3v15H7V3Zm7 0v4h4M9 11h6M9 15h6M9 19h3','file-invoice-dollar':'M7 3h7l3 3v15H7V3Zm7 0v4h4M10 12h5M12.5 10v7M14 11.5c-.6-.5-2-.7-2.8-.2-.9.6-.6 1.7.4 2l1.7.5c1.2.4 1.4 1.7.4 2.3-.9.6-2.4.3-3.1-.3','wallet':'M4 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12M16 13h5M18 13.5h.1','receipt':'M6 3l2 1.5L10 3l2 1.5L14 3l2 1.5L18 3v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21V3Zm3 6h6M9 13h6M9 17h4','ticket':'M4 8a2 2 0 0 0 0 4v4h16v-4a2 2 0 0 0 0-4V4H4v4Zm8-3v14','credit-card':'M3 6h18v12H3V6Zm0 4h18M7 15h4','money-bill-wave':'M3 7c5 2 13-2 18 0v10c-5-2-13 2-18 0V7Zm9 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6 10h.1M18 14h.1','cash-register':'M6 9h10l1 5H5l1-5Zm1-5h6v5H7V4Zm-2 10h14v6H5v-6Zm4 3h.1M12 17h.1M15 17h.1','boxes-stacked':'M4 8l8-4 8 4-8 4-8-4Zm0 5l8 4 8-4M4 18l8 4 8-4M4 13v5M20 13v5M12 12v5','table-cells-large':'M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z','ruler-combined':'M4 17l10-10 3 3-10 10H4v-3Zm10-10l3-3 3 3-3 3','industry':'M3 21V9l5 3V9l5 3V5h8v16H3Zm4-4h2M12 17h2M17 17h2','clipboard-list':'M9 4h6l1 2h3v15H5V6h3l1-2Zm0 7h6M9 15h6M7 11h.1M7 15h.1','warehouse':'M3 20V9l9-5 9 5v11H3Zm4 0v-6h10v6M7 10h10','barcode':'M4 5v14M7 5v14M11 5v14M15 5v14M18 5v14M20 5v14','gift':'M20 12v9H4v-9M3 8h18v4H3V8Zm9 13V8M12 8C9 8 7 7 7 5.5S9 3 12 8Zm0 0c3 0 5-1 5-2.5S15 3 12 8Z','cart-plus':'M3 4h2l2 12h11l2-8H7M10 20h.1M18 20h.1M14 9v6M11 12h6','cart-shopping':'M3 4h2l2 12h11l2-8H7M10 20h.1M18 20h.1','book':'M5 4h11a3 3 0 0 1 3 3v14H7a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2Zm1 14h13','file-export':'M7 3h7l3 3v15H7V3Zm7 0v4h4M11 14h9M17 11l3 3-3 3','star':'M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.1L12 17.8 6.4 21l1.1-6.1L3 10.5l6.2-.9L12 3Z','users':'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM21 21v-2a4 4 0 0 0-3-3.8M16 3.2a4 4 0 0 1 0 7.6','id-card-clip':'M8 3h8M10 3v3M14 3v3M4 6h16v14H4V6Zm4 9a3 3 0 1 1 4 0M7 18c1-2 6-2 7 0M15 11h3M15 15h3','truck-fast':'M3 7h11v8H3V7Zm11 3h4l3 3v2h-7v-5ZM6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm11 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3 11H1M4 4H2','helmet-safety':'M4 14a8 8 0 0 1 16 0v3H4v-3Zm2 3h12M9 6v8M15 6v8','user-tag':'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM17 10l4 4-4 4-4-4 4-4Zm0 4h.1','chart-pie':'M12 3v9h9A9 9 0 1 1 12 3Zm3 0a9 9 0 0 1 6 6h-6V3Z','chart-line':'M4 19h16M5 16l4-5 4 3 6-8','gear':'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm8 4a8 8 0 0 0-.1-1l2-1.5-2-3.5-2.4 1a8 8 0 0 0-1.7-1L15.5 3h-4l-.3 3a8 8 0 0 0-1.7 1L7.1 6 5.1 9.5 7 11a8 8 0 0 0 0 2l-2 1.5 2 3.5 2.4-1a8 8 0 0 0 1.7 1l.3 3h4l.3-3a8 8 0 0 0 1.7-1l2.4 1 2-3.5-2-1.5c.1-.3.2-.7.2-1Z','bars-staggered':'M4 6h16M8 12h12M4 18h16','percent':'M19 5L5 19M7 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z','print':'M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7v-7Z','download':'M12 3v12M7 10l5 5 5-5M5 21h14','bell':'M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4','circle':'M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0','chevron-down':'M6 9l6 6 6-6','chevron-left':'M15 18l-6-6 6-6','chevron-right':'M9 18l6-6-6-6','layer-group':'M12 3l9 5-9 5-9-5 9-5Zm-7 9l7 4 7-4M5 16l7 4 7-4','box':'M4 7l8-4 8 4-8 4-8-4Zm0 0v10l8 4 8-4V7M12 11v10','pen':'M4 20h4L19 9l-4-4L4 16v4Zm12-14l2 2','trash-alt':'M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3','eye':'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z','floppy-disk':'M5 3h12l2 2v16H5V3Zm3 0v6h8V3M8 21v-7h8v7','xmark':'M6 6l12 12M18 6L6 18','file-pdf':'M7 3h7l3 3v15H7V3Zm7 0v4h4M9 14h2a2 2 0 0 0 0-4H9v7M14 10v7M14 10h2a2 2 0 0 1 0 4h-2','file-excel':'M7 3h7l3 3v15H7V3Zm7 0v4h4M10 11l5 6M15 11l-5 6','image':'M4 5h16v14H4V5Zm3 10l4-4 3 3 2-2 3 3M8 9h.1','bars':'M4 6h16M4 12h16M4 18h16','dollar-sign':'M12 3v18M16 7c-1-1-5-1-6 .5-1 1-.5 2.5 1.2 3l2.5.8c2 .7 2.6 3 .7 4.2-1.7 1.1-5.2.7-6.4-.7','plus':'M12 5v14M5 12h14'
  };
  const aliases={'fa-trash':'trash-alt','trash':'trash-alt','fa-trash-alt':'trash-alt','fa-trash-can':'trash-alt','fa-edit':'pen','fa-pencil':'pen','fa-pen-to-square':'pen','fa-close':'xmark','fa-times':'xmark','fa-home':'house','fa-dashboard':'gauge-high'};
  function nameFromClass(el){
    const cls=[...el.classList].find(c=>c.indexOf('fa-')===0 && !['fa-solid','fa-regular','fa-light','fa-thin','fa-brands','fa-fw','fa-lg','fa-2x'].includes(c));
    if(!cls) return '';
    return aliases[cls] || aliases[cls.replace(/^fa-/,'')] || cls.replace(/^fa-/,'');
  }
  function svgFor(name){
    const key=aliases[name] || aliases['fa-'+name] || name;
    const d=paths[key] || paths.circle;
    return '<span class="ct-svg-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="'+d+'"></path></svg></span>';
  }
  window.CTIconHtml=function(name){ return svgFor(String(name||'circle').replace(/^fa-/,'')||'circle'); };
  function convert(root){
    const base=(root && root.querySelectorAll)?root:document;
    const nodes=[];
    if(root && root.nodeType===1 && root.matches && root.matches('i.fa,i.fas,i.far,i.fa-solid,i.fa-regular,[class*=" fa-"]')) nodes.push(root);
    base.querySelectorAll('i.fa,i.fas,i.far,i.fa-solid,i.fa-regular').forEach(n=>nodes.push(n));
    nodes.forEach(i=>{
      const name=nameFromClass(i); if(!name) return;
      if(i.dataset.ctSvgIcon===name) return;
      i.innerHTML=svgFor(name);
      i.dataset.ctSvgIcon=name;
      i.classList.add('ct-fa-replaced');
      i.setAttribute('aria-hidden','true');
    });
  }
  let queued=false;
  const queuedRoots=new Set();
  function schedule(root){
    if(root && root.nodeType===1) queuedRoots.add(root);
    if(queued) return;
    queued=true;
    requestAnimationFrame(()=>{
      queued=false;
      if(queuedRoots.size){ queuedRoots.forEach(r=>convert(r)); queuedRoots.clear(); }
      else convert(document);
    });
  }
  ready(()=>{
    convert(document);
    setTimeout(()=>convert(document),250);
    setTimeout(()=>convert(document),900);
    new MutationObserver(ms=>{
      for(const m of ms){
        if(m.type==='childList' && m.addedNodes.length){ m.addedNodes.forEach(n=>{ if(n.nodeType===1) schedule(n); }); return; }
        if(m.type==='attributes' && m.target && /^I$/i.test(m.target.tagName)){ schedule(m.target); return; }
      }
    }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  });
})();


/* ==========================================================
   v195.2 requested fixes: mobile close, professional toast, table action icons, safer icons/cart
   ========================================================== */
(function(){
  'use strict';
  const ICONS={
    'xmark':'M6 6l12 12M18 6L6 18',
    'chevron-left':'M15 18l-6-6 6-6','chevron-down':'M6 9l6 6 6-6','bars':'M4 6h16M4 12h16M4 18h16',
    'eye':'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    'pen':'M4 20h4L19 9l-4-4L4 16v4Zm12-14l2 2',
    'trash-alt':'M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3',
    'print':'M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7v-7Z',
    'download':'M12 3v12M7 10l5 5 5-5M5 21h14',
    'floppy-disk':'M5 3h12l2 2v16H5V3Zm3 0v6h8V3M8 21v-7h8v7',
    'file-pdf':'M7 3h7l3 3v15H7V3Zm7 0v4h4M9 14h2a2 2 0 0 0 0-4H9v7M14 10v7M14 10h2a2 2 0 0 1 0 4h-2',
    'file-excel':'M7 3h7l3 3v15H7V3Zm7 0v4h4M10 11l5 6M15 11l-5 6',
    'image':'M4 5h16v14H4V5Zm3 10l4-4 3 3 2-2 3 3M8 9h.1',
    'chart-line':'M4 19h16M5 16l4-5 4 3 6-8',
    'chart-bar':'M4 19h16M7 16V9M12 16V5M17 16v-8',
    'sliders':'M4 6h10M18 6h2M16 4v4M4 12h3M11 12h9M9 10v4M4 18h11M19 18h1M17 16v4',
    'users':'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM21 21v-2a4 4 0 0 0-3-3.8M16 3.2a4 4 0 0 1 0 7.6',
    'user-gear':'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm9.5 1a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm0-2v2M19 17v2M22 14h-2M18 14h-2',
    'receipt':'M6 3l2 1.5L10 3l2 1.5L14 3l2 1.5L18 3v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21V3Zm3 6h6M9 13h6M9 17h4',
    'wallet':'M4 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12M16 13h5M18 13.5h.1',
    'hand-holding-dollar':'M3 16h5l4 3 8-5a2 2 0 0 0-2-3l-6 3M3 12h4l4 3h3a2 2 0 0 0 0-4h-2.5L8 9H3v7Zm14-9c-1-1-4-1-5 .3-.8 1-.3 2 1 2.4l1.8.5c1.4.4 1.8 2 .4 2.8-1.2.8-4 .4-5-.5M13.5 4v8',
    'file-invoice-dollar':'M7 3h7l3 3v15H7V3Zm7 0v4h4M10 12h5M12.5 10v7M14 11.5c-.6-.5-2-.7-2.8-.2-.9.6-.6 1.7.4 2l1.7.5c1.2.4 1.4 1.7.4 2.3-.9.6-2.4.3-3.1-.3',
    'list-check':'M8 6h13M8 12h13M8 18h13M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2',
    'warehouse':'M3 20V9l9-5 9 5v11H3Zm4 0v-6h10v6M7 10h10',
    'warehouse-plus':'M3 20V9l9-5 9 5v11H3Zm4 0v-6h10v6M7 10h10M18 12v6M15 15h6',
    'plus':'M12 5v14M5 12h14','minus':'M5 12h14',
    'shopping-basket':'M5 9h14l-1.5 10h-11L5 9Zm4 0l3-5 3 5M8 13v3M12 13v3M16 13v3',
    'barcode':'M4 5v14M7 5v14M11 5v14M15 5v14M18 5v14M20 5v14',
    'camera':'M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.4-2h4.2L15.5 6h2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5v-8ZM12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
    'copy':'M8 8h12v12H8V8ZM4 4h12v4M4 4v12h4',
    'percent':'M19 5L5 19M7 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
    'pause':'M8 5v14M16 5v14',
    'box':'M4 7l8-4 8 4-8 4-8-4Zm0 0v10l8 4 8-4V7M12 11v10',
    'circle':'M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0'
  };
  const ALIAS={
    'fa-trash':'trash-alt','fa-trash-alt':'trash-alt','fa-trash-can':'trash-alt','trash':'trash-alt','trash-can':'trash-alt',
    'fa-edit':'pen','fa-pencil':'pen','fa-pen-to-square':'pen','fa-pen':'pen','edit':'pen',
    'fa-close':'xmark','fa-times':'xmark','fa-xmark':'xmark','close':'xmark',
    'fa-gear':'sliders','gear':'sliders','fa-cog':'sliders','cog':'sliders','fa-sliders':'sliders','sliders-h':'sliders',
    'fa-chart-bar':'chart-bar','chart-column':'chart-bar','fa-chart-column':'chart-bar','fa-chart-simple':'chart-bar',
    'fa-shopping-basket':'shopping-basket','fa-basket-shopping':'shopping-basket','basket-shopping':'shopping-basket',
    'fa-save':'floppy-disk','fa-floppy-disk':'floppy-disk','fa-money-bill-wave':'hand-holding-dollar',
    'fa-hand-holding-dollar':'hand-holding-dollar','fa-hand-holding-usd':'hand-holding-dollar','fa-money-check-dollar':'hand-holding-dollar',
    'fa-list':'list-check','fa-list-check':'list-check','fa-history':'list-check','fa-clock-rotate-left':'list-check',
    'fa-eye':'eye','fa-print':'print','fa-download':'download','fa-file-pdf':'file-pdf','fa-file-excel':'file-excel','fa-image':'image',
    'fa-camera':'camera','fa-copy':'copy','fa-percent':'percent','fa-percentage':'percent','fa-pause':'pause','fa-plus':'plus','fa-minus':'minus',
    'fa-warehouse':'warehouse','fa-box':'box','fa-boxes-stacked':'box','fa-barcode':'barcode','fa-users':'users','fa-user-gear':'user-gear'
  };
  function norm(name){
    name=String(name||'').trim();
    if(!name) return 'circle';
    if(ALIAS[name]) return ALIAS[name];
    name=name.replace(/^fa-/,'');
    return ALIAS[name] || ICONS[name] && name || 'circle';
  }
  function svg(name){
    const key=norm(name); const d=ICONS[key]||ICONS.circle;
    return '<span class="ct-svg-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="'+d+'"></path></svg></span>';
  }
  window.CTIconHtml=function(name){return svg(name)};
  function nameFromEl(i){
    const cls=[...i.classList].find(c=>c.indexOf('fa-')===0 && !['fa','fas','far','fa-solid','fa-regular','fa-light','fa-thin','fa-brands','fa-fw','fa-lg','fa-2x'].includes(c));
    return cls || i.dataset.ctSvgIcon || 'circle';
  }
  function convert(root=document){
    const nodes=[]; const base=(root&&root.querySelectorAll)?root:document;
    if(root&&root.nodeType===1&&root.matches&&root.matches('i.fa,i.fas,i.far,i.fa-solid,i.fa-regular')) nodes.push(root);
    base.querySelectorAll('i.fa,i.fas,i.far,i.fa-solid,i.fa-regular').forEach(i=>nodes.push(i));
    nodes.forEach(i=>{ const name=norm(nameFromEl(i)); if(i.dataset.ctSvgIconFixed===name) return; i.innerHTML=svg(name); i.dataset.ctSvgIcon=name; i.dataset.ctSvgIconFixed=name; i.classList.add('ct-fa-replaced'); });
  }
  function ensureMobileClose(){
    const b=document.getElementById('closeSide'); if(!b) return;
    b.classList.remove('hide-mobile');
    b.setAttribute('aria-label','إغلاق القائمة'); b.setAttribute('title','إغلاق القائمة');
    if(!b.querySelector('.ct-svg-icon')) b.innerHTML=svg('xmark');
  }
  function normalizeMenuLabels(){
    document.querySelectorAll('.side-group[data-side-group="users"] .side-group-toggle span:not(.nav-ico):not(.chev), #sidebar.ct-v193-sidebar .ct-menu-item[data-key="people"] .ct-menu-text').forEach(x=>x.textContent='المستخدمين');
    document.querySelectorAll('.side-group[data-side-group="reports"] .nav-ico i, #sidebar.ct-v193-sidebar .ct-menu-item[data-key="reports"] i.ct-main-icon').forEach(i=>{ i.className='fas fa-chart-line ct-main-icon'; i.removeAttribute('data-ct-svg-icon'); i.removeAttribute('data-ctSvgIconFixed'); });
    document.querySelectorAll('.side-group[data-side-group="reports"] .side-group-toggle .nav-ico').forEach(h=>{ if(!h.querySelector('i')) h.innerHTML=svg('chart-line'); });
    document.querySelectorAll('.side-group[data-side-group="settings"] .nav-ico i, #sidebar.ct-v193-sidebar .ct-menu-item[data-key="settings"] i.ct-main-icon, .top-actions [data-ct-settings] i, .top-actions a[href="settings.html"] i').forEach(i=>{ i.className='fas fa-sliders ct-main-icon'; i.removeAttribute('data-ct-svg-icon'); i.removeAttribute('data-ctSvgIconFixed'); });
    document.querySelectorAll('.side-group[data-side-group="settings"] .side-group-toggle .nav-ico, .side-links a[data-page="settings"] .nav-ico, .top-actions a[href="settings.html"]:not([data-ct-settings])').forEach(h=>{ if(!h.querySelector('i')) h.innerHTML=svg('sliders'); });
  }
  const ACTION_MAP=[
    [/^(عرض|مشاهدة|تفاصيل|كشف)/,'eye'],[/^(تعديل|تحرير)/,'pen'],[/^(حذف|حدف|إزالة)/,'trash-alt'],[/^(طباعة)/,'print'],[/^(تحميل|تنزيل|تصدير)/,'download'],[/PDF|بي دي اف/i,'file-pdf'],[/Excel|إكسل|اكسل|XLS/i,'file-excel'],[/^(حفظ)/,'floppy-disk'],[/^(سداد|دفع|تسديد)/,'hand-holding-dollar'],[/^(دين|ديون|آجل)/,'file-invoice-dollar'],[/^(الحركات|حركات|سجل|السجل)/,'list-check'],[/إضافة\s*(إلى|ل)?\s*المخزن|اضافة\s*(إلى|ل)?\s*المخزن|للمخزن/i,'warehouse-plus'],[/^(إضافة|اضافة)$/,'plus'],[/^(صورة)/,'image']
  ];
  function actionIconFor(btn){
    const txt=(btn.textContent||btn.title||btn.getAttribute('aria-label')||btn.dataset.act||btn.dataset.action||'').replace(/\s+/g,' ').trim();
    const meta=[txt,btn.dataset.act||'',btn.dataset.action||'',btn.className||''].join(' ');
    for(const [re,ico] of ACTION_MAP){ if(re.test(meta)) return {ico,txt:txt||btn.title||'إجراء'}; }
    return null;
  }
  function isTableAction(btn){
    if(btn.closest('.cashier-cart-toolbar,.cart-action-row,.cashier-save-actions,.top-actions,.side-links,.bottom-nav,.modal-head')) return false;
    return !!(btn.closest('td,.actions,.table-wrap,table') || btn.classList.contains('mini-btn'));
  }
  function iconizeActions(root=document){
    const base=(root&&root.querySelectorAll)?root:document;
    base.querySelectorAll('table button,table a,.table-wrap button,.table-wrap a,td button,td a,.actions button,.actions a,button.mini-btn,a.mini-btn').forEach(btn=>{
      if(!isTableAction(btn)) return;
      const found=actionIconFor(btn); if(!found) return;
      const old=(found.txt||btn.title||btn.getAttribute('aria-label')||'إجراء').replace(/\s+/g,' ').trim();
      btn.classList.add('ct-table-action-icon');
      if(/حذف|حدف|إزالة/.test(old)) btn.classList.add('ct-action-danger');
      if(/سداد|دفع|إضافة|اضافة|المخزن/.test(old)) btn.classList.add('ct-action-success');
      btn.title=old; btn.setAttribute('aria-label',old);
      btn.innerHTML=svg(found.ico);
    });
  }
  function closeSiblingSidebarGroups(){
    document.addEventListener('click',function(e){
      const toggle=e.target.closest('.side-group-toggle,[data-ct-toggle-submenu]'); if(!toggle) return;
      const group=toggle.closest('.side-group,.ct-menu-item'); if(!group) return;
      setTimeout(()=>{
        const selector=group.classList.contains('ct-menu-item')?'#sidebar.ct-v193-sidebar .ct-menu-item.open':'.side-group.open';
        document.querySelectorAll(selector).forEach(x=>{if(x!==group) x.classList.remove('open')});
      },0);
    },true);
  }
  function installToastPatch(){
    let timer=0;
    function inferType(msg,type){
      type=String(type||'ok').toLowerCase(); msg=String(msg||'');
      if(type==='bad'||type==='error'||type==='danger'||/خطأ|فشل|غير متوفر|لا يوجد|الرجاء|اختر|فارغة|مطلوب/.test(msg)) return 'bad';
      if(type==='warn'||type==='warning'||/تنبيه|تحذير/.test(msg)) return 'warn';
      return 'ok';
    }
    window.toast=function(msg,type='ok'){
      const t=document.getElementById('toast') || (()=>{const d=document.createElement('div');d.id='toast';d.className='toast';document.body.appendChild(d);return d;})();
      const kind=inferType(msg,type);
      clearTimeout(timer);
      let out=String(msg||'');
      if(kind==='bad' && out && !/^خطأ[:：]/.test(out)) out='خطأ: '+out;
      t.textContent=out;
      t.className='toast ct-toast-pro '+(kind==='bad'?'bad ct-bad':kind==='warn'?'warn ct-warn':'ct-ok');
      t.dataset.toastType=kind;
      t.setAttribute('role',kind==='bad'?'alert':'status');
      t.setAttribute('aria-live',kind==='bad'?'assertive':'polite');
      t.style.removeProperty('background');
      t.style.removeProperty('color');
      requestAnimationFrame(()=>t.classList.add('show'));
      timer=setTimeout(()=>{ t.classList.remove('show'); }, kind==='bad'?3200:2400);
    };
    window.showToast=window.toast;
  }
  function enhanceCart(){
    if(document.body.dataset.page!=='cashier') return;
    const card=document.querySelector('#cashierRoot>.card:first-child'); if(card) card.classList.add('ct-smart-cart-card');
    const title=document.querySelector('.cashier-cart-toolbar .section-title'); if(title && !title.dataset.ctCartTitle){title.dataset.ctCartTitle='1'; title.innerHTML=svg('shopping-basket')+'<span>السلة الذكية</span>';}
    const barcode=document.getElementById('cashierBarcode'); if(barcode && !barcode.closest('.ct-barcode-wrapper')){
      const field=barcode.closest('.field'); if(field) field.classList.add('ct-barcode-section');
      const wrap=document.createElement('div'); wrap.className='ct-barcode-wrapper';
      barcode.parentNode.insertBefore(wrap, barcode); wrap.appendChild(barcode); wrap.insertAdjacentHTML('afterbegin', svg('barcode'));
    }
  }
  function run(root=document){ ensureMobileClose(); normalizeMenuLabels(); convert(root); iconizeActions(root); enhanceCart(); }
  function ready(fn){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn,{once:true}):fn();}
  ready(()=>{
    installToastPatch(); run(document); closeSiblingSidebarGroups();
    setTimeout(()=>run(document),250); setTimeout(()=>run(document),900);
    let queued=false;
    new MutationObserver(ms=>{ if(queued) return; queued=true; requestAnimationFrame(()=>{ queued=false; for(const m of ms){ m.addedNodes&&m.addedNodes.forEach(n=>{ if(n.nodeType===1) run(n); }); } ensureMobileClose(); normalizeMenuLabels(); }); }).observe(document.documentElement,{childList:true,subtree:true});
  });
})();


/* ==========================================================
   v195.3 behavioral fixes on top of v195.2
   ========================================================== */
(function(){
  'use strict';
  const SVG={
    settings:'<span class="ct-svg-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M12 8.25a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z"></path><path d="M19.1 13.9c.08-.62.08-1.18 0-1.8l2-1.45-2-3.46-2.36.95a8.3 8.3 0 0 0-1.55-.9L14.85 4h-5.7l-.34 3.24c-.55.23-1.07.53-1.55.9L4.9 7.19l-2 3.46 2 1.45a7.4 7.4 0 0 0 0 1.8l-2 1.45 2 3.46 2.36-.95c.48.37 1 .67 1.55.9l.34 3.24h5.7l.34-3.24c.55-.23 1.07-.53 1.55-.9l2.36.95 2-3.46-2-1.45Z"></path></svg></span>',
    reports:'<span class="ct-svg-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M4 19h16"></path><path d="M6 16l3.8-4.6 4 2.8L19 7"></path><path d="M17 7h2v2"></path></svg></span>',
    close:'<span class="ct-svg-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M6 6l12 12M18 6L6 18"></path></svg></span>'
  };
  function ready(fn){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn,{once:true}):fn();}
  function setIcon(el,html){ if(!el) return; if(el.dataset && el.dataset.ctIconHtml===html) return; if(el.innerHTML===html){ if(el.dataset) el.dataset.ctIconHtml=html; return; } el.innerHTML=html; if(el.dataset) el.dataset.ctIconHtml=html; }
  function polishIcons(){
    document.querySelectorAll('.side-group[data-side-group="settings"] .side-group-toggle .nav-ico,.side-links a[href="settings.html"] .nav-ico,#sidebar.ct-v193-sidebar .ct-menu-item[data-key="settings"] .ct-main-icon').forEach(el=>setIcon(el,SVG.settings));
    document.querySelectorAll('.top-actions [data-ct-settings],.top-actions a[href="settings.html"]').forEach(el=>{
      if(el.dataset.ctSettingsPolished==='1') return;
      const hasLabel=!!el.querySelector('span:not(.ct-svg-icon)');
      if(!hasLabel){ setIcon(el,SVG.settings); }
      else{
        const old=el.querySelector('.ct-svg-icon,i,svg'); if(old) old.remove();
        el.insertAdjacentHTML('afterbegin',SVG.settings);
      }
      el.dataset.ctSettingsPolished='1';
    });
    document.querySelectorAll('.side-group[data-side-group="reports"] .side-group-toggle .nav-ico,#sidebar.ct-v193-sidebar .ct-menu-item[data-key="reports"] .ct-main-icon').forEach(el=>setIcon(el,SVG.reports));
    const c=document.getElementById('closeSide'); if(c){ c.classList.remove('hide-mobile'); c.setAttribute('title','إغلاق القائمة'); c.setAttribute('aria-label','إغلاق القائمة'); setIcon(c,SVG.close); }
  }
  function closeAllCustomSelects(){
    document.querySelectorAll('.ct-custom-select-container.open,.smart-select.open').forEach(x=>x.classList.remove('open'));
    document.querySelectorAll('.ct-select-options-list.open,.select2-container--open').forEach(x=>x.classList.remove('open'));
  }
  function closeDropdownsOnOutside(){
    document.addEventListener('pointerdown',function(e){
      const inSelect=e.target.closest && (e.target.closest('.ct-custom-select-container') || e.target.closest('.ct-select-options-list') || e.target.closest('.suggest-wrap') || e.target.closest('.suggest-panel') || e.target.closest('.suggest-item'));
      if(!inSelect) closeAllCustomSelects();
      const inSidebar=e.target.closest && e.target.closest('#sidebar,.sidebar,#menuBtn');
      if(!inSidebar){ document.querySelectorAll('.side-group.open,#sidebar.ct-v193-sidebar .ct-menu-item.open').forEach(g=>g.classList.remove('open')); }
    },true);
    document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeAllCustomSelects(); },true);
  }
  function classifyButtons(root=document){
    const base=root.querySelectorAll?root:document;
    base.querySelectorAll('button,a').forEach(btn=>{
      const t=[btn.textContent,btn.title,btn.getAttribute('aria-label'),btn.dataset.actionIcon,btn.dataset.action,btn.dataset.act,btn.className].join(' ').toLowerCase();
      if(/pdf|بي دي اف/.test(t)){btn.classList.add('ct-action-pdf');btn.dataset.actionIcon=btn.dataset.actionIcon||'pdf';}
      if(/excel|xlsx|xls|إكسل|اكسل/.test(t)){btn.classList.add('ct-action-excel');btn.dataset.actionIcon=btn.dataset.actionIcon||'excel';}
      if(/طباعة|print/.test(t)){btn.classList.add('ct-action-print');btn.dataset.actionIcon=btn.dataset.actionIcon||'print';}
      if(/صورة|image|png|jpg/.test(t)){btn.classList.add('ct-action-image');btn.dataset.actionIcon=btn.dataset.actionIcon||'image';}
      const isTextAction=btn.closest('.actions,td,table,.table-wrap') && !btn.classList.contains('ct-table-action-icon') && !btn.classList.contains('action-icon-btn') && btn.textContent.trim().length>1;
      if(isTextAction) btn.classList.add('ct-text-action-visible');
    });
  }
  function cleanUserLabels(){
    document.querySelectorAll('.side-group[data-side-group="users"] .side-group-toggle').forEach(btn=>{
      const labels=[...btn.children].filter(x=>x.matches('span:not(.nav-ico):not(.chev)'));
      labels.forEach((x,i)=>{ if(i===0) x.textContent='المستخدمين'; else x.remove(); });
    });
    document.querySelectorAll('#sidebar.ct-v193-sidebar .ct-menu-item[data-key="people"] .ct-menu-text').forEach(x=>x.textContent='المستخدمين');
  }
  function hardenToast(){
    let timer=0;
    document.querySelectorAll('.toast,#toast').forEach(t=>{t.style.pointerEvents='none';});
    const infer=(msg,type)=>{
      type=String(type||'ok').toLowerCase(); msg=String(msg||'');
      if(['bad','error','danger'].includes(type) || /خطأ|فشل|غير متوفر|لا يوجد|اختر|مطلوب|فارغ|الرجاء/.test(msg)) return 'bad';
      if(['warn','warning'].includes(type) || /تنبيه|تحذير/.test(msg)) return 'warn';
      return 'ok';
    };
    window.toast=function(msg,type='ok'){
      const t=document.getElementById('toast') || (()=>{const d=document.createElement('div');d.id='toast';d.className='toast';document.body.appendChild(d);return d;})();
      const kind=infer(msg,type); let out=String(msg||'');
      if(kind==='bad' && out && !/^خطأ[:：]/.test(out)) out='خطأ: '+out;
      clearTimeout(timer);
      t.textContent=out;
      t.className='toast ct-toast-pro '+(kind==='bad'?'bad ct-bad':kind==='warn'?'warn ct-warn':'ct-ok');
      t.dataset.toastType=kind;
      t.style.pointerEvents='none';
      t.setAttribute('role',kind==='bad'?'alert':'status');
      t.setAttribute('aria-live',kind==='bad'?'assertive':'polite');
      requestAnimationFrame(()=>t.classList.add('show'));
      timer=setTimeout(()=>{ t.classList.remove('show'); }, kind==='bad'?3300:2300);
      return false;
    };
    window.showToast=window.toast;
  }
  function protectCashierCart(){
    if(document.body.dataset.page!=='cashier') return;
    document.querySelectorAll('#cartLines select.ct-native-select').forEach(sel=>{
      sel.style.display='inline-flex'; sel.style.width='auto'; sel.style.minWidth='0';
      const wrap=sel.nextElementSibling; if(wrap && wrap.classList.contains('ct-custom-select-container')) wrap.style.display='none';
    });
  }
  function run(root=document){polishIcons(); classifyButtons(root); cleanUserLabels(); protectCashierCart();}
  ready(()=>{
    hardenToast(); run(document); closeDropdownsOnOutside();
    setTimeout(()=>run(document),200); setTimeout(()=>run(document),900);
    let q=false,pending=[]; new MutationObserver(ms=>{ ms.forEach(m=>m.addedNodes&&m.addedNodes.forEach(n=>{ if(n.nodeType===1) pending.push(n); })); if(q) return; q=true; requestAnimationFrame(()=>{ q=false; const batch=pending.splice(0,80); batch.forEach(n=>run(n)); }); }).observe(document.documentElement,{childList:true,subtree:true});
  });
})();


/* v195.4 smooth interaction fixes */
(function(){
  function ready(fn){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn,{once:true}):fn();}
  function closeOpenSelects(e){
    const inside=e.target && e.target.closest && e.target.closest('.smart-select,.ct-custom-select-container,.ct-select-options-list,.suggest-wrap,.suggest-panel,.suggest-item,select');
    if(!inside){
      document.querySelectorAll('.smart-select.open,.ct-custom-select-container.open').forEach(x=>x.classList.remove('open'));
      }
  }
  function cleanupBlockingLayers(){
    document.querySelectorAll('.toast,#toast').forEach(t=>{t.style.pointerEvents='none';});
    document.querySelectorAll('.overlay:not(.show),.modal-backdrop:not(.show),#sideOverlay:not(.show)').forEach(x=>{x.style.pointerEvents='none';});
    document.querySelectorAll('.overlay.show,#sideOverlay.show,.modal-backdrop.show').forEach(x=>{x.style.pointerEvents='auto';});
    const side=document.getElementById('sidebar'), overlay=document.getElementById('sideOverlay');
    if(overlay && !side?.classList.contains('show')) overlay.classList.remove('show');
  }
  function makeTextActionsReadable(root=document){
    const base=root.querySelectorAll?root:document;
    base.querySelectorAll('button,a').forEach(btn=>{
      const txt=(btn.textContent||'').trim();
      const t=[txt,btn.title,btn.getAttribute('aria-label'),btn.dataset.action,btn.className].join(' ');
      if(/pdf|بي دي اف/i.test(t)){btn.classList.add('ct-action-pdf');btn.dataset.actionIcon=btn.dataset.actionIcon||'pdf';}
      if(/excel|xlsx|xls|إكسل|اكسل/i.test(t)){btn.classList.add('ct-action-excel');btn.dataset.actionIcon=btn.dataset.actionIcon||'excel';}
      if(/طباعة|print/i.test(t)){btn.classList.add('ct-action-print');btn.dataset.actionIcon=btn.dataset.actionIcon||'print';}
      if(/صورة|image|png|jpg/i.test(t)){btn.classList.add('ct-action-image');btn.dataset.actionIcon=btn.dataset.actionIcon||'image';}
      if(txt.length>1 && btn.closest('td,.actions,.toolbar,.table-wrap')) btn.classList.add('ct-text-action-visible');
    });
  }
  function run(root=document){cleanupBlockingLayers();makeTextActionsReadable(root);}
  ready(()=>{
    document.addEventListener('pointerdown',closeOpenSelects,true);
    document.addEventListener('click',()=>setTimeout(cleanupBlockingLayers,0),true);
    run(document); setTimeout(()=>run(document),500); setTimeout(()=>run(document),1500);
    let lock=false; new MutationObserver(ms=>{
      if(lock) return; lock=true;
      requestAnimationFrame(()=>{lock=false; ms.forEach(m=>m.addedNodes&&m.addedNodes.forEach(n=>{if(n.nodeType===1) run(n)}));});
    }).observe(document.documentElement,{childList:true,subtree:true});
  });
})();


/* v195.5 responsiveness and purchase suggestion safety */
(function(){
  'use strict';
  function ready(fn){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn,{once:true}):fn();}
  function n(v){return (window.App&&App.n)?App.n(v):Number(String(v??0).replace(/[^\d.\-]/g,'')||0)}
  function coll(k){return (window.App&&App.coll)?App.coll(k):[];}
  function fillPurchaseRow(tr,p){
    if(!tr||!p) return false;
    const q=s=>tr.querySelector(s);
    q('.plProductId') && (q('.plProductId').value=p.id||'');
    q('.plKnownMode') && (q('.plKnownMode').value=(n(p.piecesPerUnit)>1||n(p.unitBuy)>0||n(p.units)>0||p.customUnitId)?'unit-capable':'piece-only');
    q('.plBarcode') && (q('.plBarcode').value=p.unitBarcode||p.barcode||p.pieceBarcode||p.name||'');
    q('.plProductName') && (q('.plProductName').value=p.name||'');
    q('.plPieceBarcode') && (q('.plPieceBarcode').value=p.pieceBarcode||p.barcode||'');
    q('.plUnitBarcode') && (q('.plUnitBarcode').value=p.unitBarcode||'');
    q('.plUnitName') && (q('.plUnitName').value=p.unitName||'');
    q('.plCategory') && (q('.plCategory').value=p.category||'');
    const type=q('.plType'), per=q('.plPerUnit');
    if(type){
      if(n(p.piecesPerUnit)>1||n(p.unitBuy)>0||p.customUnitId){ type.value=[...type.options].some(o=>o.value==='unit')?'unit':type.value; }
      else type.value='piece';
      type.dispatchEvent(new Event('change',{bubbles:true}));
    }
    if(per) per.value=n(p.piecesPerUnit)||1;
    const unitSel=type && (type.value==='unit'||String(type.value).startsWith('custom:'));
    q('.plCost') && (q('.plCost').value=unitSel?(n(p.unitBuy)||n(p.purchasePrice)*(n(p.piecesPerUnit)||1)):n(p.purchasePrice));
    q('.plSale') && (q('.plSale').value=unitSel?(n(p.unitSale)||n(p.salePrice)*(n(p.piecesPerUnit)||1)):n(p.salePrice));
    if(p.expiryDate && q('.plExpiry')) q('.plExpiry').value=p.expiryDate;
    ['input','change'].forEach(ev=>tr.dispatchEvent(new Event(ev,{bubbles:true})));
    const panel=tr.querySelector('.plSuggest'); if(panel) panel.classList.remove('show');
    if(window.toast) window.toast('تم تعبئة المنتج تلقائياً');
    return true;
  }
  function handlePick(e){
    const item=e.target && e.target.closest && e.target.closest('.plSuggest [data-pid], .suggest-panel.plSuggest [data-pid]');
    if(!item) return;
    const tr=item.closest('tr');
    const p=coll('products').find(x=>String(x.id)===String(item.dataset.pid));
    if(!p) return;
    fillPurchaseRow(tr,p);
    e.preventDefault();
    e.stopImmediatePropagation();
  }
  ready(function(){
    if(document.body.dataset.page==='purchaseEntry'){
      document.addEventListener('pointerdown',handlePick,true);
      document.addEventListener('click',handlePick,true);
      document.addEventListener('touchend',handlePick,true);
    }
  });
})();

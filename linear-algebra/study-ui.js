(function () {
  'use strict';
  const main = document.querySelector('main'), side = document.querySelector('aside');
  if (!main || !side) return;
  document.body.classList.add('study-enhanced');
  const course = document.body.dataset.studyCourse || 'linear';
  // Keep the stored lesson IDs stable across the offline and public addresses.
  function pageFile(path) {
    const page = path.split(/[?#]/, 1)[0].split('/').pop() || 'index';
    return page.endsWith('.html') ? page : page + '.html';
  }
  const file = pageFile(decodeURIComponent(location.pathname));
  const isLesson = /^lesson-\d\d\.html$/.test(file), isHome = file === 'index.html';
  const catalog = Array.isArray(window.StudyCatalog) ? window.StudyCatalog : [];
  const lessons = catalog.filter(x => !x.url.includes('#') && /^lesson-\d\d\.html$/.test(pageFile(x.url)));
  const validLessons = new Set(lessons.map(x => pageFile(x.url)));
  const key = 'math-study-v3:' + course + ':' + location.pathname.slice(0, location.pathname.lastIndexOf('/') + 1);
  let canStore = true, state = {done:[], size:'normal', tone:'white', last:null, sidebarCollapsed:false, sidebarWidth:null};
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && typeof saved === 'object') {
      state.done = Array.isArray(saved.done) ? saved.done.filter(x => validLessons.has(x)) : [];
      if (['normal','large','larger'].includes(saved.size)) state.size = saved.size;
      if (['white','paper'].includes(saved.tone)) state.tone = saved.tone;
      if (typeof saved.sidebarCollapsed === 'boolean') state.sidebarCollapsed = saved.sidebarCollapsed;
      if (Number.isFinite(saved.sidebarWidth)) state.sidebarWidth = saved.sidebarWidth;
      if (saved.last && validLessons.has(saved.last.file)) state.last = {file:saved.last.file, hash: typeof saved.last.hash === 'string' && /^#[\w-]+$/.test(saved.last.hash) ? saved.last.hash : '', at:Number(saved.last.at)||0};
    }
    localStorage.setItem(key, JSON.stringify(state));
  } catch (_) { canStore = false; }
  const el = (tag, cls, text) => { const n=document.createElement(tag); if(cls)n.className=cls; if(text!==undefined)n.textContent=text; return n; };
  const button = (text, label) => {const b=el('button','study-button',text); b.type='button'; if(label)b.setAttribute('aria-label',label); return b;};
  // Update only the field changed by this page; another open lesson may hold newer records.
  const latest = () => { try{return JSON.parse(localStorage.getItem(key)||'null')||{};}catch(_){return {};} };
  const save = (fields = ['last']) => {
    if(!canStore)return;
    try{
      const fresh=latest();
      fields.forEach(field=>{
        if(field==='last'&&(!state.last||(fresh.last?.at||0)>(state.last.at||0)))return;
        fresh[field]=state[field];
      });
      localStorage.setItem(key,JSON.stringify(fresh));
    }catch(_){canStore=false;storageWarning.hidden=false;}
  };
  document.body.dataset.studySize=state.size; document.body.dataset.studyTone=state.tone;
  document.body.classList.toggle('study-sidebar-collapsed',state.sidebarCollapsed);
  if(isHome)document.body.classList.add('study-home');

  const header=el('header','study-header');
  const brand=el('div','study-header-brand');
  const menu=button('','打开课程目录'); menu.classList.add('study-menu-button'); menu.setAttribute('aria-expanded','false');
  menu.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/><path class="study-menu-chevron" d="m16 9-3 3 3 3"/></svg>';
  side.id=side.id||'study-course-navigation'; menu.setAttribute('aria-controls',side.id);
  const courseTitle = el('a', 'study-course-title', course === 'calculus' ? '微积分' : '线性代数');
  courseTitle.href = side.querySelector('a.brand').getAttribute('href');
  brand.append(menu, courseTitle);

  const tools = el('div', 'study-header-tools');
  const searchButton = button('搜索');
  searchButton.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
  const settingsButton = button('阅读设置');
  settingsButton.setAttribute('aria-expanded', 'false');
  settingsButton.setAttribute('aria-controls', 'study-settings');
  tools.append(searchButton, settingsButton);
  header.append(brand, tools);
  side.before(header);

  const settings = el('section', 'study-settings');
  settings.id = 'study-settings';
  settings.hidden = true;
  settings.setAttribute('aria-label', '阅读设置');
  function choiceRow(label, options, field){
    settings.append(el('span','study-setting-label',label));const row=el('div','study-setting-row');row.setAttribute('role','group');row.setAttribute('aria-label',label);
    options.forEach(([value,text])=>{const b=button(text);b.dataset.value=value;b.setAttribute('aria-pressed',String(state[field]===value));b.addEventListener('click',()=>{state[field]=value;document.body.dataset[field==='size'?'studySize':'studyTone']=value;row.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));save([field]);});row.append(b);});settings.append(row);
  }
  choiceRow('文字大小',[['normal','标准'],['large','大'],['larger','更大']],'size');
  choiceRow('页面底色',[['white','白色'],['paper','暖色']],'tone');
  const focusButton = button('专注阅读');
  focusButton.setAttribute('aria-pressed', 'false');
  const storageWarning = el('p', 'study-storage-warning', '当前浏览器无法保存阅读设置和进度。');
  storageWarning.setAttribute('role', 'status');
  storageWarning.hidden = canStore;
  settings.append(focusButton, storageWarning);
  header.append(settings);

  function setSettings(open) {
    settings.hidden = !open;
    settingsButton.setAttribute('aria-expanded', String(open));
  }
  settingsButton.addEventListener('click', () => setSettings(settings.hidden));
  document.addEventListener('click', e => {
    if (!settings.hidden && !settings.contains(e.target) && !settingsButton.contains(e.target)) setSettings(false);
  });

  const separator = el('div', 'study-resize-handle');
  separator.tabIndex = 0;
  separator.setAttribute('role', 'separator');
  separator.setAttribute('aria-orientation', 'vertical');
  separator.setAttribute('aria-controls', side.id);
  separator.setAttribute('aria-label', '调整侧栏宽度');
  side.after(separator);

  const desktop = matchMedia('(min-width: 751px)');
  const minSidebarWidth = 196;
  let displayedWidth, drag = null, mobileScroll = null;

  function maxSidebarWidth() {
    return Math.min(420, document.documentElement.clientWidth - 500);
  }

  function updateSidebarWidth() {
    if (!desktop.matches) return;
    const defaultWidth = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--study-sidebar'));
    const max = maxSidebarWidth();
    displayedWidth = Math.round(Math.max(minSidebarWidth, Math.min(max, state.sidebarWidth ?? defaultWidth)));
    document.body.style.setProperty('--study-sidebar', displayedWidth + 'px');
    separator.setAttribute('aria-valuemin', String(minSidebarWidth));
    separator.setAttribute('aria-valuemax', String(max));
    separator.setAttribute('aria-valuenow', String(displayedWidth));
  }

  function resizeSidebar(width) {
    state.sidebarWidth = Math.round(Math.max(minSidebarWidth, Math.min(maxSidebarWidth(), width)));
    updateSidebarWidth();
  }

  separator.addEventListener('pointerdown', e => {
    if (e.button !== 0 || drag) return;
    e.preventDefault();
    separator.focus({preventScroll:true});
    separator.setPointerCapture(e.pointerId);
    drag = {id:e.pointerId, x:e.clientX, width:displayedWidth, savedWidth:state.sidebarWidth};
    document.body.classList.add('study-resizing');
  });
  separator.addEventListener('pointermove', e => {
    if (drag?.id === e.pointerId) resizeSidebar(drag.width + e.clientX - drag.x);
  });
  function finishDrag(e) {
    if (drag?.id !== e.pointerId) return;
    if (e.type === 'pointerup') {
      if (state.sidebarWidth !== drag.savedWidth) save(['sidebarWidth']);
    } else {
      state.sidebarWidth = drag.savedWidth;
      updateSidebarWidth();
    }
    drag = null;
    document.body.classList.remove('study-resizing');
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => separator.addEventListener(type, finishDrag));
  separator.addEventListener('keydown', e => {
    const widths = {ArrowLeft:displayedWidth-16, ArrowRight:displayedWidth+16, Home:minSidebarWidth, End:maxSidebarWidth()};
    if (!Object.hasOwn(widths, e.key)) return;
    e.preventDefault();
    resizeSidebar(widths[e.key]);
    save(['sidebarWidth']);
  });

  function syncSidebarControl() {
    const expanded = desktop.matches
      ? !state.sidebarCollapsed && !document.body.classList.contains('study-focus')
      : mobileScroll !== null;
    const label = expanded ? '收起目录' : '展开目录';
    menu.setAttribute('aria-expanded', String(expanded));
    menu.setAttribute('aria-label', label);
    menu.title = label;
  }

  function closeMobileNav(restoreScroll = true) {
    if (mobileScroll === null) return;
    const scroll = mobileScroll;
    mobileScroll = null;
    if (side.contains(document.activeElement)) menu.focus({preventScroll:true});
    document.body.classList.remove('study-mobile-nav-open');
    syncSidebarControl();
    if (restoreScroll) window.scrollTo({top:scroll, behavior:'instant'});
  }

  function setFocus(on) {
    closeMobileNav();
    document.body.classList.toggle('study-focus', on);
    focusButton.setAttribute('aria-pressed', String(on));
    syncSidebarControl();
  }
  focusButton.addEventListener('click', () => {
    setFocus(!document.body.classList.contains('study-focus'));
    setSettings(false);
    settingsButton.focus({preventScroll:true});
  });

  menu.addEventListener('click', () => {
    setSettings(false);
    if (!desktop.matches) {
      if (mobileScroll !== null) closeMobileNav();
      else {
        mobileScroll = window.scrollY;
        document.body.classList.add('study-mobile-nav-open');
        syncSidebarControl();
        window.scrollTo({top:0, behavior:'instant'});
      }
      return;
    }
    if (document.body.classList.contains('study-focus')) {
      setFocus(false);
      state.sidebarCollapsed = false;
    } else {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    }
    document.body.classList.toggle('study-sidebar-collapsed', state.sidebarCollapsed);
    save(['sidebarCollapsed']);
    syncSidebarControl();
  });
  side.addEventListener('click', e => {
    if (e.target.closest('a') && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) closeMobileNav(false);
  });
  desktop.addEventListener('change', () => {
    closeMobileNav();
    syncSidebarControl();
  });
  window.addEventListener('resize', updateSidebarWidth);
  updateSidebarWidth();
  syncSidebarControl();

  const dialog=el('dialog','study-dialog');dialog.setAttribute('aria-labelledby','study-search-title');
  const searchHead=el('div','study-search-head'),searchTitle=el('div','study-search-title');
  const title=el('h2','','课程搜索');title.id='study-search-title';const closeSearch=button('关闭','关闭搜索');searchTitle.append(title,closeSearch);
  const input=el('input','study-search-input');input.type='search';input.placeholder='搜索课程、概念或图解…';input.setAttribute('aria-label','搜索课程、概念或图解');
  const status=el('p','study-search-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  searchHead.append(searchTitle,input,status);const results=el('ul','study-results');dialog.append(searchHead,results);document.body.append(dialog);
  function search(){
    const words=input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const matches=catalog.map((item,i)=>({item,i,score:words.reduce((sum,w)=>sum+(item.title.toLocaleLowerCase().includes(w)?4:0)+(item.group.toLocaleLowerCase().includes(w)?1:0),item.url.includes('#')?0:2)})).filter(({item})=>words.every(w=>(item.title+' '+item.group+' '+(item.keywords||'')).toLocaleLowerCase().includes(w))).sort((a,b)=>b.score-a.score||a.i-b.i);
    const shown=(words.length?matches:matches.filter(x=>!x.item.url.includes('#'))).slice(0,40);
    results.replaceChildren();
    status.textContent = !words.length ? '' : matches.length ? '找到 ' + matches.length + ' 项' + (matches.length > 40 ? '，显示前 40 项' : '') : '没有找到相关内容。';
    shown.forEach(({item})=>{const li=el('li'),a=el('a');a.href=item.url;a.append(el('strong','',item.title),el('span','',item.group));li.append(a);results.append(li);});
  }
  function openSearch(){closeMobileNav();setSettings(false);search();dialog.showModal();input.focus();}
  searchButton.addEventListener('click',openSearch);closeSearch.addEventListener('click',()=>dialog.close());input.addEventListener('input',search);
  input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('a')?.focus();}});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!dialog.open)openSearch();}
    if (e.key === 'Escape' && !dialog.open) {
      if (!settings.hidden) {
        setSettings(false);
        settingsButton.focus();
      } else if (mobileScroll !== null) {
        closeMobileNav();
      }
    }
  });

  // Keep section anchors for saved reading positions.
  const headings = isLesson ? [...main.querySelectorAll('h2')] : [];
  headings.forEach((heading, index) => {
    if (!heading.id) heading.id = 'study-section-' + index;
  });

  function doneMarks(){
    document.querySelectorAll('a.lesson-row').forEach(a=>{const num=a.querySelector('.num');if(!num)return;const done=state.done.includes(pageFile(a.getAttribute('href')));num.classList.toggle('study-done-mark',done);num.title=done?'已完成':'';if(done)num.setAttribute('aria-label',num.textContent+'，已完成');else num.removeAttribute('aria-label');});
  }
  doneMarks();
  if(isLesson){
    state.last={file,hash:location.hash,at:Date.now()};save();
    const completion = el('div', 'study-completion');
    const doneButton = button('');
    completion.append(doneButton);
    const pager = main.querySelector('.pager');
    if (pager) pager.before(completion);
    else main.append(completion);
    function sync() {
      const done = state.done.includes(file);
      doneButton.textContent = done ? '已完成' : '标记完成';
      doneButton.setAttribute('aria-pressed', String(done));
    }
    sync();
    doneButton.addEventListener('click',()=>{const completing=!state.done.includes(file);const fresh=canStore?latest():state;const done=new Set((Array.isArray(fresh.done)?fresh.done:[]).filter(x=>validLessons.has(x)));if(completing)done.add(file);else done.delete(file);state.done=[...done];save(['done']);sync();doneMarks();});
  }
  if (isHome) {
    const start = main.querySelector('a.primary');
    const last = state.last && lessons.find(lesson => pageFile(lesson.url) === state.last.file);
    if (start && pageFile(start.getAttribute('href')) === 'lesson-00.html' && last) {
      start.href = last.url + state.last.hash;
      start.textContent = '继续学习';
      start.title = last.title;
      start.insertAdjacentElement('afterend', el('span', 'study-course-progress', '已完成 ' + state.done.length + ' / ' + lessons.length + ' 课'));
    }
  }

  let scheduled = false;
  function updateScroll() {
    scheduled = false;
    if (!isLesson || state.last?.file !== file || document.hidden || mobileScroll !== null) return;
    const heading = headings.findLast(h => h.getBoundingClientRect().top <= 140);
    if (heading) state.last.hash = '#' + heading.id;
    state.last.at = Date.now();
  }
  if (isLesson) addEventListener('scroll', () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(updateScroll);
    }
  }, {passive:true});
  addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});updateScroll();
})();

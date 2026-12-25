/* Approved teacher menu, 28 November 2026. Keep the original manual action alive. */
(() => {
  if (window.TaalrouteTeacherMenu) return;
  const destinations = {
    studio: 'https://studio.taalroute.nl/#/apps',
    muziek: 'https://studio.taalroute.nl/#/apps/muziek/materialen',
    actief: 'https://studio.taalroute.nl/#/apps/actief/materialen',
    digibord: 'https://studio.taalroute.nl/#/apps/digibord/materialen',
    spreektijd: 'https://spreektijd.taalroute.nl/docent/',
    klankstudio: 'https://studio.taalroute.nl/#/apps/klankstudio/materialen',
    missies: 'https://missies.taalroute.nl/#docent',
    oppad: 'https://oppad.taalroute.nl/docent/',
    theaterlezen: 'https://studio.taalroute.nl/#/apps/theaterlezen/materialen',
    zinnen: 'https://zinnen.taalroute.nl/docent/',
    klink: 'https://klink.taalroute.nl/#teacher/plus',
    scenario: 'https://studio.taalroute.nl/#/apps/scenario/materialen',
    lexicon: 'https://studio.taalroute.nl/#/apps/lexicon/materialen'
  };
  const paths = {
    book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    teacher: '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>'
  };
  const icon = key => '<svg aria-hidden="true" focusable="false" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[key]+'</svg>';
  function mount(panel, manual, appId, teacherHref = destinations[appId]) {
    if (!panel || !manual || panel.querySelector('.tr-teacher-shortcuts')) return;
    const group = document.createElement('div');
    group.className = 'tr-teacher-shortcuts';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Voor docenten');
    const guide = document.createElement('button');
    guide.type = 'button';
    guide.className = 'tr-teacher-shortcut';
    guide.style.setProperty('border-radius', '6px', 'important');
    guide.innerHTML = icon('book')+'<span>Docentenhandleiding</span>';
    // Forward to the real action: dialogs, client routes and context links keep their handlers.
    guide.addEventListener('click', () => manual.click());
    manual.dataset.teacherMenuOriginal = '';
    group.append(guide);
    if (teacherHref) {
      const teacher = document.createElement('a');
      teacher.className = 'tr-teacher-shortcut';
      teacher.style.setProperty('border-radius', '6px', 'important');
      teacher.href = teacherHref;
      teacher.innerHTML = icon('teacher')+'<span>Klink+docent</span>';
      if (new URL(teacher.href).origin !== location.origin) {
        teacher.target = '_blank';
        teacher.rel = 'noopener noreferrer';
      }
      group.append(teacher);
      const syncTeacher = () => {
        if (location.hash === '#teacher/plus') teacher.remove();
        else if (!teacher.isConnected) group.append(teacher);
      };
      syncTeacher();
      window.addEventListener('hashchange',syncTeacher);
      for (const link of panel.querySelectorAll('a')) {
        if (link !== manual && link.href === teacher.href && /^(voor docenten|docentgedeelte|klink\+docent)$/i.test(link.textContent.trim())) link.dataset.teacherMenuDuplicate = '';
      }
    }
    panel.prepend(group);
    // Finish after the initial header layout; later layouts explicitly keep this group first.
    queueMicrotask(() => { if (group.parentElement === panel && panel.firstElementChild !== group) panel.prepend(group); });
  }
  window.TaalrouteTeacherMenu = {mount};
})();

/* The extended share dialog is loaded only after the user chooses Delen. */
(() => {
  const script=document.currentScript;
  const id=script?.dataset.shareApp || location.hostname.split('.')[0];
  if (!["studio", "muziek", "digibord", "actief", "spreektijd", "klankstudio", "missies", "oppad", "theaterlezen", "zinnen", "lexicon", "scenario", "klink"].includes(id) || window.TaalrouteShare) return;
  const source=new URL('share-controls.d95820c57342f651.js',script.src).href;
  const icon="<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><path d=\"m8.59 13.51 6.83 3.98m-.01-10.98-6.82 3.98\"/></svg>";
  let pending,instance;
  function load(){
    if(instance)return Promise.resolve(instance);
    if(pending)return pending;
    pending=new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src=source;tag.async=true;
      const finish=error=>{
        clearTimeout(timer);tag.onload=tag.onerror=null;
        if(error){tag.remove();reject(error);return;}
        try{instance=window.TaalrouteShareDialog.create(script,id);resolve(instance);}catch(error){reject(error);}
      };
      const timer=setTimeout(()=>finish(new Error('Share loading timed out')),15000);
      tag.onload=()=>finish();tag.onerror=()=>finish(new Error('Share unavailable'));
      document.head.append(tag);
    }).catch(error=>{pending=undefined;throw error;});
    return pending;
  }
  function mount(panel){
    if(!panel || panel.querySelector('[data-share-app-trigger]'))return;
    const old=id==='klankstudio'?panel.querySelector('#share-open'):null;
    const button=document.createElement('button');button.type='button';button.dataset.shareAppTrigger=id;
    button.innerHTML=icon+'<span>Delen</span>';
    if(old){old.hidden=true;old.after(button);}else panel.append(button);
    let busy=false,message;
    button.addEventListener('click',async()=>{
      if(busy)return;
      busy=true;button.setAttribute('aria-busy','true');message?.remove();
      try{const dialog=await load();if(button.isConnected)dialog.open(panel,button);}
      catch{
        if(button.isConnected){message=document.createElement('p');message.className='tr-menu-message';message.setAttribute('role','status');message.textContent='Delen kon niet worden geladen. Probeer opnieuw.';button.after(message);}
      }finally{busy=false;button.removeAttribute('aria-busy');}
    });
  }
  window.TaalrouteShare={mount};
})();

/* Shared menu presentation; original application controls and handlers stay intact. */
(() => {
  if (window.TaalrouteMenu) return;
  const paths = {
    'notebook-text': '<path d="M2 6h4M2 10h4M2 14h4M2 18h4"/><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9.5 8h5M9.5 12H16M9.5 16H14"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/>',
    moon: '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6.25 6.25 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
    monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>',
    'arrow-up-right': '<path d="M7 7h10v10M7 17 17 7"/>'
  };
  const icon = name => `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name] || ''}</svg>`;
  const teacherMenuApp = document.currentScript?.dataset.shareApp || location.hostname.split('.')[0];
  const labels = {light: 'Licht', dark: 'Donker', system: 'Volg apparaat'};
  function mount(panel, manual) {
    if (!panel || panel.classList.contains('tr-settings-panel')) return;
    panel.classList.add('tr-settings-panel');
    manual ||= panel.querySelector('a');
    if (manual) {
      manual.classList.add('tr-menu-manual');
      manual.innerHTML = icon('notebook-text') + '<span>Docentenhandleiding</span>' + (manual.target === '_blank' ? icon('arrow-up-right') : '');
      panel.prepend(manual);
    }
    window.TaalrouteTeacherMenu.mount(panel, manual, teacherMenuApp);
    if (!window.TaalrouteAppearance) return;
    const appearance = document.createElement('div');
    appearance.className = 'tr-menu-appearance';
    appearance.innerHTML = '<div class="tr-menu-modes" role="group" aria-label="Kleur van menubalk">' + Object.entries(labels).map(([mode,label]) => `<button type="button" data-appearance-choice="${mode}" aria-label="${label}" title="${label}" aria-pressed="false">${icon(mode === 'light' ? 'sun' : mode === 'dark' ? 'moon' : 'monitor')}</button>`).join('') + '</div><p class="tr-menu-message" role="status"></p>';
    const shortcuts=panel.querySelector('.tr-teacher-shortcuts');
    if(shortcuts) shortcuts.after(appearance); else panel.prepend(appearance);
    appearance.addEventListener('click', event => { const button = event.target.closest('[data-appearance-choice]'); if (button) window.TaalrouteAppearance.set(button.dataset.appearanceChoice); });
    sync(appearance);
    window.TaalrouteShare?.mount(panel);
  }
  function sync(appearance) {
      const api = window.TaalrouteAppearance;

      appearance.querySelectorAll('[data-appearance-choice]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.appearanceChoice === api.preference)));
      appearance.querySelector('.tr-menu-message').textContent = api.message;
  }
  window.addEventListener('taalroute:appearance', () => document.querySelectorAll('.tr-menu-appearance').forEach(sync));
  window.TaalrouteMenu = {mount, icon};
})();

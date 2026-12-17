(() => {
  const buttons=[...document.querySelectorAll('[data-site-theme],[data-theme]')];
  if(!buttons.length) return;
  let theme='toi';
  try { if ((localStorage.getItem('haytour-theme') || localStorage.getItem('bx-theme'))==='sang') theme='sang'; } catch {}
  function apply(t,persist) {
    document.body.classList.toggle('page-light',t==='sang');
    document.body.classList.toggle('page-cine',t==='toi');
    buttons.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.siteTheme||b.dataset.theme)===t)));
    if(persist) try {localStorage.setItem('haytour-theme',t);} catch {}
  }
  apply(theme,false);
  buttons.forEach(b=>b.addEventListener('click',()=>apply(b.dataset.siteTheme||b.dataset.theme,true)));
})();
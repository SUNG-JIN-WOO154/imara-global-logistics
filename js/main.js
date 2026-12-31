(() => {
  const T = window.I18N, LANGS = ['en', 'fr', 'sw'];
  const $ = (s) => document.querySelector(s), $$ = (s) => document.querySelectorAll(s);
  let i = 0;
  const tr = (k) => T[k][i];

  function setLang(lang) {
    i = Math.max(0, LANGS.indexOf(lang));
    document.documentElement.lang = LANGS[i];
    $$('[data-i18n]').forEach((el) => { el.textContent = tr(el.dataset.i18n); });
    $$('[data-alt]').forEach((el) => { el.alt = tr(el.dataset.alt); });
    $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === LANGS[i]));
    document.title = tr('title');
    $('meta[name=description]').content = tr('desc');
    $$('.err').forEach((e) => { if (e.dataset.key) e.textContent = tr(e.dataset.key); });
    const s = $('#status'); if (s.dataset.key) s.textContent = tr(s.dataset.key);
    try { localStorage.setItem('imara-lang', LANGS[i]); } catch (e) {}
  }
  $$('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  let saved = 'en';
  try { saved = localStorage.getItem('imara-lang') || 'en'; } catch (e) {}
  setLang(saved);

  // broken images: hide them, the coloured background remains
  $$('img').forEach((img) => {
    const hide = () => { const box = img.closest('.logo-box'); if (box) box.style.display = 'none'; else img.style.visibility = 'hidden'; };
    img.addEventListener('error', hide);
    if (img.complete && !img.naturalWidth && img.loading !== 'lazy') hide();
  });

  const header = $('header'), burger = $('#burger'), menu = $('#menu');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const closeMenu = () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => burger.setAttribute('aria-expanded', menu.classList.toggle('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  // blocks rise as you scroll, one after the other, and replay on the next pass
  const reveals = [...$$('.reveal')];
  reveals.forEach((el) => {
    if (el.parentElement.matches('.steps,.grid,.dest'))
      el.style.setProperty('--d', ([...el.parentElement.children].indexOf(el) % 4) * 0.15 + 's');
  });
  if ('IntersectionObserver' in window) {
    const enter = new IntersectionObserver((list) => list.forEach((x) => {
      if (x.isIntersecting) x.target.classList.add('in');
    }), { rootMargin: '0px 0px -10% 0px' });
    const leave = new IntersectionObserver((list) => list.forEach((x) => {
      if (!x.isIntersecting && x.boundingClientRect.top > 0) x.target.classList.remove('in');
    }));
    reveals.forEach((el) => { enter.observe(el); leave.observe(el); });
  } else reveals.forEach((el) => el.classList.add('in'));

  // gold progress bar at the top
  const bar = document.body.appendChild(document.createElement('div'));
  bar.id = 'progress';
  const progress = () => { bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; };
  addEventListener('scroll', progress, { passive: true }); progress();

  // small truck driving along each gold and blue band
  $$('.band').forEach((band) => band.insertAdjacentHTML('beforeend',
    '<svg viewBox="0 0 64 32"><path fill="#E8C875" d="M2 4h38v19H2zM43 10h11l8 8v5H43z"/><path fill="#164B82" d="M46 13h7l4 5H46z"/><g fill="#fff" stroke="#C99A35" stroke-width="3"><circle cx="11" cy="25" r="5"/><circle cx="24" cy="25" r="5"/><circle cx="52" cy="25" r="5"/></g></svg>'));

  const form = $('#quote'), status = $('#status');
  const fields = [...form.querySelectorAll('input,select,textarea')];
  function check(el) {
    const v = el.value.trim();
    let key = '';
    if (el.required && !v) key = 'e_req';
    else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) key = 'e_mail';
    else if (el.type === 'tel' && (!/^[+\d\s().-]+$/.test(v) || v.replace(/\D/g, '').length < 7)) key = 'e_phone';
    const out = $('#' + el.id + '-err');
    out.dataset.key = key; out.textContent = key ? tr(key) : '';
    el.setAttribute('aria-invalid', !!key);
    return !key;
  }
  fields.forEach((el) => el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = fields.filter((el) => !check(el));
    status.dataset.key = bad.length ? 'm_bad' : 'm_ok';
    status.textContent = tr(status.dataset.key);
    if (bad.length) return bad[0].focus();
    const lines = fields.map((el) => {
      const label = form.querySelector(`label[for=${el.id}] span`).textContent;
      const value = el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : el.value.trim();
      return `${label}: ${value || '-'}`;
    });
    window.location.href = 'mailto:asbadtt1975@gmail.com?subject=' +
      encodeURIComponent(`${tr('subj')} - ${form.elements.name.value.trim()}`) +
      '&body=' + encodeURIComponent(lines.join('\r\n'));
  });
})();

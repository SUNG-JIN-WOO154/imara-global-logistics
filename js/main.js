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

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((list) => list.forEach((x) => {
      if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); }
    }), { threshold: 0.05 });
    $$('.reveal').forEach((el) => io.observe(el));
  } else $$('.reveal').forEach((el) => el.classList.add('in'));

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
    window.location.href = 'mailto:asbadtt1965@gmail.com?subject=' +
      encodeURIComponent(`${tr('subj')} - ${form.elements.name.value.trim()}`) +
      '&body=' + encodeURIComponent(lines.join('\r\n'));
  });
})();

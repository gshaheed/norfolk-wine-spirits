(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Header shadow once the page scrolls
  const head = $('[data-masthead]');
  const onScroll = () => head && head.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Desktop mega panel: hover with a short close delay, click/keyboard toggles
  $$('.has-panel').forEach((li) => {
    const trigger = $('[data-panel-trigger]', li);
    let t;
    const set = (open) => { li.classList.toggle('is-open', open); trigger.setAttribute('aria-expanded', String(open)); };
    li.addEventListener('mouseenter', () => { clearTimeout(t); set(true); });
    li.addEventListener('mouseleave', () => { t = setTimeout(() => set(false), 160); });
    trigger.addEventListener('click', (e) => { e.preventDefault(); set(!li.classList.contains('is-open')); });
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) set(false); });
    li.addEventListener('keydown', (e) => { if (e.key === 'Escape') { set(false); trigger.focus(); } });
  });

  // Mobile menu
  const menu = $('[data-menu]'), openBtn = $('[data-menu-open]'), closeBtn = $('[data-menu-close]');
  const setMenu = (open) => {
    menu.hidden = !open; openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('input', menu).focus({ preventScroll: true }); else openBtn.focus();
  };
  openBtn && openBtn.addEventListener('click', () => setMenu(true));
  closeBtn && closeBtn.addEventListener('click', () => setMenu(false));
  menu && menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  if (new URLSearchParams(location.search).get('menu') === 'open' && menu) {
    menu.hidden = false; openBtn.setAttribute('aria-expanded', 'true');
    const first = $('[data-disclosure]', menu); first.setAttribute('aria-expanded', 'true'); first.nextElementSibling.hidden = false;
  }
  $$('[data-disclosure]').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open)); b.nextElementSibling.hidden = !open;
  }));

  // Tabs (roving focus)
  const tabs = $$('[data-tab]');
  const select = (tab) => tabs.forEach((t) => {
    const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; select(n); n.focus();
    });
  });

  // Preview cart counter (no real cart in this study)
  let count = 0;
  const counter = $('[data-cart-count]');
  $$('[data-add]').forEach((b) => b.addEventListener('click', () => {
    if (b.classList.contains('is-added')) return;
    b.classList.add('is-added'); b.textContent = 'Added';
    count += 1; counter.textContent = count;
    counter.closest('a').setAttribute('aria-label', `Cart, ${count} item${count === 1 ? '' : 's'}`);
  }));

  // Search never posts in the study
  $$('[data-search]').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));
})();

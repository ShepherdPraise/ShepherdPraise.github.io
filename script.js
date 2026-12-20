// ─── Theme: auto (follows the system) → light → dark ───
(function () {
  const root = document.documentElement;
  const btn = document.querySelector('.theme-btn');
  const label = btn.querySelector('span');
  const MODES = ['auto', 'light', 'dark'];
  const read = () => { try { return localStorage.getItem('theme') || 'auto'; } catch { return 'auto'; } };
  let mode = MODES.includes(read()) ? read() : 'auto';

  const apply = () => {
    if (mode === 'auto') root.removeAttribute('data-theme'); else root.dataset.theme = mode;
    btn.dataset.mode = mode;
    label.textContent = mode[0].toUpperCase() + mode.slice(1);
    btn.setAttribute('aria-label', 'Colour theme: ' + (mode === 'auto' ? 'automatic, follows your system' : mode) + '. Change theme');
  };
  btn.addEventListener('click', () => {
    mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    try { mode === 'auto' ? localStorage.removeItem('theme') : localStorage.setItem('theme', mode); } catch {}
    apply();
  });
  apply();
})();

// ─── Mobile menu ───
(function () {
  const btn = document.querySelector('.menu-btn');
  const menu = document.getElementById('menu');
  const set = (open) => { menu.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Close' : 'Menu'; };
  btn.addEventListener('click', () => set(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); btn.focus(); } });
})();

// ─── Contact form ───
// Messages are delivered by FormSubmit (formsubmit.co) to this address.
const CONTACT_EMAIL = 'Shepherd.Praise.Onoja@gmail.com';
const FORM_ENDPOINT = 'https://formsubmit.co/ajax/' + CONTACT_EMAIL;

async function handleSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const button = form.querySelector('button[type=submit]');
  const status = document.getElementById('form-status');
  const data = Object.fromEntries(new FormData(form));

  const showStatus = (html, isError) => {
    status.innerHTML = html;
    status.classList.toggle('error', isError);
    status.style.display = 'block';
  };

  // Bots fill the hidden field; humans never see it.
  if (data._honey) { showStatus('Message sent. I\'ll reply by email.', false); return; }
  delete data._honey;

  button.disabled = true;
  button.textContent = 'Sending…';
  status.style.display = 'none';

  try {
    const res = await fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        ...data,
        _subject: data.topic + ' enquiry from ' + data.name,
        _replyto: data.email,
        _template: 'table',
      }),
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok || String(result.success) !== 'true') throw new Error(result.message || res.statusText);

    form.reset();
    button.textContent = 'Message sent';
        showStatus('Message sent. I\'ll reply by email.', false);
  } catch (err) {
    button.disabled = false;
    button.textContent = 'Send message';
    showStatus('Sorry, the message couldn\'t be sent. Please email me directly at <a href="mailto:' +
      CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a>.', true);
  }
}

// ─── Custom cursor ───
(function () {
  if (!window.matchMedia('(any-hover: hover) and (any-pointer: fine)').matches) return;
  const root = document.documentElement;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = (name) => {
    const el = document.createElement('div');
    el.className = name;
    el.setAttribute('aria-hidden', 'true');
    el.append(document.createElement('i'));
    document.body.append(el);
    return el;
  };
  const ring = make('cursor-ring');
  const dot = make('cursor-dot');
  const HOVER = 'a, button, label';
  const TEXT = 'input[type="text"], input[type="email"], textarea';
  let mx = 0, my = 0, rx = 0, ry = 0, running = false;

  const place = (el, x, y) => { el.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
  const follow = () => {
    const k = still ? 1 : 0.2;
    rx += (mx - rx) * k; ry += (my - ry) * k;
    place(ring, rx, ry);
    running = Math.abs(mx - rx) + Math.abs(my - ry) > 0.1;
    if (running) requestAnimationFrame(follow);
  };
  const state = (t) => {
    const text = !!(t && t.closest && t.closest(TEXT));
    root.classList.toggle('cursor-text', text);
    root.classList.toggle('cursor-hover', !text && !!(t && t.closest && t.closest(HOVER)));
  };

  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    mx = e.clientX; my = e.clientY;
    if (!root.classList.contains('cursor-visible')) { rx = mx; ry = my; root.classList.add('has-cursor', 'cursor-visible'); }
    place(dot, mx, my);
    state(e.target);
    if (!running) { running = true; requestAnimationFrame(follow); }
  });
  document.addEventListener('scroll', () => { if (root.classList.contains('cursor-visible')) state(document.elementFromPoint(mx, my)); }, { passive: true });
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') root.classList.remove('cursor-visible');
    else root.classList.add('cursor-down');
  });
  document.addEventListener('pointerup', () => root.classList.remove('cursor-down'));
  root.addEventListener('mouseleave', () => root.classList.remove('cursor-visible'));
})();

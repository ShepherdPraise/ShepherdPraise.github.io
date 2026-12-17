  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

  // Messages are delivered by FormSubmit (formsubmit.co) to this address.
  const CONTACT_EMAIL = 'Shepherd.Praise.Onoja@gmail.com';
  const FORM_ENDPOINT = 'https://formsubmit.co/ajax/' + CONTACT_EMAIL;

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const button = form.querySelector('button');
    const status = document.getElementById('form-status');
    const data = Object.fromEntries(new FormData(form));

    const showStatus = (html, isError) => {
      status.innerHTML = html;
      status.classList.toggle('error', isError);
      status.style.display = 'block';
    };

    // Bots fill the hidden field; humans never see it.
    if (data._honey) { showStatus('✓ Message sent! I\'ll be in touch soon.', false); return; }
    delete data._honey;

    button.disabled = true;
    button.textContent = 'sending…';
    status.style.display = 'none';

    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          ...data,
          _subject: 'Portfolio contact from ' + data.name,
          _replyto: data.email,
          _template: 'table',
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || String(result.success) !== 'true') throw new Error(result.message || res.statusText);

      form.reset();
      button.textContent = 'sent ✓';
      button.style.opacity = '0.5';
      showStatus('✓ Message sent! I\'ll be in touch soon.', false);
    } catch (err) {
      button.disabled = false;
      button.textContent = 'send message →';
      showStatus('Sorry, the message couldn\'t be sent. Please email me directly at <a href="mailto:' +
        CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a>.', true);
    }
  }

// ─── CUSTOM CURSOR ───
// Glowing dot + trailing ring. Mouse/trackpad devices only; touch keeps the default.
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const root = document.documentElement;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dot = document.createElement('div');
  const ring = document.createElement('div');
  dot.className = 'cursor-dot';
  ring.className = 'cursor-ring';
  dot.setAttribute('aria-hidden', 'true');
  ring.setAttribute('aria-hidden', 'true');
  document.body.append(dot, ring);
  root.classList.add('has-cursor');

  let mx = -100, my = -100, rx = -100, ry = -100;
  const HOVER = 'a, button, [role="button"], label, .project-card, .nav-cta';
  const TEXT = 'input, textarea, select';

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    if (!root.classList.contains('cursor-visible')) { rx = mx; ry = my; root.classList.add('cursor-visible'); }
    const t = e.target;
    root.classList.toggle('cursor-text', !!t.closest(TEXT));
    root.classList.toggle('cursor-hover', !t.closest(TEXT) && !!t.closest(HOVER));
  });
  document.addEventListener('mousedown', () => root.classList.add('cursor-down'));
  document.addEventListener('mouseup', () => root.classList.remove('cursor-down'));
  document.documentElement.addEventListener('mouseleave', () => root.classList.remove('cursor-visible'));
  document.documentElement.addEventListener('mouseenter', () => root.classList.add('cursor-visible'));

  (function follow() {
    const k = still ? 1 : 0.18;
    rx += (mx - rx) * k; ry += (my - ry) * k;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    requestAnimationFrame(follow);
  })();
})();

(() => {
  const root = document.documentElement;
  const toggle = document.querySelector('.theme-toggle');
  const autoButton = document.querySelector('.theme-auto');
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const isEvening = date => date.getHours() >= 18 || date.getHours() < 6;
  const nextBoundary = date => {
    const boundary = new Date(date);
    if (date.getHours() < 6) boundary.setHours(6, 0, 0, 0);
    else if (date.getHours() < 18) boundary.setHours(18, 0, 0, 0);
    else {
      boundary.setDate(boundary.getDate() + 1);
      boundary.setHours(6, 0, 0, 0);
    }
    return boundary;
  };

  let manualUntil = null;
  function applyTheme(dark, mode) {
    root.dataset.theme = dark ? 'dark' : 'light';
    root.dataset.themeMode = mode;
    if (!toggle) return;
    toggle.textContent = dark ? '☀' : '☾';
    toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.title = mode === 'auto'
      ? 'Automatic theme follows local time: dark from 6 pm to 6 am. Click to override until the next switch.'
      : 'Temporary theme override. Choose Auto to return to the time-based theme.';
    if (autoButton) autoButton.hidden = mode === 'auto';
  }

  function applyAutomaticTheme() {
    const now = new Date();
    manualUntil = null;
    applyTheme(isEvening(now), 'auto');
  }

  applyAutomaticTheme();
  if (toggle) {
    toggle.addEventListener('click', () => {
      const now = new Date();
      manualUntil = nextBoundary(now);
      applyTheme(root.dataset.theme !== 'dark', 'manual');
    });
  }
  if (autoButton) autoButton.addEventListener('click', applyAutomaticTheme);

  window.setInterval(() => {
    const now = new Date();
    if (manualUntil && now >= manualUntil) applyAutomaticTheme();
    else if (!manualUntil) applyTheme(isEvening(now), 'auto');
  }, 30000);

  const revealTargets = document.querySelectorAll(
    '.project, .timeline-row, .testimonial-card, .experience-project'
  );
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && 'IntersectionObserver' in window && revealTargets.length) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
    revealTargets.forEach((element, index) => {
      element.classList.add('reveal-item');
      element.style.setProperty('--reveal-order', index % 4);
      revealObserver.observe(element);
    });
  }
})();


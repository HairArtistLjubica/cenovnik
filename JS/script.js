// ===============================
// 0) Hardening protiv skoka na vrh
// ===============================
(function ensureNoHashNavForHamburger(){
  const btn = document.getElementById('hamburger');
  if (!btn) return;

  // Ako je <button> bez type, postavi na "button"
  if (btn.tagName === 'BUTTON' && btn.type !== 'button') {
    btn.type = 'button';
  }

  // Ako je <a href="#...">, učini ga inertnim
  if (btn.tagName === 'A' && btn.hasAttribute('href')) {
    const href = btn.getAttribute('href') || '';
    if (href === '#' || href.startsWith('#')) {
      btn.setAttribute('href', 'javascript:void(0)');
    }
  }

  // Ako je hamburger unutar <a href="#...">, preseci taj klik
  const wrappingAnchor = btn.closest('a[href]');
  if (wrappingAnchor) {
    const h = wrappingAnchor.getAttribute('href') || '';
    if (h === '#' || h.startsWith('#')) {
      wrappingAnchor.addEventListener('click', (e) => e.preventDefault());
    }
  }
})();

// ===============================
// 1) Hamburger meni + overlay (sa SCROLL-FREEZE)
// ===============================
(function () {
  const btn = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  if (!btn || !nav) return;

  // Overlay (uska traka pored panela)
  let overlay = document.querySelector('.nav-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'nav-overlay';
    document.body.appendChild(overlay);
  }

  const html = document.documentElement;
  const body = document.body;
  const OPEN_CLASS = 'show';
  const BTN_ACTIVE = 'active';
  let scrollY = 0; // zadržavamo poziciju

  function freezeScroll() {
    scrollY = window.scrollY || window.pageYOffset || 0;
    body.style.top = `-${scrollY}px`;
    body.classList.add('no-scroll-fixed'); // vidi CSS ispod
  }
  function unfreezeScroll() {
    body.classList.remove('no-scroll-fixed');
    body.style.top = '';
    window.scrollTo(0, scrollY);
  }

  function openNav() {
    nav.classList.add(OPEN_CLASS);
    overlay.classList.add(OPEN_CLASS);
    btn.classList.add(BTN_ACTIVE);
    btn.setAttribute('aria-expanded', 'true');
    freezeScroll(); // umesto overflow:hidden
  }

  function closeNav() {
    nav.classList.remove(OPEN_CLASS);
    overlay.classList.remove(OPEN_CLASS);
    btn.classList.remove(BTN_ACTIVE);
    btn.setAttribute('aria-expanded', 'false');
    unfreezeScroll();
  }

  function isOpen() {
    return nav.classList.contains(OPEN_CLASS);
  }

  // Klik na hamburger (spreči hash navigaciju ako je <a> i zaustavi bubbling)
  btn.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (btn.tagName === 'A') e.preventDefault();
    if (a) {
      const href = a.getAttribute('href') || '';
      if (href === '#' || href.startsWith('#')) e.preventDefault();
    }
    isOpen() ? closeNav() : openNav();
    e.stopPropagation();
  });

  // Klik u nav: zatvori samo kad je klik na <a>
  nav.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (link) {
      closeNav(); // sidra normalno rade
    } else {
      e.stopPropagation();
    }
  });

  // Klik na overlay – zatvori
  overlay.addEventListener('click', closeNav);

  // Klik bilo gde van menija/dugmeta – zatvori
  document.addEventListener('click', (e) => {
    if (!isOpen()) return;
    const clickInsideNav = nav.contains(e.target);
    const clickOnButton = btn.contains(e.target);
    if (!clickInsideNav && !clickOnButton) closeNav();
  });

  // ESC zatvara
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      closeNav();
      btn.focus();
    }
  });

  // (Opcionalno) dodatna zaštita: onemogući wheel/touchmove dok je otvoreno
  ['wheel','touchmove'].forEach(evt => {
    document.addEventListener(evt, (e) => {
      if (isOpen()) e.preventDefault();
    }, { passive:false });
  });
})();

// ===============================
// 2) Reveal / uklizavanje elemenata
// ===============================
(function () {
  const els = Array.from(document.querySelectorAll('.reveal'));
  if (!els.length) return;

  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -5% 0px' }
  );

  els.forEach((el) => io.observe(el));
})();

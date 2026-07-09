/* ============================================================
   LES LYS SPA — SCRIPT.JS
   Toutes les interactions : loader, navbar, animations,
   compteurs, lightbox, FAQ, formulaire WhatsApp, langue, etc.
   ============================================================ */

/* ── LOADER ──────────────────────────────────────────────── */
const initLoader = () => {
  const loader = document.getElementById('loader');
  if (!loader) return;

  window.addEventListener('load', () => {
    loader.classList.add('is-done');
    setTimeout(() => {
      if (loader.parentNode) loader.parentNode.removeChild(loader);
    }, 800);
  });
};

/* ── NAVBAR ──────────────────────────────────────────────── */
const initNavbar = () => {
  const burger   = document.getElementById('navBurger');
  const navLinks = document.getElementById('navLinks');
  const navbar   = document.getElementById('navbar');
  const links    = navLinks ? navLinks.querySelectorAll('a') : [];

  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      const isOpen = burger.classList.toggle('is-open');
      navLinks.classList.toggle('is-open', isOpen);
      burger.setAttribute('aria-expanded', String(isOpen));
    });
  }

  links.forEach((link) => {
    link.addEventListener('click', () => {
      if (navLinks && navLinks.classList.contains('is-open')) {
        navLinks.classList.remove('is-open');
      }
      if (burger && burger.classList.contains('is-open')) {
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  });

  const onScroll = () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
};

/* ── SCROLL ANIMATIONS ───────────────────────────────────── */
const initObserverAnimations = () => {
  const animated = document.querySelectorAll('[data-animate]');
  if (!('IntersectionObserver' in window) || animated.length === 0) {
    animated.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const delay = el.dataset.delay ? Number(el.dataset.delay) : 0;
      el.style.transitionDelay = `${delay}ms`;
      el.classList.add('is-visible');
      observer.unobserve(el);
    });
  }, { threshold: 0.18 });

  animated.forEach((el) => observer.observe(el));
};

/* ── STAT COUNTERS ───────────────────────────────────────── */
const initStatCounters = () => {
  const counters = document.querySelectorAll('.stats__number');
  if (!('IntersectionObserver' in window) || counters.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = Number(el.dataset.count) || 0;
      const duration = 1400;
      let start = null;

      const step = (timestamp) => {
        if (!start) start = timestamp;
        const progress = Math.min((timestamp - start) / duration, 1);
        el.textContent = String(Math.floor(progress * target));
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = String(target);
        }
      };

      window.requestAnimationFrame(step);
      observer.unobserve(el);
    });
  }, { threshold: 0.35 });

  counters.forEach((counter) => observer.observe(counter));
};

/* ── LIGHTBOX ────────────────────────────────────────────── */
const initLightbox = () => {
  const lightbox        = document.getElementById('lightbox');
  const lightboxImg     = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeBtn        = document.getElementById('lightboxClose');
  const prevBtn         = document.getElementById('lightboxPrev');
  const nextBtn         = document.getElementById('lightboxNext');
  if (!lightbox || !lightboxImg || !lightboxCaption) return;

  const items   = document.querySelectorAll('.gallery__item');
  const gallery = Array.from(items).filter((item) => item.querySelector('img'));
  let currentIndex = 0;

  const setImage = (index) => {
    const item = gallery[index];
    if (!item) return;
    const img     = item.querySelector('img');
    const caption = item.querySelector('.gallery__caption');
    if (!img) return;
    lightboxImg.src            = img.src;
    lightboxImg.alt            = img.alt || 'Galerie';
    lightboxCaption.textContent = caption ? caption.textContent.trim() : (img.alt || '');
    currentIndex = index;
  };

  const showLightbox = (index) => {
    setImage(index);
    lightbox.hidden            = false;
    document.body.style.overflow = 'hidden';
  };

  const hideLightbox = () => {
    lightbox.hidden            = true;
    document.body.style.overflow = '';
  };

  const showPrev = () => showLightbox((currentIndex - 1 + gallery.length) % gallery.length);
  const showNext = () => showLightbox((currentIndex + 1) % gallery.length);

  gallery.forEach((item, index) => {
    item.addEventListener('click', () => showLightbox(index));
  });

  if (closeBtn) closeBtn.addEventListener('click', hideLightbox);
  if (prevBtn)  prevBtn.addEventListener('click', showPrev);
  if (nextBtn)  nextBtn.addEventListener('click', showNext);

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) hideLightbox();
  });

  window.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape')     hideLightbox();
    if (e.key === 'ArrowLeft')  showPrev();
    if (e.key === 'ArrowRight') showNext();
  });
};

/* ── FAQ ACCORDION ───────────────────────────────────────── */
const initFaqAccordion = () => {
  document.querySelectorAll('.faq__item').forEach((item) => {
    const button = item.querySelector('.faq__question');
    const answer = item.querySelector('.faq__answer');
    const icon   = item.querySelector('.faq__icon');
    if (!button || !answer || !icon) return;

    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      answer.hidden  = expanded;
      button.setAttribute('aria-expanded', String(!expanded));
      icon.textContent = expanded ? '+' : '−';
    });
  });
};

/* ── BOOKING FORM → WHATSAPP ─────────────────────────────── */
const initBookingForm = () => {
  const form           = document.getElementById('bookingForm');
  const successMessage = document.getElementById('formSuccess');
  const WHATSAPP_NUM   = '213667011843';

  if (!form) return;

  /* --- helpers --- */
  const getGroup = (field) => field.closest('.form__group');

  const showError = (field, msg) => {
    const err = getGroup(field)?.querySelector('.form__error');
    if (err) err.textContent = msg;
    field.setAttribute('aria-invalid', 'true');
    getGroup(field)?.classList.add('has-error');
  };

  const clearError = (field) => {
    const err = getGroup(field)?.querySelector('.form__error');
    if (err) err.textContent = '';
    field.removeAttribute('aria-invalid');
    getGroup(field)?.classList.remove('has-error');
  };

  const validateField = (field) => {
    clearError(field);
    if (!field.value.trim()) {
      showError(field, 'Ce champ est requis.');
      return false;
    }
    if (field.type === 'tel') {
      const digits = field.value.replace(/\D/g, '');
      if (digits.length < 8) {
        showError(field, 'Entrez un numéro valide.');
        return false;
      }
    }
    return true;
  };

  /* Validate services checkboxes */
  const getCheckedServices = () => {
    return Array.from(form.querySelectorAll('input[name="services"]:checked'))
      .map(cb => cb.value);
  };

  const validateServices = () => {
    const errEl = document.getElementById('servicesError');
    const checked = getCheckedServices();
    if (checked.length === 0) {
      if (errEl) errEl.textContent = 'Veuillez choisir au moins un service.';
      return false;
    }
    if (errEl) errEl.textContent = '';
    return true;
  };

  /* Live validation on checkbox change */
  form.querySelectorAll('input[name="services"]').forEach(cb => {
    cb.addEventListener('change', validateServices);
  });

  /* Valider en live les autres champs */
  const requiredFields = Array.from(form.querySelectorAll('[required]'));
  requiredFields.forEach((field) => {
    field.addEventListener('input', () => validateField(field));
    field.addEventListener('change', () => validateField(field));
  });

  /* --- construction du message WhatsApp --- */
  const getValue = (name) => {
    const el = form.querySelector(`[name="${name}"]`);
    return el ? el.value.trim() : '';
  };

  const buildMessage = () => {
    const name     = getValue('name');
    const phone    = getValue('phone');
    const services = getCheckedServices();
    const date     = getValue('date');
    const time     = getValue('time');
    const message  = getValue('message');

    /* Formatage de la date (YYYY-MM-DD → JJ/MM/AAAA) */
    let dateFormatted = date;
    if (date) {
      const parts = date.split('-');
      if (parts.length === 3) dateFormatted = `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    const servicesList = services.length > 0
      ? services.map(s => `  • ${s}`).join('\n')
      : '—';

    const lines = [
      '🌸 *Demande de réservation – Les Lys SPA*',
      '',
      `👤 *Nom :* ${name}`,
      `📞 *Téléphone :* ${phone}`,
      `💆 *Services :*\n${servicesList}`,
      `📅 *Date :* ${dateFormatted}`,
      `🕐 *Heure :* ${time}`,
    ];

    if (message) {
      lines.push(`📝 *Message :* ${message}`);
    }

    lines.push('', 'Merci 🙏');
    return lines.join('\n');
  };

  /* --- soumission --- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let allValid = true;
    requiredFields.forEach((field) => {
      if (!validateField(field)) allValid = false;
    });
    if (!validateServices()) allValid = false;
    if (!allValid) return;

    const text = buildMessage();
    const url  = `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');

    form.reset();
    requiredFields.forEach(clearError);
    const errEl = document.getElementById('servicesError');
    if (errEl) errEl.textContent = '';

    if (successMessage) {
      successMessage.hidden = false;
      setTimeout(() => { successMessage.hidden = true; }, 7000);
    }
  });
};

/* ── LANGUAGE SWITCHER (FR ↔ AR) ─────────────────────────── */
const initLanguageSwitcher = () => {
  const toggle = document.getElementById('langToggle');
  if (!toggle) return;

  const updateLanguage = (lang) => {
    document.querySelectorAll('[data-fr][data-ar]').forEach((el) => {
      el.textContent = lang === 'ar' ? el.dataset.ar : el.dataset.fr;
    });
    /* Translate checkbox labels (span inside label) */
    document.querySelectorAll('.form__checkbox-label[data-fr][data-ar]').forEach((el) => {
      el.textContent = lang === 'ar' ? el.dataset.ar : el.dataset.fr;
    });
    document.documentElement.lang = lang === 'ar' ? 'ar' : 'fr';
    document.documentElement.dir  = lang === 'ar' ? 'rtl' : 'ltr';
    toggle.textContent             = lang === 'ar' ? 'FR' : 'ع';
    toggle.setAttribute('aria-label',
      lang === 'ar' ? 'Switch to French' : 'Passer en arabe'
    );
  };

  const saved = (() => {
    try { return localStorage.getItem('site-language') || 'fr'; }
    catch { return 'fr'; }
  })();

  updateLanguage(saved);

  toggle.addEventListener('click', () => {
    const next = document.documentElement.lang === 'ar' ? 'fr' : 'ar';
    updateLanguage(next);
    try { localStorage.setItem('site-language', next); } catch {}
  });
};

/* ── BACK TO TOP ─────────────────────────────────────────── */
const initBackToTop = () => {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  const update = () => { btn.hidden = window.scrollY < 400; };

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', update, { passive: true });
  update();
};

/* ── FOOTER YEAR ─────────────────────────────────────────── */
const initFooterYear = () => {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = String(new Date().getFullYear());
};

/* ── PARTICLES ───────────────────────────────────────────── */
const initParticles = () => {
  const container = document.getElementById('particles');
  if (!container) return;

  const createParticle = () => {
    const p    = document.createElement('div');
    p.className = 'particle';
    const size  = Math.random() * 18 + 10;
    p.style.cssText = `
      width:${size}px;
      height:${size}px;
      left:${Math.random() * 100}%;
      bottom:-${size}px;
      animation-duration:${Math.random() * 14 + 10}s;
      animation-delay:${Math.random() * 5}s;
      opacity:${(Math.random() * 0.2 + 0.05).toFixed(2)};
    `;
    container.appendChild(p);
    setTimeout(() => p.remove(), 25000);
  };

  /* Créer 14 particules au démarrage */
for (let i = 0; i < 14; i++) createParticle();

  /* Renouveler une particule toutes les 2 secondes */
  setInterval(createParticle, 2000);
};

/* ── REVIEWS SLIDER AUTO ─────────────────────────────────── */
const initReviewsSlider = () => {
  const track = document.getElementById('reviewsTrack');
  const dotsContainer = document.getElementById('reviewsDots');
  if (!track || !dotsContainer) return;

  const cards = Array.from(track.querySelectorAll('.review-card'));
  if (cards.length === 0) return;

  /* Nombre de cartes visibles selon la largeur */
  const getVisible = () => {
    if (window.innerWidth < 600) return 1;
    if (window.innerWidth < 960) return 2;
    return 3;
  };

  let current  = 0;
  let visible  = getVisible();
  let maxIndex = Math.max(0, cards.length - visible);
  let autoTimer;

  /* Créer les dots */
  const buildDots = () => {
    dotsContainer.innerHTML = '';
    for (let i = 0; i <= maxIndex; i++) {
      const btn = document.createElement('button');
      btn.className   = 'reviews__dot' + (i === current ? ' active' : '');
      btn.setAttribute('aria-label', `Avis ${i + 1}`);
      btn.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(btn);
    }
  };

  const updateDots = () => {
    dotsContainer.querySelectorAll('.reviews__dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  };

  const goTo = (index) => {
    current = Math.max(0, Math.min(index, maxIndex));
    const cardWidth = cards[0].offsetWidth + 28; /* gap = 1.75rem ≈ 28px */
    track.style.transform = `translateX(-${current * cardWidth}px)`;
    updateDots();
  };

  const next = () => goTo(current < maxIndex ? current + 1 : 0);

  const startAuto = () => { autoTimer = setInterval(next, 4000); };
  const stopAuto  = () => clearInterval(autoTimer);

  const onResize = () => {
    visible  = getVisible();
    maxIndex = Math.max(0, cards.length - visible);
    current  = Math.min(current, maxIndex);
    buildDots();
    goTo(current);
  };

  /* Touch/swipe support */
  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? next() : goTo(current > 0 ? current - 1 : maxIndex);
  });

  track.addEventListener('mouseenter', stopAuto);
  track.addEventListener('mouseleave', startAuto);

  window.addEventListener('resize', onResize, { passive: true });

  buildDots();
  startAuto();
};

/* ── ACTIVE NAV LINK ON SCROLL ───────────────────────────── */
const initActiveNav = () => {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav__link');
  if (!sections.length || !links.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach((s) => observer.observe(s));
};

/* ── INIT ────────────────────────────────────────────────── */
const init = () => {
  initLoader();
  initNavbar();
  initObserverAnimations();
  initStatCounters();
  initLightbox();
  initFaqAccordion();
  initBookingForm();       /* ← formulaire → WhatsApp corrigé */
  initLanguageSwitcher();
  initBackToTop();
  initFooterYear();
  initParticles();
  initReviewsSlider();
  initActiveNav();
};

document.addEventListener('DOMContentLoaded', init);
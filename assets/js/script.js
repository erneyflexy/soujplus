/* ═══════════════════════════════════════
   SOUJPLUS ALUMINIUM — script.js v4.0
═══════════════════════════════════════ */
(function () {
  'use strict';

  /* ─── Helpers ───────────────────────── */
  const qs  = (s, ctx = document) => ctx.querySelector(s);
  const qsa = (s, ctx = document) => [...ctx.querySelectorAll(s)];


  /* ─── Header: shrink on scroll ────────── */
  const header = qs('#header');
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 60);
  }
  window.addEventListener('scroll', onScroll, { passive: true });


  /* ─── Mobile Nav toggle ───────────────── */
  const toggleBtn = qs('#mobile-toggle');
  const nav       = qs('#nav');
  toggleBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    const icon = toggleBtn.querySelector('i');
    icon.className = open ? 'fas fa-times' : 'fas fa-bars';
  });

  // Close nav when a link is clicked
  qsa('#nav a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggleBtn.querySelector('i').className = 'fas fa-bars';
    });
  });


  /* ─── Hero Carousel ──────────────────── */
  const slides   = qsa('.hero-slide');
  const dots     = qsa('.hero-dot');
  let current    = 0;
  let autoTimer  = null;

  function goTo(index) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function startAuto() {
    autoTimer = setInterval(() => goTo(current + 1), 6000);
  }

  function resetAuto() {
    clearInterval(autoTimer);
    startAuto();
  }

    if (slides.length > 1) {
      dots.forEach((dot, i) => {
        dot.addEventListener('click', () => { goTo(i); resetAuto(); });
      });
      startAuto();
    }
  
    /* ─── Hero Parallax & Fade ───────────── */
    const heroContent = qs('.hero-content');
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY < window.innerHeight && heroContent) {
         heroContent.style.transform = `translateY(${scrollY * 0.4}px)`;
         heroContent.style.opacity = Math.max(0, 1 - (scrollY / 500));
      }
    }, { passive: true });


  /* ─── Scroll Reveal ──────────────────── */
  const revealEls = qsa('.reveal');

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => revealObs.observe(el));


  /* ─── Animated Number Counters ────────── */
  const statNumbers = qsa('.stat-number');

  function animateCounter(el) {
    const target   = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const step     = target / (duration / 16);
    let current    = 0;

    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        el.textContent = target;
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(current);
      }
    }, 16);
  }

  const statsObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        statsObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(el => statsObs.observe(el));


  /* ─── Smooth Scroll (anchor links) ──── */
  qsa('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const id = this.getAttribute('href');
      if (id === '#') return;
      const target = qs(id);
      if (!target) return;
      e.preventDefault();
      const offset = header.offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ─── Product Filtering ──────────────── */
  const filterBtns = qsa('.filter-btn');
  const productCards = qsa('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filterValue = btn.getAttribute('data-filter');

      productCards.forEach(card => {
        if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
      // Scroll the container slightly back to left
      const grid = qs('.products-grid');
      if (grid) grid.scrollTo({ left: 0, behavior: 'smooth' });
    });
  });


  /* ─── Lightbox ───────────────────────── */
  const galleryImgs = qsa('.gallery-item img');
  const lightbox    = qs('#lightbox');
  const lbImg       = qs('#lb-img');
  const lbCaption   = qs('#lb-caption');
  let lbIndex       = 0;

  window.openLightbox = function (index) {
    lbIndex = index;
    const img = galleryImgs[index];
    if (!img) return;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = img.alt;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  window.closeLightbox = function () {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    lbImg.src = '';
  };

  window.lightboxNav = function (dir) {
    const next = (lbIndex + dir + galleryImgs.length) % galleryImgs.length;
    openLightbox(next);
  };

  // Close on overlay click
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowLeft')   lightboxNav(-1);
    if (e.key === 'ArrowRight')  lightboxNav(1);
  });


  /* ─── Contact Form ───────────────────── */
  const form    = qs('#contactForm');
  const formMsg = qs('#formMsg');

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();

      const name  = (qs('#fname',    form).value || '').trim();
      const phone = (qs('#phone',   form).value || '').trim();
      const email = (qs('#email',   form).value || '').trim();
      const msg   = (qs('#message', form).value || '').trim();

      if (!name || !phone || !email || !msg) {
        formMsg.innerHTML = "<span class='msg-error'>Please fill in all required fields.</span>";
        return;
      }

      // Demo submission
      const btn = form.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.textContent = 'Sending…';
      btn.disabled = true;

      setTimeout(() => {
        form.reset();
        formMsg.innerHTML = "<span class='msg-success'>✓ Message received! We'll respond within 24 hours.</span>";
        btn.textContent = original;
        btn.disabled = false;
        setTimeout(() => { formMsg.innerHTML = ''; }, 8000);
      }, 1600);
    });
  }

})();

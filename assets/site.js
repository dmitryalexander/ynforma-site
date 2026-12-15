(() => {
  document.documentElement.classList.add('js-ready');

  const BOOKS = {
    lss: {
      name: 'Light, Shadow & Solitude',
      pdfUrl: 'https://github.com/dmitryalexander/ynforma-site/releases/download/ebooks-v1/Light_Shadow_and_Solitude_Illustrated.pdf',
      size: '116.8 MB PDF'
    },
    tlr: {
      name: 'The Listening Room',
      pdfUrl: 'https://github.com/dmitryalexander/ynforma-site/releases/download/ebooks-v1/The-Listening-Room.pdf',
      size: '13.1 MB PDF'
    }
  };

  // Gallery filtering
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter || 'all';
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      galleryCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.book === filter;
        card.hidden = !match;
      });
    });
  });

  // Lightbox state
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCounter = document.getElementById('lightbox-counter');
  const lbTitle = document.getElementById('lightbox-title');
  const lbSub = document.getElementById('lightbox-sub');
  const lbDownload = document.getElementById('lightbox-download');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');

  let activeSlides = [];
  let activeIndex = 0;
  let lastFocused = null;

  function collectSlides(bookFilter) {
    const allTriggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
    const seen = new Set();
    const list = [];

    allTriggers.forEach((el) => {
      const src = el.dataset.lightboxSrc;
      const book = el.dataset.book;
      if (bookFilter && bookFilter !== 'all' && book !== bookFilter) return;
      if (seen.has(src)) return;
      seen.add(src);
      list.push({
        src,
        book,
        title: el.dataset.lightboxTitle || '',
        sub: el.dataset.lightboxSub || ''
      });
    });
    return list;
  }

  function renderSlide() {
    if (!activeSlides.length) return;
    const item = activeSlides[activeIndex];
    const bookMeta = BOOKS[item.book] || BOOKS.lss;

    lbImg.src = item.src;
    lbImg.alt = item.title;
    lbCounter.textContent = `${bookMeta.name}  ·  ${activeIndex + 1} / ${activeSlides.length}`;
    lbTitle.textContent = item.title;
    lbSub.textContent = item.sub;
    lbDownload.href = bookMeta.pdfUrl;
    lbDownload.querySelector('.btn-meta').textContent = bookMeta.size;
  }

  function openLightbox(trigger) {
    const targetSrc = trigger.dataset.lightboxSrc;
    const scope = trigger.dataset.lightboxScope || trigger.dataset.book || 'all';
    activeSlides = collectSlides(scope);
    activeIndex = Math.max(0, activeSlides.findIndex((s) => s.src === targetSrc));
    lastFocused = document.activeElement;

    renderSlide();
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  function stepSlide(delta) {
    if (!activeSlides.length) return;
    activeIndex = (activeIndex + delta + activeSlides.length) % activeSlides.length;
    renderSlide();
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openLightbox(el);
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => stepSlide(-1));
  lbNext.addEventListener('click', () => stepSlide(1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepSlide(-1);
    if (e.key === 'ArrowRight') stepSlide(1);
  });

  // Scroll reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }
})();

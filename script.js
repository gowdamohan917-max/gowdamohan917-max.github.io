/* ==========================================================================
   MCA Student Personal Portfolio — Interactive Behavior
   ========================================================================== */

(() => {
  'use strict';

  /**
   * Paste your deployed Google Apps Script Web App URL here:
   * Example: 'https://script.google.com/macros/s/AKfycb.../exec'
   */
  const SHEET_WEBHOOK_URL =
    'https://script.google.com/macros/s/AKfycbyoFLvFnGqeBreRIzyJvIvXtzkSPag2qM7FyOzN4q99Cb2Ze6TholtvvodnvVOiMAvWTg/exec';

  const PROJECT_DATA = {
    'hospital-management': {
      category: '01 · FULL-STACK · 2026',
      title: 'Online Hospital Management System',
      summary:
        'Designed and developed a centralized web platform to streamline patient intake, doctor slot scheduling, digital medical records, and hospital billing workflows.',
      highlights: [
        'Implemented separate role-based portals for Administrators, Doctors, and Patients with secure session authentication.',
        'Built normalized relational tables in MySQL for patients, departments, appointments, prescriptions, and invoices.',
        'Added real-time slot conflict checks to prevent double-booking and automated invoice generation for consultations.'
      ],
      tags: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'MySQL', 'REST API'],
      role: 'ROLE // FULL-STACK DEVELOPER',
      repoUrl: 'https://github.com/gowdamohan917-max'
    },
    'query-lens': {
      category: '02 · SYSTEMS & AI · 2025',
      title: 'QueryLens — SQL Execution Analyzer',
      summary:
        'A developer utility created during Database Management Systems coursework to make PostgreSQL EXPLAIN ANALYZE JSON trees effortless to inspect.',
      highlights: [
        'Parses nested execution plan nodes to surface high-cost sequential scans and hash join spills.',
        'Suggests candidate B-Tree and partial indexes based on predicate selectivity heuristics.',
        'Renders interactive SVG execution trees with per-node timing breakdowns.'
      ],
      tags: ['TypeScript', 'Python', 'FastAPI', 'PostgreSQL', 'SVG Visualization'],
      role: 'ROLE // SYSTEMS DEVELOPER',
      repoUrl: 'https://github.com/gowdamohan917-max'
    },
    'algo-vis': {
      category: '03 · ACADEMIC · 2025',
      title: 'GraphPath — Interactive Algorithm Studio',
      summary:
        'An interactive browser sandbox built with zero external libraries to help first-year students build intuition for classic graph and pathfinding algorithms.',
      highlights: [
        'Supports live step-forward, step-backward, and speed-controlled playback of algorithm states.',
        'Visualizes Dijkstra, A* heuristic search, Kruskal MST, and Kahn topological sorting.',
        'Uses a custom HTML5 Canvas renderer paired with an accessible state-log table.'
      ],
      tags: ['Vanilla JavaScript', 'HTML5 Canvas', 'CSS Grid', 'Algorithms'],
      role: 'ROLE // AUTHOR & MAINTAINER',
      repoUrl: 'https://github.com/gowdamohan917-max'
    },
    'doc-rag': {
      category: '04 · SYSTEMS & AI · 2025',
      title: 'NoteVault — Semantic Paper Search',
      summary:
        'A local-first research retrieval tool designed to index seminar PDFs, textbook chapters, and IEEE papers for instant concept-based lookup.',
      highlights: [
        'Extracts and chunks multi-column PDF text while preserving page and section metadata.',
        'Indexes dense sentence embeddings in FAISS alongside an SQLite metadata store.',
        'Returns top matching passages with exact page citations in under 120ms locally.'
      ],
      tags: ['Python', 'FastAPI', 'FAISS', 'SQLite', 'NLP Embeddings'],
      role: 'ROLE // ML & BACKEND DEVELOPER',
      repoUrl: 'https://github.com/gowdamohan917-max'
    }
  };

  // DOM Elements
  const header = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const menuToggle = document.getElementById('menuToggle');
  const drawerClose = document.getElementById('drawerClose');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileBackdrop = document.getElementById('mobileBackdrop');

  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  const modalBackdrop = document.getElementById('projectModalBackdrop');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalCategory = document.getElementById('modalCategory');
  const modalTitle = document.getElementById('modalTitle');
  const modalSummary = document.getElementById('modalSummary');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalTags = document.getElementById('modalTags');
  const modalRole = document.getElementById('modalRole');
  const modalRepoLink = document.getElementById('modalRepoLink');
  const projectDetailsBtns = document.querySelectorAll('.project-details-btn');

  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const emailText = document.getElementById('emailText');
  const toastEl = document.getElementById('toast');

  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const submitBtnText = document.getElementById('submitBtnText');
  const formStatus = document.getElementById('formStatus');
  const currentYearEl = document.getElementById('currentYear');

  let lastFocusedElement = null;
  let toastTimer = null;

  // Set dynamic footer year
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     1. Scroll Progress & Sticky Header State
     ------------------------------------------------------------------------ */
  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${progress}%`;
    }
    if (header) {
      header.classList.toggle('scrolled', scrollTop > 12);
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------------------
     2. Active Section Tracking via IntersectionObserver
     ------------------------------------------------------------------------ */
  function setActiveNavLink(sectionId) {
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === sectionId);
    });
    mobileNavLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === sectionId);
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNavLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     3. Smooth Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealElement = (el) => {
      if (el.classList.contains('is-visible')) return;
      const delay = Number(el.dataset.delay || 0);
      el.style.transitionDelay = `${delay}ms`;
      el.classList.add('is-visible');
    };

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealElement(entry.target);
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -24px 0px'
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));

    // Ensure elements above or inside the viewport become visible after fast jumps
    const revealPassedElements = () => {
      const viewportBottom = window.innerHeight;
      revealElements.forEach((el) => {
        if (el.classList.contains('is-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewportBottom - 20) {
          revealElement(el);
          revealObserver.unobserve(el);
        }
      });
    };

    window.addEventListener('scroll', revealPassedElements, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(revealPassedElements, 120));
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function openDrawer() {
    if (!mobileDrawer || !mobileBackdrop || !menuToggle) return;
    lastFocusedElement = document.activeElement;
    mobileBackdrop.hidden = false;
    mobileDrawer.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');

    requestAnimationFrame(() => {
      mobileBackdrop.classList.add('open');
      mobileDrawer.classList.add('open');
      if (drawerClose) drawerClose.focus();
    });
  }

  function closeDrawer() {
    if (!mobileDrawer || !mobileBackdrop || !menuToggle) return;
    mobileBackdrop.classList.remove('open');
    mobileDrawer.classList.remove('open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');

    setTimeout(() => {
      if (!mobileDrawer.classList.contains('open')) {
        mobileBackdrop.hidden = true;
      }
    }, 280);

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  if (menuToggle) menuToggle.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (mobileBackdrop) mobileBackdrop.addEventListener('click', closeDrawer);

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => closeDrawer());
  });

  const mobileCta = document.querySelector('.mobile-cta');
  if (mobileCta) {
    mobileCta.addEventListener('click', () => closeDrawer());
  }

  /* ------------------------------------------------------------------------
     5. Project Category Filter
     ------------------------------------------------------------------------ */
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selectedFilter = button.dataset.filter;

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
      });

      projectCards.forEach((card) => {
        const matches = selectedFilter === 'all' || card.dataset.category === selectedFilter;
        card.classList.toggle('is-hidden', !matches);
        if (matches) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Project Case Study Modal
     ------------------------------------------------------------------------ */
  function openProjectModal(projectId) {
    const data = PROJECT_DATA[projectId];
    if (!data || !modalBackdrop) return;

    lastFocusedElement = document.activeElement;

    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;
    modalRole.textContent = data.role;
    modalRepoLink.href = data.repoUrl;

    modalHighlights.innerHTML = '';
    data.highlights.forEach((point) => {
      const li = document.createElement('li');
      li.textContent = point;
      modalHighlights.appendChild(li);
    });

    modalTags.innerHTML = '';
    data.tags.forEach((tagText) => {
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = tagText;
      modalTags.appendChild(span);
    });

    modalBackdrop.hidden = false;
    document.body.classList.add('no-scroll');

    requestAnimationFrame(() => {
      modalBackdrop.classList.add('open');
      if (modalCloseBtn) modalCloseBtn.focus();
    });
  }

  function closeProjectModal() {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.classList.remove('open');
    document.body.classList.remove('no-scroll');

    setTimeout(() => {
      if (!modalBackdrop.classList.contains('open')) {
        modalBackdrop.hidden = true;
      }
    }, 220);

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  projectDetailsBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      openProjectModal(btn.dataset.projectId);
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeProjectModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (event) => {
      if (event.target === modalBackdrop) {
        closeProjectModal();
      }
    });
  }

  // Global Escape handler for Drawer & Modal
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (modalBackdrop && !modalBackdrop.hidden) {
      closeProjectModal();
    } else if (mobileDrawer && mobileDrawer.classList.contains('open')) {
      closeDrawer();
    }
  });

  /* ------------------------------------------------------------------------
     7. Toast & Copy Email
     ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.hidden = false;

    requestAnimationFrame(() => {
      toastEl.classList.add('show');
    });

    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
      setTimeout(() => {
        if (!toastEl.classList.contains('show')) {
          toastEl.hidden = true;
        }
      }, 220);
    }, 2600);
  }

  if (copyEmailBtn && emailText) {
    copyEmailBtn.addEventListener('click', async () => {
      const address = emailText.textContent.trim();
      try {
        await navigator.clipboard.writeText(address);
        showToast('Email address copied to clipboard');
      } catch {
        // Fallback for non-HTTPS file:// contexts
        const tempInput = document.createElement('input');
        tempInput.value = address;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
        showToast('Email address copied to clipboard');
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Contact Form Validation & Feedback
     ------------------------------------------------------------------------ */
  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    errorEl.textContent = message;
    inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  if (contactForm) {
    const nameInput = document.getElementById('contactName');
    const emailInput = document.getElementById('contactEmail');
    const subjectInput = document.getElementById('contactSubject');
    const messageInput = document.getElementById('contactMessage');

    const nameError = document.getElementById('nameError');
    const emailError = document.getElementById('emailError');
    const subjectError = document.getElementById('subjectError');
    const messageError = document.getElementById('messageError');

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Clear inline error as the user types
    [
      [nameInput, nameError],
      [emailInput, emailError],
      [subjectInput, subjectError],
      [messageInput, messageError]
    ].forEach(([input, error]) => {
      if (!input) return;
      input.addEventListener('input', () => setFieldError(input, error, ''));
    });

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      formStatus.textContent = '';
      formStatus.classList.remove('success', 'error');

      let isValid = true;

      if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
        setFieldError(nameInput, nameError, 'Please enter your name (at least 2 characters).');
        isValid = false;
      }

      if (!emailPattern.test(emailInput.value.trim())) {
        setFieldError(emailInput, emailError, 'Please enter a valid email address.');
        isValid = false;
      }

      if (!subjectInput.value.trim() || subjectInput.value.trim().length < 3) {
        setFieldError(subjectInput, subjectError, 'Please include a brief subject.');
        isValid = false;
      }

      if (!messageInput.value.trim() || messageInput.value.trim().length < 10) {
        setFieldError(messageInput, messageError, 'Message should be at least 10 characters.');
        isValid = false;
      }

      if (!isValid) return;

      const senderName = nameInput.value.trim();
      const payload = {
        name: senderName,
        email: emailInput.value.trim(),
        subject: subjectInput.value.trim(),
        message: messageInput.value.trim(),
        sourceUrl: window.location.href
      };

      const webhookUrl = SHEET_WEBHOOK_URL.trim();
      if (!webhookUrl) {
        formStatus.textContent =
          'Sheet webhook not configured yet. Add your Google Apps Script Web App URL in script.js.';
        formStatus.classList.add('error');
        showToast('Sheet webhook URL not configured');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitBtnText) submitBtnText.textContent = 'Sending...';

      try {
        // Use text/plain to avoid CORS preflight failures with Google Apps Script
        const response = await fetch(webhookUrl, {
          method: 'POST',
          mode: 'cors',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8'
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const result = await response.json();
        if (result.status !== 'success') {
          throw new Error(result.message || 'Unable to save message.');
        }

        contactForm.reset();
        formStatus.textContent = `Thank you, ${senderName}. Your message has been saved.`;
        formStatus.classList.add('success');
        showToast('Message saved to Google Sheets');
      } catch (error) {
        formStatus.textContent =
          'Could not send right now. Please try again or email directly.';
        formStatus.classList.add('error');
        showToast('Failed to send message');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitBtnText) submitBtnText.textContent = 'Send Message';
      }
    });
  }
})();

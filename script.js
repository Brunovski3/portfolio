(() => {
  // Hero entrance
  const enterEl = document.querySelector('[data-enter]');
  if (enterEl) {
    requestAnimationFrame(() => enterEl.classList.add('is-visible'));
  }

  // Mobile nav
  const navToggle = document.querySelector('.nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (navToggle && mobileNav) {
    const closeMobile = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      mobileNav.classList.remove('open');
    };

    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      mobileNav.classList.toggle('open', !open);
    });

    mobileNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeMobile);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobile();
    });
  }

  // Active nav link on scroll
  const sections = Array.from(document.querySelectorAll('main > section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((s) => io.observe(s));
  }

  document.querySelectorAll('.demo').forEach((demo) => {
    const select = demo.querySelector('select');
    const outputs = demo.querySelectorAll('.demo-output');
    const showSelection = () => {
      outputs.forEach((output, index) => {
        output.hidden = index !== select.selectedIndex;
      });
    };
    select.addEventListener('change', showSelection);
    showSelection();
  });

  const meshPreview = document.querySelector('.mesh-preview');
  const meshToggle = document.querySelector('.mesh-toggle');
  const meshImage = meshPreview.querySelector('img');
  const screenshot = meshImage.src;
  const animation = meshPreview.href;

  function showMeshDemo(play) {
    meshImage.src = play ? animation : screenshot;
    meshPreview.href = meshImage.src;
    meshToggle.textContent = play ? 'Mostrar captura' : 'Ver GIF de 24 s';
  }

  showMeshDemo(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  meshToggle.hidden = false;
  meshToggle.addEventListener('click', () => showMeshDemo(meshImage.src !== animation));

  // Project filters
  const filterChips = Array.from(document.querySelectorAll('.f-chip'));
  const workCards = Array.from(document.querySelectorAll('.work-card'));

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const cat = chip.dataset.filter;
      filterChips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      workCards.forEach((card) => {
        const cats = (card.dataset.category || '').split(' ');
        card.hidden = !(cat === 'all' || cats.includes(cat));
      });
    });
  });

  // Copy email + Toast
  const toast = document.getElementById('copy-toast');
  const emailFeedback = document.getElementById('email-feedback');
  let toastTimer = null;

  const copyEmail = async (email) => {
    try {
      await navigator.clipboard.writeText(email);
      if (emailFeedback) emailFeedback.textContent = 'COPIADO ✓';
      if (toast) toast.dataset.visible = 'true';
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        if (emailFeedback) emailFeedback.textContent = 'COPIAR ↗';
        if (toast) toast.dataset.visible = 'false';
      }, 2400);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', () => copyEmail(btn.dataset.copyEmail || ''));
  });

  // Command Palette (Search icon / Ctrl+K)
  const cmdModal = document.getElementById('cmd-modal');
  const cmdInput = document.getElementById('cmd-input');
  const cmdResults = document.getElementById('cmd-results');
  const openCmdBtn = document.getElementById('open-cmd-btn');

  const ITEMS = [
    { label: 'Experiência profissional (CCM)', meta: 'seção', go: '#experiencia' },
    { label: 'Projetos selecionados', meta: 'seção', go: '#projetos' },
    { label: 'Google Student Ambassador (Gemini)', meta: 'seção', go: '#embaixador' },
    { label: 'Stack & certificações', meta: 'seção', go: '#stack' },
    { label: 'Contato', meta: 'seção', go: '#contato' },
    { label: 'Copiar e-mail (brunoferreira1santos@gmail.com)', meta: 'ação', run: () => copyEmail('brunoferreira1santos@gmail.com') },
    { label: 'Repositório: gemma4-incident-triage', meta: 'GitHub ↗', url: 'https://github.com/Brunovski3/gemma4-incident-triage' },
    { label: 'Repositório: omarchy-mesh (bsantos.mesh)', meta: 'GitHub ↗', url: 'https://github.com/Brunovski3/omarchy-mesh' },
    { label: 'Repositório: mcp-ops-kb', meta: 'GitHub ↗', url: 'https://github.com/Brunovski3/mcp-ops-kb' },
    { label: 'Repositório: k3s-oci-zero-trust', meta: 'GitHub ↗', url: 'https://github.com/Brunovski3/k3s-oci-zero-trust' },
    { label: 'Repositório: komodo-gitops', meta: 'GitHub ↗', url: 'https://github.com/Brunovski3/komodo-gitops' },
    { label: 'Repositório: k8s-azure-tf', meta: 'GitHub ↗', url: 'https://github.com/Brunovski3/k8s-azure-tf' },
    { label: 'Perfil LinkedIn (/in/bruno-ferreira-s)', meta: 'externo ↗', url: 'https://www.linkedin.com/in/bruno-ferreira-s' },
    { label: 'Perfil Hugging Face (@Brunovski)', meta: 'externo ↗', url: 'https://huggingface.co/Brunovski' }
  ];

  let filtered = [...ITEMS];
  let activeIdx = 0;

  const closeCmd = () => {
    if (cmdModal) cmdModal.hidden = true;
  };

  const executeItem = (item) => {
    if (!item) return;
    closeCmd();
    if (item.run) item.run();
    else if (item.go) {
      document.querySelector(item.go)?.scrollIntoView({ behavior: 'smooth' });
    } else if (item.url) {
      window.open(item.url, '_blank', 'noopener');
    }
  };

  const renderCmd = () => {
    if (!cmdResults) return;
    cmdResults.innerHTML = '';
    filtered.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cmd-item${idx === activeIdx ? ' is-active' : ''}`;
      const span = document.createElement('span');
      span.textContent = item.label;
      const small = document.createElement('small');
      small.textContent = item.meta;
      btn.append(span, small);
      btn.addEventListener('click', () => executeItem(item));
      cmdResults.appendChild(btn);
    });
  };

  const openCmd = () => {
    if (!cmdModal || !cmdInput) return;
    cmdModal.hidden = false;
    cmdInput.value = '';
    filtered = [...ITEMS];
    activeIdx = 0;
    renderCmd();
    requestAnimationFrame(() => cmdInput.focus());
  };

  if (openCmdBtn) openCmdBtn.addEventListener('click', openCmd);

  if (cmdInput) {
    cmdInput.addEventListener('input', () => {
      const q = cmdInput.value.trim().toLowerCase();
      filtered = ITEMS.filter(
        (i) => i.label.toLowerCase().includes(q) || i.meta.toLowerCase().includes(q)
      );
      activeIdx = 0;
      renderCmd();
    });

    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' && filtered.length) {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % filtered.length;
        renderCmd();
      } else if (e.key === 'ArrowUp' && filtered.length) {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
        renderCmd();
      } else if (e.key === 'Enter' && filtered.length) {
        e.preventDefault();
        executeItem(filtered[activeIdx]);
      }
    });
  }

  if (cmdModal) {
    cmdModal.addEventListener('click', (e) => {
      if (e.target === cmdModal) closeCmd();
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal && !cmdModal.hidden) closeCmd();
      else openCmd();
    } else if (e.key === 'Escape' && cmdModal && !cmdModal.hidden) {
      closeCmd();
    }
  });
})();

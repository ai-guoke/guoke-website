document.addEventListener('DOMContentLoaded', () => {
  const revealItems = document.querySelectorAll('[data-reveal]');

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealItems.forEach(item => observer.observe(item));

  const navLinks = document.querySelectorAll('.nav a');
  navLinks.forEach(link => {
    link.addEventListener('click', evt => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        evt.preventDefault();
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  const root = document.documentElement;
  const THEME_KEY = 'gk-theme';
  const themeToggle = document.getElementById('theme-toggle');
  const themeToggleText = document.querySelector('.theme-toggle__text');

  const applyTheme = (theme, persist = true) => {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', resolved);
    if (themeToggleText) {
      themeToggleText.textContent = resolved === 'dark' ? '深色' : '浅色';
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', `切换到${resolved === 'dark' ? '浅色' : '深色'}模式`);
    }
    if (persist) {
      window.localStorage.setItem(THEME_KEY, resolved);
    }
  };

  const getStoredTheme = () => window.localStorage.getItem(THEME_KEY);
  const prefersDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  const initTheme = () => {
    const stored = getStoredTheme();
    if (stored) {
      applyTheme(stored, false);
      return;
    }
    applyTheme(prefersDarkQuery.matches ? 'dark' : 'light', false);
  };

  initTheme();

  prefersDarkQuery.addEventListener('change', event => {
    if (!getStoredTheme()) {
      applyTheme(event.matches ? 'dark' : 'light', false);
    }
  });

  themeToggle?.addEventListener('click', () => {
    const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme, true);
  });

  const contactForm = document.querySelector('#contact-form');
  const statusEl = document.querySelector('#form-status');
  const submitBtn = document.querySelector('#contact-submit');

  const setStatus = (message, type = 'neutral') => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.remove('form-status--success', 'form-status--error');
    if (type === 'success') statusEl.classList.add('form-status--success');
    if (type === 'error') statusEl.classList.add('form-status--error');
  };

  if (contactForm) {
    contactForm.addEventListener('submit', async event => {
      event.preventDefault();
      const formData = new FormData(contactForm);
      const payload = Object.fromEntries(formData.entries());

      try {
        submitBtn?.setAttribute('disabled', 'true');
        setStatus('正在发送，请稍候…');
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error('发送失败');
        }

        setStatus('提交成功，我们会尽快与您联系。', 'success');
        contactForm.reset();
      } catch (error) {
        setStatus('发送失败，请稍后重试或直接邮件至 gavincoder@163.com。', 'error');
      } finally {
        submitBtn?.removeAttribute('disabled');
      }
    });
  }
});

(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('themeToggle');
  const topbar = document.querySelector('.topbar');
  const menu = document.getElementById('menuToggle');
  const note = document.getElementById('connectNote');
  const appUrl = String(window.MCI_APP_URL || '').trim();
  const configured = /^https:\/\//i.test(appUrl) && !appUrl.includes('YOUR-CLOUDFLARE-SUBDOMAIN');

  let saved = null;
  try { saved = localStorage.getItem('mci-theme'); } catch (_) {}
  const preferred = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  root.dataset.theme = saved || preferred;
  const updateToggle = () => {
    const light = root.dataset.theme === 'light';
    toggle.querySelector('.theme-icon').textContent = light ? '☾' : '☼';
    toggle.querySelector('.theme-label').textContent = light ? 'Dark mode' : 'Light mode';
    toggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    document.querySelector('meta[name="theme-color"]').content = light ? '#f4f6f8' : '#080e1b';
  };
  updateToggle();
  toggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('mci-theme', root.dataset.theme); } catch (_) {}
    updateToggle();
  });

  if (configured) {
    document.querySelectorAll('[data-app-link]').forEach(link => { link.href = appUrl.replace(/\/$/, '') + '/'; });
    note.textContent = 'Your knowledge space, ready when you are.';
  } else {
    note.textContent = 'Workspace link needs your Cloudflare subdomain — see github-pages/app-config.js.';
    document.querySelectorAll('[data-app-link]').forEach(link => {
      link.addEventListener('click', event => {
        event.preventDefault();
        note.textContent = 'Add your Cloudflare Workers URL in github-pages/app-config.js, then push the update.';
        note.scrollIntoView({behavior:'smooth',block:'center'});
      });
    });
  }

  document.getElementById('year').textContent = new Date().getFullYear();
  menu.addEventListener('click', () => {
    const open = topbar.classList.toggle('menu-open');
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? '×' : '☰';
  });
  document.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', () => {
    topbar.classList.remove('menu-open'); menu.setAttribute('aria-expanded','false'); menu.textContent = '☰';
  }));
})();

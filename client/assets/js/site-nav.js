(() => {
  const header = document.querySelector('.header');
  const nav = header?.querySelector('.nav');
  if (!header || !nav) return;

  const isNested = location.pathname.includes('/pages/');
  const base = isNested ? '../../' : '';
  const href = path => `${base}${path}`;
  const roleForPage = () => /recruiter|candidates|interviews|offers|analytics/.test(location.pathname) ? 'Recruiter' : 'Candidate';

  nav.className = 'nav app-sidebar';
  nav.innerHTML = `
    <a class="app-brand" href="${href('index.html')}" aria-label="HireAI home">
      <span class="app-brand-mark">H</span><span><b>HireAI</b><small>Recruitment platform</small></span>
    </a>
    <div class="sidebar-label">WORKSPACE</div>
    <div class="sidebar-links" id="siteLinks"></div>
    <div class="sidebar-spacer"></div>
    <div class="sidebar-label">PREFERENCES</div>
    <a class="side-link" data-page="settings" data-profile-link href="${href('pages/auth/login.html')}"><span class="side-icon">⚙</span><span>Profile &amp; settings</span></a>
    <a class="side-link" data-page="feedback" href="${href('pages/tools/feedback.html')}"><span class="side-icon">◌</span><span>Feedback</span></a>
    <div class="sidebar-user-wrap">
      <button class="sidebar-user" type="button" aria-label="Open profile options" aria-haspopup="menu" aria-controls="sidebarAccountMenu" aria-expanded="false">
        <span class="user-avatar" data-user-avatar>G</span><span class="sidebar-user-copy"><b data-user-name>Guest</b><small data-user-role>HireAI member</small></span>
      </button>
    </div>
    <div class="sidebar-account-popover" id="sidebarAccountMenu" hidden>
      <a data-profile-link href="${href('pages/auth/login.html')}">Log in</a>
      <button type="button" data-logout hidden>Log out</button>
      <small class="account-status" role="status" aria-live="polite"></small>
    </div>`;

  const topbar = document.createElement('div');
  topbar.className = 'app-topbar';
  topbar.innerHTML = `
    <button class="sidebar-toggle" id="sidebarToggle" type="button" aria-label="Open navigation" aria-expanded="false">☰</button>
    <div class="topbar-title"><span class="topbar-kicker">HIREAI WORKSPACE</span><h1>${document.title.split('|')[0].trim() || 'Overview'}</h1></div>
    <form class="global-search" role="search"><span aria-hidden="true">⌕</span><input aria-label="Search jobs"><kbd>⌘ K</kbd></form>
    <button class="topbar-icon notification-button" type="button" aria-label="Notifications" aria-expanded="false">♧<i></i></button>
    <button class="topbar-profile" type="button" aria-label="Open profile options" aria-haspopup="menu" aria-expanded="false" aria-controls="topbarProfileMenu">
      <span class="user-avatar" data-user-avatar>G</span><span class="topbar-profile-copy"><b data-user-name>Guest</b><small data-user-role>HireAI member</small></span><span class="profile-chevron" aria-hidden="true">↗</span>
    </button>
    <div class="notification-popover" hidden><b>You’re all caught up</b><small>New applications and updates will appear here.</small></div>
    <div class="profile-popover" id="topbarProfileMenu" hidden>
      <a data-profile-link href="${href('pages/auth/login.html')}">Log in</a>
      <button type="button" data-logout hidden>Log out</button>
      <small class="account-status" role="status" aria-live="polite"></small>
    </div>`;
  header.insertAdjacentElement('afterend', topbar);

  const overlay = document.createElement('button');
  overlay.className = 'sidebar-overlay';
  overlay.type = 'button';
  overlay.setAttribute('aria-label', 'Close navigation');
  document.body.append(overlay);

  const studentLinks = [
    ['dashboard', 'Dashboard', '▦', 'pages/dashboard/candidate.html'],
    ['jobs', 'Find jobs', '⌕', 'pages/jobs/jobs.html'],
    ['applications', 'Applications', '▤', 'pages/dashboard/candidate.html#applications'],
    ['resume', 'Resume builder', '▧', 'pages/tools/resume-builder.html'],
    ['career', 'Career AI', '✦', 'pages/tools/ai-career.html'],
    ['profile', 'My profile', '♙', 'pages/tools/profile.html']
  ];
  const recruiterLinks = [
    ['dashboard', 'Dashboard', '▦', 'pages/dashboard/recruiter.html'],
    ['insights', 'AI insights', '✦', 'pages/tools/ai-career.html'],
    ['jobs', 'Jobs', '▤', 'pages/dashboard/recruiter.html#openings'],
    ['candidates', 'Find CVs', '♙', 'pages/dashboard/candidates.html'],
    ['interviews', 'Interviews', '◷', 'pages/dashboard/interviews.html'],
    ['offers', 'Offers', '◇', 'pages/dashboard/offers.html'],
    ['analytics', 'Analytics', '▥', 'pages/dashboard/analytics.html']
  ];
  const linksHost = nav.querySelector('#siteLinks');
  const currentRole = roleForPage();

  function markActive(link) {
    const target = new URL(link.href, location.href);
    const samePath = target.pathname === location.pathname;
    if (samePath && (target.hash ? target.hash === location.hash : !location.hash)) link.classList.add('active');
  }

  function setRole(role) {
    const recruiter = role === 'Recruiter';
    const entries = recruiter ? recruiterLinks : studentLinks;
    linksHost.replaceChildren();
    entries.forEach(([key, label, icon, path]) => {
      const link = document.createElement('a');
      link.className = 'side-link';
      link.dataset.page = key;
      link.href = href(path);
      link.innerHTML = `<span class="side-icon" aria-hidden="true">${icon}</span><span>${label}</span>`;
      markActive(link);
      linksHost.append(link);
    });
    nav.querySelectorAll('[data-page="settings"], [data-page="feedback"]').forEach(markActive);
    document.querySelectorAll('[data-user-role]').forEach(el => { el.textContent = recruiter ? 'Recruiter workspace' : 'Student workspace'; });
  }

  setRole(currentRole);
  const setAccount = user => {
    setRole(user.role);
    document.querySelectorAll('[data-user-name]').forEach(el => { el.textContent = user.name; });
    document.querySelectorAll('[data-user-avatar]').forEach(el => { el.textContent = user.name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase(); });
    document.querySelectorAll('[data-profile-link]').forEach(link => { link.href = href('pages/tools/profile.html'); });
    document.querySelectorAll('[data-logout]').forEach(button => { button.hidden = false; });
    topbar.querySelector('.profile-popover [data-profile-link]').textContent = 'My profile';
    nav.querySelector('.sidebar-account-popover [data-profile-link]').textContent = 'My profile';
    const dashboardLink = document.querySelector('[data-dashboard-link]');
    if (dashboardLink) dashboardLink.href = href(user.role === 'Recruiter' ? 'pages/dashboard/recruiter.html' : 'pages/dashboard/candidate.html');
  };

  if (window.hireAiApi) window.hireAiApi.request('/api/auth/me').then(({ user }) => setAccount(user)).catch(() => {});

  const popover = topbar.querySelector('.profile-popover');
  const accountMenu = nav.querySelector('.sidebar-user');
  const sidebarAccountPopover = nav.querySelector('.sidebar-account-popover');
  const profileTrigger = topbar.querySelector('.topbar-profile');
  accountMenu.addEventListener('click', () => {
    sidebarAccountPopover.hidden = !sidebarAccountPopover.hidden;
    accountMenu.setAttribute('aria-expanded', String(!sidebarAccountPopover.hidden));
    popover.hidden = true;
    profileTrigger.setAttribute('aria-expanded', 'false');
  });
  profileTrigger.addEventListener('click', () => {
    popover.hidden = !popover.hidden;
    profileTrigger.setAttribute('aria-expanded', String(!popover.hidden));
    sidebarAccountPopover.hidden = true;
    accountMenu.setAttribute('aria-expanded', 'false');
    notifications.hidden = true;
  });
  document.querySelectorAll('[data-logout]').forEach(button => button.addEventListener('click', async () => {
    document.querySelectorAll('[data-logout]').forEach(item => { item.disabled = true; });
    try {
      await window.hireAiApi.request('/api/auth/logout', { method: 'POST' });
      location.replace(href('pages/auth/login.html'));
    } catch (error) {
      document.querySelectorAll('[data-logout]').forEach(item => { item.disabled = false; });
      document.querySelectorAll('.account-status').forEach(notice => { notice.textContent = error.message; });
    }
  }));

  const toggle = topbar.querySelector('#sidebarToggle');
  const closeSidebar = () => {
    header.classList.remove('sidebar-open');
    toggle.setAttribute('aria-expanded', 'false');
    overlay.classList.remove('show');
  };
  toggle.addEventListener('click', () => {
    const open = header.classList.toggle('sidebar-open');
    toggle.setAttribute('aria-expanded', String(open));
    overlay.classList.toggle('show', open);
  });
  overlay.addEventListener('click', closeSidebar);
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeSidebar));

  topbar.querySelector('.global-search').addEventListener('submit', event => {
    event.preventDefault();
    const query = topbar.querySelector('.global-search input').value.trim();
    location.href = href(`pages/jobs/jobs.html${query ? `?keyword=${encodeURIComponent(query)}` : ''}`);
  });
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      topbar.querySelector('.global-search input').focus();
    }
    if (event.key === 'Escape') {
      closeSidebar();
      popover.hidden = true;
      sidebarAccountPopover.hidden = true;
      topbar.querySelector('.notification-popover').hidden = true;
      accountMenu.setAttribute('aria-expanded', 'false');
      profileTrigger.setAttribute('aria-expanded', 'false');
    }
  });

  const notificationButton = topbar.querySelector('.notification-button');
  const notifications = topbar.querySelector('.notification-popover');
  notificationButton.addEventListener('click', () => {
    notifications.hidden = !notifications.hidden;
    notificationButton.setAttribute('aria-expanded', String(!notifications.hidden));
    popover.hidden = true;
    sidebarAccountPopover.hidden = true;
    accountMenu.setAttribute('aria-expanded', 'false');
    profileTrigger.setAttribute('aria-expanded', 'false');
  });
  document.addEventListener('click', event => {
    if (!topbar.contains(event.target) && !nav.contains(event.target)) {
      popover.hidden = true;
      sidebarAccountPopover.hidden = true;
      accountMenu.setAttribute('aria-expanded', 'false');
      profileTrigger.setAttribute('aria-expanded', 'false');
      notifications.hidden = true;
      notificationButton.setAttribute('aria-expanded', 'false');
    }
  });
})();

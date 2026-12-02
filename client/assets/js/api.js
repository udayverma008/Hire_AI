(() => {
  const STORAGE_KEY = 'hireai.frontend.demo.v1';
  const WINDOW_STATE_PREFIX = 'hireai-demo-state:';
  const seedJobs = [
    { id: 'role-product-designer', title: 'Product Design Intern', company: 'Northstar Studio', location: 'Remote', type: 'Internship', category: 'Design', salary: 'Paid internship', description: 'Learn to shape clear, thoughtful product experiences alongside an experienced design team.', requirements: ['Design coursework or portfolio projects', 'Figma fundamentals', 'Curiosity and collaboration'], createdAt: '2026-11-27T09:00:00.000Z' },
    { id: 'role-frontend-engineer', title: 'Junior Frontend Developer', company: 'Linear Labs', location: 'Bengaluru · Hybrid', type: 'Full-time', category: 'Engineering', salary: '₹6L–₹10L', description: 'Build accessible interfaces and grow your frontend skills with an experienced product team.', requirements: ['JavaScript fundamentals', 'HTML and responsive CSS', 'Coursework or project experience'], createdAt: '2026-11-25T09:00:00.000Z' },
    { id: 'role-ux-researcher', title: 'UX Research Assistant', company: 'Goodwell', location: 'Remote', type: 'Internship', category: 'Design', salary: 'Paid internship', description: 'Support user interviews and usability studies while learning practical research methods.', requirements: ['Interest in user research', 'Clear note-taking and communication', 'Research coursework is welcome'], createdAt: '2026-11-23T09:00:00.000Z' },
    { id: 'role-marketing-manager', title: 'Graduate Marketing Associate', company: 'Brightside', location: 'Mumbai · Hybrid', type: 'Full-time', category: 'Marketing', salary: '₹5L–₹8L', description: 'Help bring product launches to life with clear stories and thoughtful campaigns.', requirements: ['Strong writing skills', 'Marketing coursework or projects', 'Curiosity about digital products'], createdAt: '2026-11-20T09:00:00.000Z' },
    { id: 'role-data-analyst', title: 'Data Analyst Intern', company: 'Orbit Finance', location: 'Remote', type: 'Internship', category: 'Engineering', salary: 'Paid internship', description: 'Help turn data into clear insights while learning from our analytics team.', requirements: ['Basic spreadsheet or SQL skills', 'Analytical thinking', 'Relevant coursework or projects'], createdAt: '2026-11-18T09:00:00.000Z' },
    { id: 'role-visual-designer', title: 'Junior Visual Designer', company: 'Fieldwork', location: 'Pune · Hybrid', type: 'Full-time', category: 'Design', salary: '₹4L–₹7L', description: 'Create visual assets for digital products and campaigns with guidance from the design team.', requirements: ['Portfolio or class projects', 'Figma or Adobe basics', 'Attention to detail'], createdAt: '2026-11-15T09:00:00.000Z' }
  ];
  let memoryState = null;
  function initialState() { return { jobs: seedJobs, users: [], session: null, profiles: {}, applications: [], savedJobs: {}, browserData: {}, nextId: 1 }; }
  function stateFromTab() {
    try {
      const saved = window.name || '';
      if (saved.startsWith(WINDOW_STATE_PREFIX)) return JSON.parse(saved.slice(WINDOW_STATE_PREFIX.length));
    } catch (_) { /* Ignore unrelated or invalid window.name values. */ }
    return null;
  }
  function normalizeState(state) {
    state.users ||= [];
    state.profiles ||= {};
    state.applications ||= [];
    state.savedJobs ||= {};
    const legacyIds = new Set(state.users.filter(user => !user.passwordSalt || !user.passwordHash).map(user => user.id));
    if (legacyIds.size) {
      state.users = state.users.filter(user => !legacyIds.has(user.id));
      legacyIds.forEach(id => { delete state.profiles[id]; delete state.savedJobs[id]; });
      state.applications = state.applications.filter(item => !legacyIds.has(item.userId) && item.id !== 'demo-application');
      state.jobs.forEach(job => { if (legacyIds.has(job.recruiterId)) delete job.recruiterId; });
      if (legacyIds.has(state.session)) state.session = null;
    }
    return state;
  }
  function readState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalizeState({ ...initialState(), ...JSON.parse(raw) });
    } catch (_) { /* file:// can disable local storage in some browsers. */ }
    const tabState = stateFromTab();
    if (tabState) return normalizeState({ ...initialState(), ...tabState });
    return normalizeState(memoryState || (memoryState = initialState()));
  }
  function writeState(state) {
    memoryState = state;
    const serialized = JSON.stringify(state);
    try { localStorage.setItem(STORAGE_KEY, serialized); } catch (_) { /* Keep this tab's local profile state available. */ }
    try { window.name = WINDOW_STATE_PREFIX + serialized; } catch (_) { /* The session remains in memory for this page. */ }
  }
  function fail(message, status = 400) { const error = new Error(message); error.status = status; throw error; }
  function createPasswordSalt() {
    if (!window.crypto?.getRandomValues) fail('Secure local sign-in is unavailable in this browser. Open the page in a modern browser.');
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
  }
  async function hashPassword(password, salt) {
    if (!window.crypto?.subtle || typeof TextEncoder === 'undefined') fail('Secure local sign-in is unavailable in this browser. Open the page in a modern browser.');
    const data = new TextEncoder().encode(`${salt}:${password}`);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('');
  }
  function bodyOf(options) {
    if (!options.body) return {};
    if (typeof options.body === 'string') { try { return JSON.parse(options.body); } catch (_) { return {}; } }
    return options.body;
  }
  function currentUser(state) { return state.users.find(user => user.id === state.session) || null; }
  function publicUser(user) {
    const { passwordSalt, passwordHash, ...safeUser } = user;
    return safeUser;
  }
  function requireUser(state, role) { const user = currentUser(state); if (!user) fail('Please log in to continue.', 401); if (role && user.role !== role) fail(`Please log in with a ${role.toLowerCase()} account.`, 403); return user; }
  function profileFor(state, user) { return { role: user.role, name: user.name, headline: '', summary: '', skills: '', location: '', company: '', ...(state.profiles[user.id] || {}) }; }
  function jobById(state, id) { return state.jobs.find(job => job.id === id) || null; }
  function applicationView(state, application) { const job = jobById(state, application.jobId); const candidate = state.users.find(user => user.id === application.userId); const profile = candidate ? profileFor(state, candidate) : {}; return { ...application, job: job && { ...job }, candidate: candidate && { id: candidate.id, name: candidate.name, email: candidate.email, headline: profile.headline, summary: profile.summary, skills: profile.skills, location: profile.location } }; }
  async function request(path, options = {}) {
    const state = readState();
    const method = (options.method || 'GET').toUpperCase();
    const body = bodyOf(options);
    const url = new URL(path, location.href);
    const pathname = decodeURIComponent(url.pathname).replace(/\/$/, '');
    const parts = pathname.split('/').filter(Boolean);
    let result;
    if (pathname.endsWith('/api/auth/me')) { const user = currentUser(state); if (!user) fail('Not signed in.', 401); result = { user: publicUser(user) }; }
    else if (pathname.endsWith('/api/auth/register') && method === 'POST') {
      const name = String(body.name || '').trim(), email = String(body.email || '').trim().toLowerCase(), role = body.role === 'Recruiter' ? 'Recruiter' : 'Candidate';
      const password = String(body.password || '');
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) fail('Enter your name, a valid email, and a password with at least 8 characters.');
      if (state.users.some(user => user.email === email)) fail('An account with that email already exists.');
      const passwordSalt = createPasswordSalt();
      const passwordHash = await hashPassword(password, passwordSalt);
      const user = { id: `user-${state.nextId++}`, name, email, role, passwordSalt, passwordHash };
      state.users.push(user);
      state.session = user.id;
      state.profiles[user.id] = { ...profileFor(state, user) };
      writeState(state);
      result = { user: publicUser(user) };
    }
    else if (pathname.endsWith('/api/auth/login') && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (!email || !password) fail('Enter your email and password.');
      const user = state.users.find(item => item.email === email);
      if (!user) fail('No account uses this email yet. Create an account first.', 404);
      if (body.role && user.role !== body.role) fail(`This email is registered as a ${user.role.toLowerCase()} account. Select ${user.role} to continue.`, 403);
      const submittedHash = await hashPassword(password, user.passwordSalt);
      if (submittedHash !== user.passwordHash) fail('The email or password is incorrect.', 401);
      state.session = user.id;
      writeState(state);
      result = { user: publicUser(user) };
    }
    else if (pathname.endsWith('/api/auth/logout') && method === 'POST') { state.session = null; writeState(state); result = { ok: true }; }
    else if (parts.at(-1) === 'jobs' && method === 'GET') {
      let jobs = [...state.jobs]; const keyword = (url.searchParams.get('keyword') || '').toLowerCase(), place = (url.searchParams.get('location') || '').toLowerCase();
      if (keyword) jobs = jobs.filter(job => `${job.title} ${job.company} ${job.category} ${job.description}`.toLowerCase().includes(keyword));
      if (place) jobs = jobs.filter(job => job.location.toLowerCase().includes(place)); result = { jobs };
    }
    else if (parts.at(-1) === 'jobs' && method === 'POST') {
      const user = requireUser(state, 'Recruiter'); const job = { ...body, id: `role-${state.nextId++}`, recruiterId: user.id, createdAt: new Date().toISOString(), requirements: Array.isArray(body.requirements) ? body.requirements : [] }; state.jobs.unshift(job); writeState(state); result = { job };
    }
    else if (parts.at(-2) === 'jobs' && parts.at(-1) !== 'applications') { const job = jobById(state, parts.at(-1)); if (!job) fail('This job could not be found.', 404); result = { job }; }
    else if (parts.at(-1) === 'applications' && method === 'POST' && parts.at(-3) === 'jobs') {
      const user = requireUser(state, 'Candidate'), job = jobById(state, parts.at(-2)); if (!job) fail('This job could not be found.', 404);
      if (state.applications.some(app => app.userId === user.id && app.jobId === job.id)) fail('You have already applied for this role.');
      const application = { id: `application-${state.nextId++}`, userId: user.id, jobId: job.id, status: 'Submitted', coverNote: body.coverNote || '', createdAt: new Date().toISOString() }; state.applications.unshift(application); writeState(state); result = { application: applicationView(state, application) };
    }
    else if (parts.at(-1) === 'saved-jobs' && method === 'GET') { const user = requireUser(state, 'Candidate'); result = { jobs: (state.savedJobs[user.id] || []).map(id => jobById(state, id)).filter(Boolean) }; }
    else if (parts.at(-2) === 'saved-jobs' && method === 'POST') { const user = requireUser(state, 'Candidate'), id = parts.at(-1); if (!jobById(state, id)) fail('This job could not be found.', 404); state.savedJobs[user.id] ||= []; if (!state.savedJobs[user.id].includes(id)) state.savedJobs[user.id].push(id); writeState(state); result = { ok: true }; }
    else if (parts.at(-2) === 'saved-jobs' && method === 'DELETE') { const user = requireUser(state, 'Candidate'), id = parts.at(-1); state.savedJobs[user.id] = (state.savedJobs[user.id] || []).filter(item => item !== id); writeState(state); result = { ok: true }; }
    else if (pathname.endsWith('/api/applications/mine')) { const user = requireUser(state, 'Candidate'); result = { applications: state.applications.filter(app => app.userId === user.id).map(app => applicationView(state, app)) }; }
    else if (parts.at(-2) === 'applications' && method === 'PATCH') {
      requireUser(state, 'Recruiter');
      const app = state.applications.find(item => item.id === parts.at(-1));
      const allowedStatuses = ['Submitted', 'In review', 'Shortlisted', 'Interview', 'Offer', 'Hired', 'Rejected'];
      if (!app) fail('Application not found.', 404);
      if (!allowedStatuses.includes(body.status)) fail('Choose a valid application status.');
      app.status = body.status;
      writeState(state);
      result = { application: applicationView(state, app) };
    }
    else if (pathname.endsWith('/api/profile') && method === 'GET') { const user = requireUser(state); result = { profile: profileFor(state, user) }; }
    else if (pathname.endsWith('/api/profile') && method === 'PATCH') { const user = requireUser(state); state.profiles[user.id] = { ...profileFor(state, user), ...body, role: user.role, name: String(body.name || user.name).trim() }; user.name = state.profiles[user.id].name; writeState(state); result = { profile: profileFor(state, user) }; }
    else if (parts.at(-2) === 'candidates' && method === 'GET') { requireUser(state, 'Recruiter'); const candidate = state.users.find(item => item.id === parts.at(-1) && item.role === 'Candidate'); if (!candidate) fail('Student profile not found.', 404); result = { candidate: { id: candidate.id, email: candidate.email, ...profileFor(state, candidate) } }; }
    else if (pathname.endsWith('/api/dashboard/candidate')) { const user = requireUser(state, 'Candidate'), applications = state.applications.filter(app => app.userId === user.id).map(app => applicationView(state, app)); const profile = profileFor(state, user); const profileCompleteness = Math.round(['headline', 'summary', 'skills', 'location'].filter(key => String(profile[key] || '').trim()).length / 4 * 100); result = { user: publicUser(user), applications, profileCompleteness }; }
    else if (pathname.endsWith('/api/dashboard/recruiter')) { const user = requireUser(state, 'Recruiter'), jobs = state.jobs.filter(job => job.recruiterId === user.id), applications = state.applications.filter(app => jobs.some(job => job.id === app.jobId)).map(app => applicationView(state, app)); result = { user: publicUser(user), jobs, applications }; }
    else fail('This demo action is not available yet.', 404);
    return result;
  }
  function appRoot() { const marker = '/client/'; const at = location.pathname.indexOf(marker); return at >= 0 ? `${location.pathname.slice(0, at)}${marker}` : '/client/'; }
  function dashboardFor(user) { return `${appRoot()}pages/dashboard/${user.role === 'Recruiter' ? 'recruiter' : 'candidate'}.html`; }
  async function updateNavigation() {
    try {
      const { user } = await request('/api/auth/me');
      document.querySelectorAll('[data-user-name]').forEach(el => { el.textContent = user.name; });
      document.querySelectorAll('[data-user-avatar]').forEach(el => { el.textContent = user.name.split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase(); });
      document.querySelectorAll('[data-dashboard-link]').forEach(link => { link.href = dashboardFor(user); });
    } catch (_) { /* Guest navigation stays visible until a demo account is created. */ }
  }
  const storage = {
    get(key, fallback = null) {
      const state = readState();
      if (Object.prototype.hasOwnProperty.call(state.browserData || {}, key)) return state.browserData[key];
      try { const raw = localStorage.getItem(key); if (raw !== null) return JSON.parse(raw); } catch (_) {}
      return fallback;
    },
    set(key, value) {
      const state = readState();
      state.browserData ||= {};
      state.browserData[key] = value;
      writeState(state);
    },
    remove(key) {
      const state = readState();
      if (state.browserData) delete state.browserData[key];
      writeState(state);
      try { localStorage.removeItem(key); } catch (_) {}
    }
  };
  window.hireAiApi = { request, dashboardFor, updateNavigation, storage };
  document.addEventListener('DOMContentLoaded', updateNavigation);
})();

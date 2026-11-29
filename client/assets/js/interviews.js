(() => {
  const KEY = 'hireai.interviews.v1';
  const form = document.getElementById('interviewForm');
  const list = document.getElementById('interviewList');
  const status = document.getElementById('interviewStatus');
  const storage = window.hireAiApi.storage;
  const load = () => storage.get(KEY, []);
  const save = items => storage.set(KEY, items);

  const params = new URLSearchParams(location.search);
  if (params.has('candidate')) form.elements.candidate.value = params.get('candidate');
  if (params.has('role')) form.elements.role.value = params.get('role');

  function render() {
    const items = load().sort((a, b) => a.when.localeCompare(b.when));
    list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'No interviews scheduled yet.';
      list.append(empty);
      return;
    }

    items.forEach(item => {
      const card = document.createElement('article');
      const date = new Date(item.when);
      card.className = 'record-card';
      card.innerHTML = '<div class="record-date"><b></b><small></small></div><div class="record-copy"><b></b><small></small><small></small></div><button type="button" class="record-delete" aria-label="Remove interview">×</button>';
      card.querySelector('.record-date b').textContent = date.toLocaleDateString(undefined, { day: '2-digit' });
      card.querySelector('.record-date small').textContent = date.toLocaleDateString(undefined, { month: 'short' });
      card.querySelector('.record-copy b').textContent = `${item.candidate} · ${item.role}`;
      card.querySelectorAll('.record-copy small')[0].textContent = `${date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })} · Interviewer: ${item.interviewer}`;
      card.querySelectorAll('.record-copy small')[1].textContent = item.location || 'Meeting details not added';
      card.querySelector('button').addEventListener('click', () => {
        save(load().filter(record => record.id !== item.id));
        render();
      });
      list.append(card);
    });
  }

  async function initialize() {
    try {
      const { user } = await window.hireAiApi.request('/api/auth/me');
      if (user.role !== 'Recruiter') throw new Error('Please log in with a recruiter account to manage interviews.');
      render();
    } catch (error) {
      status.textContent = error.message || 'Please log in with a recruiter account to manage interviews.';
      form.querySelectorAll('input, button').forEach(control => { control.disabled = true; });
      list.innerHTML = '<p class="empty-state">Recruiter sign-in is required to view interview records.</p>';
    }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    data.id = `interview-${Date.now()}`;
    const items = load();
    items.push(data);
    save(items);
    form.reset();
    status.textContent = 'Interview saved.';
    render();
  });

  initialize();
})();

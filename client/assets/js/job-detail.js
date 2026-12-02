const api = window.hireAiApi;
const host = document.getElementById('jobDetails');

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function loadJob() {
  const id = new URLSearchParams(location.search).get('id');
  if (!id) {
    host.replaceChildren(make('p', 'muted', 'This job link is missing its ID.'));
    const browse = make('a', 'btn', 'Browse jobs');
    browse.href = 'jobs.html';
    host.append(browse);
    return;
  }

  try {
    const { job } = await api.request(`/api/jobs/${encodeURIComponent(id)}`);
    document.title = `${job.title} | HireAI`;
    host.replaceChildren(
      make('span', 'eyebrow', 'OPEN OPPORTUNITY'),
      make('div', 'company-mark large', (job.company || '?')[0].toUpperCase()),
      make('h1', '', job.title),
      make('p', 'muted', `${job.company} · ${job.location} · ${job.type}`)
    );

    const chips = make('div', 'chips');
    [job.category, job.salary, job.type].filter(Boolean).forEach(value => chips.append(make('span', '', value)));
    host.append(chips);

    const apply = make('button', 'btn', 'Apply for this role ↗');
    apply.type = 'button';
    const noteLabel = make('label', '', 'Short note to the recruiter (optional)');
    const note = document.createElement('textarea');
    note.rows = 3;
    note.maxLength = 3000;
    note.className = 'application-note';
    noteLabel.append(note);
    const status = make('p', 'form-note', '');
    status.setAttribute('role', 'status');

    apply.addEventListener('click', async () => {
      apply.disabled = true;
      status.textContent = 'Submitting application…';
      try {
        await api.request(`/api/jobs/${encodeURIComponent(job.id)}/applications`, {
          method: 'POST',
          body: JSON.stringify({ coverNote: note.value })
        });
        status.textContent = 'Application submitted. You can track it from your candidate dashboard.';
        apply.textContent = 'Application submitted';
      } catch (error) {
        status.textContent = error.status === 401
          ? 'Please log in with a candidate account before applying.'
          : error.message;
        if (error.status === 401) {
          const login = make('a', '', 'Log in');
          login.href = '../auth/login.html';
          status.append(' ', login);
        }
        apply.disabled = false;
      }
    });

    host.append(apply, noteLabel, status, document.createElement('hr'), make('h2', '', 'About the role'), make('p', '', job.description));
    if (job.requirements?.length) {
      host.append(make('h2', '', 'What we’re looking for'));
      const requirements = document.createElement('ul');
      job.requirements.forEach(item => requirements.append(make('li', '', item)));
      host.append(requirements);
    }
  } catch (error) {
    host.replaceChildren(make('p', 'muted', error.status === 404
      ? 'This job may have been removed. Browse current openings to find another role.'
      : error.message));
    const browse = make('a', 'btn', 'Browse jobs');
    browse.href = 'jobs.html';
    host.append(browse);
  }
}

loadJob();

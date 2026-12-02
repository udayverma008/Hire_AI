(() => {
  const api = window.hireAiApi;
  const body = document.getElementById('candidateRows');
  const empty = document.getElementById('candidateEmpty');
  let applications = [];
  const statuses = ['Submitted', 'In review', 'Shortlisted', 'Interview', 'Offer', 'Rejected', 'Hired'];
  const statusClass = status => status.toLowerCase() === 'in review' ? 'review' : status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const cell = (text) => { const td = document.createElement('td'); td.textContent = text; return td; };

  function render() {
    const query = document.getElementById('candidateSearch').value.trim().toLowerCase();
    const statusFilter = document.getElementById('candidateStatus').value;
    const rows = applications.filter(app => (!statusFilter || app.status === statusFilter) && `${app.candidate?.name || ''} ${app.candidate?.email || ''} ${app.job?.title || ''}`.toLowerCase().includes(query));
    body.replaceChildren();
    empty.hidden = rows.length > 0;
    document.getElementById('candidateCount').textContent = `${rows.length} interested student${rows.length === 1 ? '' : 's'}`;

    rows.forEach(app => {
      const tr = document.createElement('tr');
      const person = cell('');
      const personWrap = document.createElement('span'); personWrap.className = 'table-person';
      const initials = document.createElement('i'); initials.textContent = (app.candidate?.name || 'S').split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase();
      const copy = document.createElement('span'), name = document.createElement('b'), email = document.createElement('small');
      name.textContent = app.candidate?.name || 'Student'; email.textContent = app.candidate?.email || '';
      copy.append(name, email); personWrap.append(initials, copy); person.append(personWrap);
      const role = cell(app.job?.title || 'Role');
      const applied = cell(new Date(app.createdAt).toLocaleDateString());
      const statusLabel = app.status || 'Submitted';
      const statusCell = cell(''), badge = document.createElement('span'); badge.className = `status-badge status-${statusClass(statusLabel)}`; badge.textContent = statusLabel; statusCell.append(badge);
      const actions = cell(''); actions.className = 'candidate-table-actions';
      const profile = document.createElement('a'); profile.className = 'button-outline'; profile.textContent = 'Profile'; profile.href = `candidate-profile.html?id=${encodeURIComponent(app.candidate?.id || app.userId)}`;
      const schedule = document.createElement('a'); schedule.className = 'button-outline'; schedule.textContent = 'Interview';
      schedule.href = `interviews.html?${new URLSearchParams({ candidate: app.candidate?.name || 'Student', role: app.job?.title || 'Role' })}`;
      const select = document.createElement('select'); select.className = 'table-select'; select.setAttribute('aria-label', `Update ${app.candidate?.name || 'student'} application status`);
      statuses.forEach(value => { const option = document.createElement('option'); option.textContent = value; option.selected = value === statusLabel; select.append(option); });
      select.addEventListener('change', async () => {
        try { await api.request(`/api/applications/${app.id}`, { method: 'PATCH', body: JSON.stringify({ status: select.value }) }); app.status = select.value; render(); }
        catch (error) { select.value = app.status; alert(error.message); }
      });
      actions.append(profile, schedule, select);
      tr.append(person, role, applied, statusCell, actions); body.append(tr);
    });
  }

  document.getElementById('candidateSearch').addEventListener('input', render);
  document.getElementById('candidateStatus').addEventListener('change', render);
  api.request('/api/dashboard/recruiter').then(data => {
    applications = data.applications || [];
    document.getElementById('candidateTotal').textContent = applications.length;
    document.getElementById('candidateReview').textContent = applications.filter(item => ['Submitted', 'In review'].includes(item.status)).length;
    document.getElementById('candidateShortlist').textContent = applications.filter(item => item.status === 'Shortlisted').length;
    render();
  }).catch(error => {
    body.replaceChildren(); empty.hidden = false;
    empty.textContent = error.status === 401 ? 'Log in with a recruiter account to view interested students.' : 'Could not load interested students.';
  });
})();

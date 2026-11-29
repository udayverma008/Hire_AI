(() => {
  const host = document.querySelector('.candidate-profile-card');
  const id = new URLSearchParams(location.search).get('id');
  const set = (target, value) => { const node = document.getElementById(target); if (node) node.textContent = value || 'Not added'; };
  if (!id) { set('studentSummary', 'This profile link is missing a student ID.'); return; }
  window.hireAiApi.request(`/api/candidates/${encodeURIComponent(id)}`).then(({ candidate }) => {
    document.title = `${candidate.name} | HireAI`;
    set('studentName', candidate.name); set('studentAvatar', candidate.name.split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase());
    set('studentHeadline', candidate.headline); set('studentLocation', candidate.location); set('studentEmail', candidate.email);
    set('studentSummary', candidate.summary); set('studentSkills', candidate.skills); set('studentCompany', candidate.company);
  }).catch(error => { host.innerHTML = ''; const message = document.createElement('p'); message.className = 'empty-state'; message.textContent = error.status === 401 ? 'Log in with a recruiter account to view applicant profiles.' : 'This student profile is not available.'; host.append(message); });
})();

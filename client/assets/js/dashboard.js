const api = window.hireAiApi;

function makeNode(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function activityRow(title, details, trailing) {
  const row = makeNode('div', 'activity-row');
  const copy = makeNode('span', 'activity-copy');
  copy.append(makeNode('b', '', title), makeNode('small', '', details || ''));
  row.append(copy);
  if (trailing) row.append(trailing);
  return row;
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

function applicationStatusClass(status) {
  const key = String(status || 'Submitted').toLowerCase();
  if (key === 'in review') return 'review';
  return key.replace(/[^a-z0-9]+/g, '-');
}

function profileJobScore(job, profile) {
  const terms = `${profile.headline || ''} ${profile.skills || ''} ${profile.summary || ''}`
    .toLowerCase().split(/[^a-z0-9+#.]+/).filter(term => term.length > 2);
  const target = `${job.title} ${job.category} ${job.description} ${job.requirements?.join(' ') || ''}`.toLowerCase();
  return terms.reduce((score, term) => score + (target.includes(term) ? 1 : 0), 0);
}

async function loadCandidateDashboard() {
  const applicationsHost = document.getElementById('candidateApplications');
  const jobsHost = document.getElementById('recommendedJobs');
  try {
    const [{ user, applications, profileCompleteness }, { jobs }, { profile }] = await Promise.all([
      api.request('/api/dashboard/candidate'),
      api.request('/api/jobs'),
      api.request('/api/profile')
    ]);

    setText('candidateGreeting', `Welcome back, ${user.name}.`);
    setText('dashboardMessage', 'Here are opportunities related to your skills and your latest application updates.');
    setText('applicationCount', applications.length);
    setText('profileCompleteness', `${profileCompleteness}%`);
    setText('profileProgressText', `${profileCompleteness}%`);
    setText('recommendedCount', jobs.length);
    const progress = document.getElementById('profileProgressBar');
    if (progress) progress.style.width = `${profileCompleteness}%`;

    const rankedJobs = [...jobs].sort((a, b) => profileJobScore(b, profile) - profileJobScore(a, profile));
    jobsHost.replaceChildren();
    if (!rankedJobs.length) {
      jobsHost.append(makeNode('p', 'empty-state', 'There are no open roles yet. Check back soon.'));
    } else {
      rankedJobs.slice(0, 4).forEach(job => {
        const card = makeNode('article', 'recommended-job-card');
        const mark = makeNode('span', 'job-mark', (job.company || 'H').slice(0, 1).toUpperCase());
        const info = makeNode('div', 'recommended-job-copy');
        info.append(makeNode('b', '', job.title), makeNode('small', '', `${job.company} · ${job.location}`));
        const action = makeNode('a', 'button-outline', 'View job');
        action.href = `../jobs/detail.html?id=${encodeURIComponent(job.id)}`;
        card.append(mark, info, action);
        jobsHost.append(card);
      });
    }

    applicationsHost.replaceChildren();
    if (!applications.length) {
      applicationsHost.append(makeNode('p', 'empty-state', 'No applications yet. Browse the recommended roles above to get started.'));
    } else {
      applications.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).forEach(application => {
        const statusLabel = application.status || 'Submitted';
        const status = makeNode('span', `status-pill status-${applicationStatusClass(statusLabel)}`, statusLabel);
        status.setAttribute('aria-label', `Application status: ${statusLabel}`);
        const row = activityRow(
          application.job?.title || 'Job no longer available',
          `${application.job?.company || ''} · Applied ${new Date(application.createdAt).toLocaleDateString()}`,
          status
        );
        row.classList.add('application-status-row');
        applicationsHost.append(row);
      });
    }
  } catch (error) {
    applicationsHost.replaceChildren(makeNode('p', 'empty-state', error.status === 401 ? 'Please log in with a student account to see your dashboard.' : error.message));
    jobsHost.replaceChildren(makeNode('p', 'empty-state', 'Log in to see roles matched to your profile.'));
    setText('dashboardMessage', 'Your student dashboard needs an active student account.');
  }
}

function profileLink(application) {
  const link = makeNode('a', 'button-outline', 'View profile');
  link.href = `candidate-profile.html?id=${encodeURIComponent(application.candidate?.id || application.userId)}`;
  return link;
}

function interviewLink(application) {
  const link = makeNode('a', 'button-primary-small', 'Schedule interview');
  const query = new URLSearchParams({
    candidate: application.candidate?.name || 'Student',
    role: application.job?.title || 'Role'
  });
  link.href = `interviews.html?${query}`;
  return link;
}

async function loadRecruiterDashboard() {
  const jobsHost = document.getElementById('recruiterJobs');
  const applicantsHost = document.getElementById('recruiterApplications');
  try {
    const { user, jobs, applications } = await api.request('/api/dashboard/recruiter');
    setText('recruiterGreeting', `Welcome back, ${user.name}.`);
    setText('recruiterMessage', 'Post roles, review interested students, and schedule the next step.');
    setText('recruiterJobCount', jobs.length);
    setText('recruiterApplicantCount', applications.length);
    setText('recruiterReviewCount', applications.filter(app => ['Submitted', 'In review'].includes(app.status)).length);
    let interviewCount = 0;
    try { interviewCount = api.storage.get('hireai.interviews.v1', []).length; } catch (_) { }
    setText('recruiterInterviewCount', interviewCount);

    jobsHost.replaceChildren();
    if (!jobs.length) jobsHost.append(makeNode('p', 'empty-state', 'You have not posted a job yet. Use the form above to publish your first opening.'));
    jobs.forEach(job => {
      const count = applications.filter(application => application.jobId === job.id).length;
      const view = makeNode('a', 'button-outline', 'View applicants');
      view.href = 'candidates.html';
      const row = activityRow(job.title, `${job.company} · ${job.location} · ${job.type} · ${count} interested student${count === 1 ? '' : 's'}`, view);
      jobsHost.append(row);
    });

    applicantsHost.replaceChildren();
    if (!applications.length) {
      applicantsHost.append(makeNode('p', 'empty-state', 'Students who apply to your jobs will appear here. Use Find CVs to browse interested applicants.'));
    } else {
      applications.forEach(application => {
        const row = makeNode('article', 'interested-student-row');
        const initials = makeNode('span', 'student-avatar', (application.candidate?.name || 'S').split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase());
        const info = makeNode('div', 'student-info');
        info.append(makeNode('b', '', application.candidate?.name || 'Student'), makeNode('small', '', `${application.job?.title || 'Role'} · ${application.candidate?.headline || 'Profile available'}`));
        const statusLabel = application.status || 'Submitted';
        const status = makeNode('span', `status-pill status-${applicationStatusClass(statusLabel)}`, statusLabel);
        const actions = makeNode('div', 'student-actions');
        actions.append(profileLink(application), interviewLink(application));
        row.append(initials, info, status, actions);
        applicantsHost.append(row);
      });
    }
  } catch (error) {
    jobsHost.replaceChildren(makeNode('p', 'empty-state', error.status === 401 ? 'Please log in with a recruiter account to manage jobs and students.' : error.message));
    applicantsHost.replaceChildren(makeNode('p', 'empty-state', 'Recruiter tools need an active recruiter account.'));
    setText('recruiterMessage', 'Log in with a recruiter account to open your hiring workspace.');
  }
}

const createJobForm = document.getElementById('createJobForm');
if (createJobForm) {
  createJobForm.addEventListener('submit', async event => {
    event.preventDefault();
    const status = document.getElementById('jobFormStatus');
    const button = createJobForm.querySelector('[type=submit]');
    const data = Object.fromEntries(new FormData(createJobForm));
    data.requirements = data.requirements.split('\n').map(item => item.trim()).filter(Boolean);
    button.disabled = true;
    status.textContent = 'Publishing job…';
    try {
      await api.request('/api/jobs', { method: 'POST', body: JSON.stringify(data) });
      createJobForm.reset();
      status.textContent = 'Job published and visible in job search.';
      await loadRecruiterDashboard();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
}

if (document.getElementById('candidateApplications')) loadCandidateDashboard();
if (document.getElementById('candidateApplications')) {
  window.addEventListener('storage', event => {
    if (event.key === 'hireai.frontend.demo.v1' || event.key === null) loadCandidateDashboard();
  });
}
if (document.getElementById('recruiterJobs')) loadRecruiterDashboard();

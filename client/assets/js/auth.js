// REGISTER FORM
const registerForm = document.getElementById('registerForm');

if (registerForm) {

  registerForm.addEventListener('submit', async function (event) {

    event.preventDefault();

    const status = registerForm.querySelector('[role="status"]');
    const button = registerForm.querySelector('[type="submit"]');

    button.disabled = true;

    if (status) {
      status.textContent = 'Creating your account...';
    }

    try {

      const payload = await window.hireAiApi.request(
        '/api/auth/register',
        {
          method: 'POST',

          body: JSON.stringify({

            name: registerForm.elements.name.value.trim(),

            email: registerForm.elements.email.value.trim(),

            password: registerForm.elements.password.value,

            role: registerForm.elements.role.value

          })
        }
      );

      if (status) {
        status.textContent = 'Account created successfully!';
      }

      // Redirect according to user role
      location.href = window.hireAiApi.dashboardFor(payload.user);

    }

    catch (error) {

      if (status) {
        status.textContent = error.message;
      }

      button.disabled = false;

    }

  });

}

// LOGIN FORM
const loginForm = document.getElementById('loginForm');

if (loginForm) {

  // Keep an already signed-in user out of the login screen.
  window.hireAiApi.request('/api/auth/me')
    .then(({ user }) => {
      location.replace(window.hireAiApi.dashboardFor(user));
    })
    .catch(() => {});

  loginForm.addEventListener('submit', async function (event) {

    event.preventDefault();

    const message = document.getElementById('message');

    const button = loginForm.querySelector('[type="submit"]');

    button.disabled = true;

    if (message) {
      message.textContent = 'Signing in...';
    }

    try {

      const payload = await window.hireAiApi.request(
        '/api/auth/login',
        {
          method: 'POST',

          body: JSON.stringify({

            email: loginForm.elements.email.value.trim(),

            password: loginForm.elements.password.value,

            role: loginForm.elements.role?.value || 'Candidate'

          })
        }
      );

      if (message) {
        message.textContent = 'Login successful! Opening dashboard...';
      }

      const loading = document.getElementById('loginLoading');
      if (loading) {
        const nameParts = payload.user.name.trim().split(/\s+/).filter(Boolean);
        const firstName = nameParts[0] || 'there';
        const initials = nameParts.slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'U';
        document.getElementById('loginLoadingAvatar').textContent = initials;
        document.getElementById('loginLoadingName').textContent = `Welcome back, ${firstName}`;
        document.getElementById('loginLoadingRole').textContent = payload.user.role === 'Recruiter'
          ? 'RECRUITER WORKSPACE'
          : 'STUDENT WORKSPACE';
        document.getElementById('loginLoadingCopy').textContent = payload.user.role === 'Recruiter'
          ? 'Your hiring workspace is getting ready.'
          : 'Finding opportunities that fit your profile.';
        loading.hidden = false;
        document.body.setAttribute('aria-busy', 'true');
        await new Promise(resolve => setTimeout(resolve, 2400));
      }

      // Route to the dashboard for the account's saved role.
      location.replace(window.hireAiApi.dashboardFor(payload.user));

    }

    catch (error) {

      if (message) {
        message.textContent = error.message;
      }

      button.disabled = false;

    }

  });

}

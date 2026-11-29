// 1. Dynamic Copyright Year

const year = document.getElementById('year');

if (year) {
    year.textContent = new Date().getFullYear();
}

// 2. Frontend Job Search

const searchForm = document.getElementById('search');

if (searchForm) {

    searchForm.addEventListener('submit', function (event) {

        event.preventDefault();

        const keyword = document.getElementById('keyword')?.value.trim() || '';

        const locationText = document.getElementById('location')?.value.trim() || '';

        const params = new URLSearchParams();

        if (keyword) params.set('keyword', keyword);

        if (locationText) params.set('location', locationText);

        window.location.href =
            `pages/jobs/jobs.html?${params.toString()}`;

    });

}

// 3. Demo Form Handling

document.querySelectorAll('[data-demo-form]').forEach(form => {

    form.addEventListener('submit', function (event) {

        event.preventDefault();

        const message = form.querySelector('[role="status"]');

        const submitButton = form.querySelector('[type="submit"]');

        if (message) {

            message.textContent =
                form.dataset.success || 'Saved successfully for this demo.';

        }

        if (submitButton) {

            const originalText = submitButton.textContent;

            submitButton.textContent = 'Saved ✓';

            submitButton.disabled = true;

            setTimeout(() => {

                submitButton.textContent = originalText;

                submitButton.disabled = false;

            }, 2000);

        }

    });

});

// 4. Password Show / Hide

document.querySelectorAll('[data-toggle-password]').forEach(button => {

    button.addEventListener('click', function () {

        const input = document.getElementById(
            button.dataset.togglePassword
        );

        if (!input) return;

        const isPassword = input.type === 'password';

        input.type = isPassword ? 'text' : 'password';

        button.textContent = isPassword ? 'Hide' : 'Show';

        button.setAttribute(
            'aria-label',
            isPassword ? 'Hide password' : 'Show password'
        );

    });

});

// 5. Active Navigation Links

document.querySelectorAll('.nav-links a').forEach(link => {

    if (link.href === window.location.href) {

        link.classList.add('active');

    }

});

// 6. Smooth Scroll for Anchor Links

document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener('click', function (event) {

        const target = document.querySelector(link.getAttribute('href'));

        if (target) {

            event.preventDefault();

            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });

        }

    });

});

# HireAI Frontend

HireAI is a static recruitment and career platform frontend built with HTML, CSS, and vanilla JavaScript. The repository contains no backend server.

## Run the frontend

Open `client/index.html` in a browser, or open the `client` folder with VS Code Live Server. The root `index.html` redirects to the frontend landing page.

The demo interface stores account and workflow data in the browser's local storage when available. This data stays in that browser and is not shared with a server or other devices. The API adapter in `client/assets/js/api.js` provides local demo behavior for the frontend.

## Backend integration

A teammate can connect the frontend to an API by setting `apiBaseUrl` in `client/assets/js/config.js`. Backend services and deployment are outside this frontend repository.

The resume builder supports local draft saving, font and color choices, optional photo, editable sections, and print-to-PDF.

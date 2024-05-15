document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    window.Electron.login(email, password);
})


Electron.on('login-error', (message) => {
    const errorMessageDiv = document.getElementById('error-message');
    errorMessageDiv.textContent = message;
    errorMessageDiv.style.display = 'block';
});

const link = document.getElementById('signup-link');
link.addEventListener('click', (e) => {
    e.preventDefault();
    window.Electron.openSignupWindow();
});
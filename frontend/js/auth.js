(function () {
  'use strict';

  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const title = document.getElementById('authTitle');
  const description = document.getElementById('authDescription');
  const kicker = document.getElementById('authKicker');

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function showLogin() {
    loginForm.hidden = false;
    registerForm.hidden = true;
    title.textContent = 'Welcome back';
    description.textContent = 'Sign in to pick up where you left off.';
    kicker.textContent = 'YOUR CAMPUS IS CLOSER';
    document.getElementById('loginError').textContent = '';
    refreshIcons();
  }

  function showRegister() {
    loginForm.hidden = true;
    registerForm.hidden = false;
    title.textContent = 'Join your campus';
    description.textContent = 'Create an account to start sharing.';
    kicker.textContent = 'GOOD TO HAVE YOU HERE';
    document.getElementById('registerError').textContent = '';
    refreshIcons();
  }

  function setSubmitting(form, submitting, label) {
    const button = form.querySelector('button[type="submit"]');
    button.disabled = submitting;
    button.classList.toggle('is-loading', submitting);
    button.querySelector('span').textContent = submitting ? 'Just a moment...' : label;
  }

  document.getElementById('showRegister').addEventListener('click', showRegister);
  document.getElementById('showLogin').addEventListener('click', showLogin);

  loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    const errorEl = document.getElementById('loginError');
    errorEl.textContent = '';
    setSubmitting(loginForm, true, 'Sign in');

    try {
      const data = new FormData(loginForm);
      await window.CampusLoopAPI.login(
        data.get('email').trim(),
        data.get('password')
      );
      window.location.replace('index.html');
    } catch (error) {
      errorEl.textContent = error.status === 401
        ? 'That email and password combination did not match.'
        : error.message || 'Unable to sign in. Check that the backend is running.';
      setSubmitting(loginForm, false, 'Sign in');
    }
  });

  registerForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    const errorEl = document.getElementById('registerError');
    errorEl.textContent = '';
    setSubmitting(registerForm, true, 'Create account');

    try {
      const data = new FormData(registerForm);
      const email = data.get('email').trim();
      const password = data.get('password');
      await window.CampusLoopAPI.register({
        fullName: data.get('fullName').trim(),
        email: email,
        password: password,
        college: data.get('college').trim() || null
      });
      await window.CampusLoopAPI.login(email, password);
      window.location.replace('index.html');
    } catch (error) {
      errorEl.textContent = error.message || 'Unable to create the account.';
      setSubmitting(registerForm, false, 'Create account');
    }
  });

  window.CampusLoopAPI.getCurrentUser().then(function () {
    window.location.replace('index.html');
  }).catch(function (error) {
    if (error.status !== 401) {
      document.getElementById('loginError').textContent =
        'CampusLoop could not reach the backend. Start it, then try again.';
    }
  });

  refreshIcons();
})();

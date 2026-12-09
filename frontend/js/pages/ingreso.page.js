import { login } from '../api/auth.api.js';
import { icon, showBanner, hideBanner } from '../ui/ui.js';

const form = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const toggleBtn = document.getElementById('toggle-password');
const loginBtn = document.getElementById('login-btn');
const statusBanner = document.getElementById('status-banner');

// --- Validación en el navegador (el servidor valida de nuevo) ---------------

function setError(input, message) {
  const errorEl = document.getElementById(`${input.id}-error`);
  errorEl.textContent = message;
  errorEl.hidden = !message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  return !message;
}

function validate() {
  const email = emailInput.value.trim();
  const okEmail = setError(
    emailInput,
    !email ? 'Escriba su correo.' : !emailInput.validity.valid ? 'El correo no es válido.' : ''
  );
  const okPassword = setError(passwordInput, passwordInput.value.trim() ? '' : 'Escriba su contraseña.');
  if (!okEmail) emailInput.focus();
  else if (!okPassword) passwordInput.focus();
  return okEmail && okPassword;
}

// --- Mostrar / ocultar la contraseña ------------------------------------------

toggleBtn.addEventListener('click', () => {
  const show = passwordInput.type === 'password';
  passwordInput.type = show ? 'text' : 'password';
  toggleBtn.replaceChildren(icon(show ? 'eye-off' : 'eye'));
  toggleBtn.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
});

// --- Ingresar -------------------------------------------------------------------

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  hideBanner(statusBanner);
  if (!validate()) return;

  loginBtn.disabled = true;
  loginBtn.classList.add('is-loading');

  try {
    // POST /api/auth/login: el servidor busca el veterinario con SQL parametrizado
    const user = await login(emailInput.value.trim(), passwordInput.value.trim());
    // Se guarda quién ingresó (solo en esta pestaña del navegador)
    sessionStorage.setItem('vetcare-user', JSON.stringify(user));
    window.location.href = './inicio.html';
  } catch (error) {
    // 401: "Correo o contraseña incorrectos" (mensaje del servidor)
    showBanner(statusBanner, 'error', error.message);
    passwordInput.select();
    loginBtn.disabled = false;
    loginBtn.classList.remove('is-loading');
  }
});

emailInput.focus();

import { getPet, createPet, updatePet } from '../api/pets.api.js';
import { getClients } from '../api/clients.api.js';
import { getBreeds } from '../api/breeds.api.js';

const form = document.getElementById('pet-form');
const formTitle = document.getElementById('form-title');
const statusBanner = document.getElementById('status-banner');
const saveBtn = document.getElementById('save-btn');

const petIdInput = document.getElementById('pet-id');
const nameInput = document.getElementById('name');
const clientSelect = document.getElementById('client_id');
const breedSelect = document.getElementById('breed_id');
const sexSelect = document.getElementById('sex');
const birthDateInput = document.getElementById('birth_date');
const weightInput = document.getElementById('weight_kg');
const colorInput = document.getElementById('color');
const activeCheckbox = document.getElementById('is_active');

// Si la URL trae ?id=5 el formulario edita; si no, crea una mascota nueva
const petId = new URLSearchParams(window.location.search).get('id');

// --- Mensajes al usuario -------------------------------------------------

function showError(message) {
  statusBanner.textContent = message;
  statusBanner.className = 'status status--error';
  statusBanner.hidden = false;
}

function showSuccess(message) {
  statusBanner.textContent = message;
  statusBanner.className = 'status status--success';
  statusBanner.hidden = false;
}

function clearStatus() {
  statusBanner.hidden = true;
  statusBanner.textContent = '';
}

// --- Listas desplegables --------------------------------------------------

function fillSelect(select, placeholder, items, getValue, getLabel) {
  select.innerHTML = '';

  const first = document.createElement('option');
  first.value = '';
  first.textContent = placeholder;
  select.appendChild(first);

  for (const item of items) {
    const option = document.createElement('option');
    option.value = String(getValue(item));
    // textContent (y no innerHTML) para que un nombre con "<b>" se vea como texto
    option.textContent = getLabel(item);
    select.appendChild(option);
  }
}

async function loadCatalogs() {
  const [clients, breeds] = await Promise.all([getClients(), getBreeds()]);

  fillSelect(
    clientSelect,
    'Seleccione un dueño...',
    clients,
    (c) => c.id,
    (c) => `${c.nombre} (${c.documento})`
  );

  fillSelect(
    breedSelect,
    'Seleccione una raza...',
    breeds,
    (b) => b.id,
    (b) => `${b.raza} (${b.especie})`
  );
}

// --- Llenar el formulario al editar --------------------------------------

function fillForm(pet) {
  petIdInput.value = pet.id;
  nameInput.value = pet.name ?? '';
  clientSelect.value = String(pet.client_id);
  breedSelect.value = String(pet.breed_id);
  sexSelect.value = pet.sex ?? '';
  birthDateInput.value = pet.birth_date ?? '';
  weightInput.value = pet.weight_kg ?? '';
  colorInput.value = pet.color ?? '';
  activeCheckbox.checked = Boolean(pet.is_active);
}

// --- Enviar el formulario --------------------------------------------------

// Arma el cuerpo JSON con los nombres de columna que espera la API
function readFormData() {
  return {
    name: nameInput.value,
    client_id: clientSelect.value,
    breed_id: breedSelect.value,
    sex: sexSelect.value,
    birth_date: birthDateInput.value,
    weight_kg: weightInput.value,
    color: colorInput.value,
    is_active: activeCheckbox.checked,
  };
}

const FIELD_LABELS = {
  name: 'name',
  client_id: 'client_id',
  breed_id: 'breed_id',
  sex: 'sex',
  birth_date: 'birth_date',
  weight_kg: 'weight_kg',
  color: 'color',
};

function showFieldError(fieldName, message) {
  const error = document.getElementById(`${FIELD_LABELS[fieldName]}-error`);
  if (!error) return;
  error.textContent = message;
  error.hidden = false;

  const input = document.getElementById(fieldName);
  if (input) input.setAttribute('aria-invalid', 'true');
}

function clearFieldErrors() {
  for (const fieldName of Object.values(FIELD_LABELS)) {
    const error = document.getElementById(`${fieldName}-error`);
    const input = document.getElementById(fieldName);
    if (error) {
      error.textContent = '';
      error.hidden = true;
    }
    if (input) input.removeAttribute('aria-invalid');
  }
}

function getTodayString() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
}

function validateForm(data) {
  clearFieldErrors();
  const errors = [];

  const name = data.name.trim();
  if (!name) {
    errors.push(['name', 'El nombre de la mascota es obligatorio']);
  } else if (name.length > 60) {
    errors.push(['name', 'El nombre no puede superar los 60 caracteres']);
  }

  if (!/^\d+$/.test(data.client_id) || Number(data.client_id) <= 0) {
    errors.push(['client_id', 'Seleccione un dueño']);
  }

  if (!/^\d+$/.test(data.breed_id) || Number(data.breed_id) <= 0) {
    errors.push(['breed_id', 'Seleccione una raza']);
  }

  if (!['Macho', 'Hembra'].includes(data.sex)) {
    errors.push(['sex', "Seleccione 'Macho' o 'Hembra'"]);
  }

  if (data.birth_date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.birth_date)) {
      errors.push(['birth_date', 'La fecha debe tener formato YYYY-MM-DD']);
    } else if (data.birth_date > getTodayString()) {
      errors.push(['birth_date', 'La fecha de nacimiento no puede ser futura']);
    }
  }

  if (data.weight_kg !== '') {
    const weight = Number(data.weight_kg);
    if (
      !/^\d+(?:\.\d{1,2})?$/.test(data.weight_kg) ||
      !Number.isFinite(weight) ||
      weight <= 0 ||
      weight > 999.99
    ) {
      errors.push(['weight_kg', 'El peso debe ser mayor que 0 y menor o igual a 999.99']);
    }
  }

  if (data.color.trim().length > 40) {
    errors.push(['color', 'El color no puede superar los 40 caracteres']);
  }

  for (const [fieldName, message] of errors) {
    showFieldError(fieldName, message);
  }

  if (errors.length) {
    document.getElementById(errors[0][0])?.focus();
  }

  return errors.length === 0;
}

async function handleSubmit(event) {
  event.preventDefault();
  clearStatus();

  try {
    const data = readFormData();
    if (!validateForm(data)) return;

    saveBtn.disabled = true;

    if (petId) {
      await updatePet(petId, data);
      showSuccess('Mascota actualizada correctamente. Volviendo al listado...');
    } else {
      await createPet(data);
      showSuccess('Mascota creada correctamente. Volviendo al listado...');
    }

    // Dejamos ver el mensaje un momento y volvemos al listado
    setTimeout(() => {
      window.location.href = '../index.html';
    }, 1200);
  } catch (error) {
    // El mensaje viene del servidor (400 datos inválidos, 404, 409...)
    showError(error.message);
    saveBtn.disabled = false;
  }
}

// --- Inicio ----------------------------------------------------------------

async function init() {
  // La fecha de nacimiento no puede ser futura: el máximo es hoy
  const now = new Date();
  birthDateInput.max = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');

  form.addEventListener('submit', handleSubmit);

  try {
    // Primero las listas, para poder seleccionar el dueño y la raza al editar
    await loadCatalogs();

    if (petId) {
      formTitle.textContent = 'Editar mascota';
      fillForm(await getPet(petId));
    }
  } catch (error) {
    showError(`No se pudo cargar el formulario: ${error.message}`);
    saveBtn.disabled = true;
  }
}

init();

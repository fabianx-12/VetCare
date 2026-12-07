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

async function handleSubmit(event) {
  event.preventDefault();
  clearStatus();
  saveBtn.disabled = true;

  try {
    const data = readFormData();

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

import { getPet, createPet, updatePet } from '../api/pets.api.js';
import { getClients } from '../api/clients.api.js';
import { getBreeds } from '../api/breeds.api.js';
import { initShell, toast, showBanner, hideBanner, speciesEmoji } from '../ui/ui.js';

const form = document.getElementById('pet-form');
const formTitle = document.getElementById('form-title');
const statusBanner = document.getElementById('status-banner');
const saveBtn = document.getElementById('save-btn');

const petIdInput = document.getElementById('pet-id');
const nameInput = document.getElementById('name');
const clientSelect = document.getElementById('client_id');
const breedSelect = document.getElementById('breed_id');
const sexGroup = document.querySelector('.choice');
const birthDateInput = document.getElementById('birth_date');
const weightInput = document.getElementById('weight_kg');
const colorInput = document.getElementById('color');
const activeCheckbox = document.getElementById('is_active');

// Vista previa
const pv = {
  avatar: document.getElementById('pv-avatar'),
  name: document.getElementById('pv-name'),
  breed: document.getElementById('pv-breed'),
  owner: document.getElementById('pv-owner'),
  sex: document.getElementById('pv-sex'),
  age: document.getElementById('pv-age'),
  weight: document.getElementById('pv-weight'),
  color: document.getElementById('pv-color'),
  status: document.getElementById('pv-status'),
};

// Si la URL trae ?id=5 el formulario edita; si no, crea una mascota nueva
const petId = new URLSearchParams(window.location.search).get('id');

// Razas por id, para saber la especie de la raza elegida (emoji de la vista previa)
const breedsById = new Map();

function todayISO() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
}

// --- Listas desplegables --------------------------------------------------

function createOption(value, text) {
  const option = document.createElement('option');
  option.value = String(value);
  // textContent (y no innerHTML) para que un nombre con "<b>" se vea como texto
  option.textContent = text;
  return option;
}

async function loadCatalogs() {
  const [clients, breeds] = await Promise.all([getClients(), getBreeds()]);

  // Dueños: GET /api/clients
  clientSelect.replaceChildren(createOption('', 'Seleccione un dueño...'));
  for (const c of clients) {
    clientSelect.appendChild(createOption(c.id, `${c.nombre} (${c.documento})`));
  }

  // Razas: GET /api/breeds, agrupadas por especie con <optgroup>
  breedSelect.replaceChildren(createOption('', 'Seleccione una raza...'));
  const groups = new Map();
  for (const b of breeds) {
    breedsById.set(String(b.id), b);
    if (!groups.has(b.especie)) {
      const group = document.createElement('optgroup');
      group.label = `${speciesEmoji(b.especie)} ${b.especie}`;
      groups.set(b.especie, group);
      breedSelect.appendChild(group);
    }
    groups.get(b.especie).appendChild(createOption(b.id, b.raza));
  }
}

// --- Llenar el formulario al editar --------------------------------------

function fillForm(pet) {
  petIdInput.value = pet.id;
  nameInput.value = pet.name ?? '';
  clientSelect.value = String(pet.client_id);
  breedSelect.value = String(pet.breed_id);
  form.elements.sex.value = pet.sex ?? '';
  birthDateInput.value = pet.birth_date ?? '';
  weightInput.value = pet.weight_kg ?? '';
  colorInput.value = pet.color ?? '';
  activeCheckbox.checked = Boolean(pet.is_active);
}

// --- Vista previa (se actualiza en cada cambio) -----------------------------

function ageText(isoDate) {
  if (!isoDate) return '—';
  const birth = new Date(`${isoDate}T00:00:00`);
  const now = new Date();
  if (Number.isNaN(birth.getTime()) || birth > now) return '—';
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return rest <= 0 ? 'Menos de 1 mes' : `${rest} ${rest === 1 ? 'mes' : 'meses'}`;
  const y = `${years} ${years === 1 ? 'año' : 'años'}`;
  return rest ? `${y} y ${rest} ${rest === 1 ? 'mes' : 'meses'}` : y;
}

let lastSpecies = null;

function updatePreview() {
  const breed = breedsById.get(breedSelect.value);
  const species = breed ? breed.especie : null;

  pv.name.textContent = nameInput.value.trim() || 'Sin nombre';
  pv.breed.textContent = breed ? `${breed.raza} · ${breed.especie}` : 'Raza sin elegir';
  pv.avatar.textContent = speciesEmoji(species);
  if (species !== lastSpecies) {
    // pequeño "rebote" del avatar cuando cambia la especie
    pv.avatar.classList.add('is-bouncing');
    setTimeout(() => pv.avatar.classList.remove('is-bouncing'), 250);
    lastSpecies = species;
  }

  const owner = clientSelect.selectedOptions[0];
  pv.owner.textContent = clientSelect.value && owner ? owner.textContent.replace(/\s\(.*\)$/, '') : '—';
  const sex = form.elements.sex.value;
  pv.sex.textContent = sex ? (sex === 'Hembra' ? '♀ Hembra' : '♂ Macho') : '—';
  pv.age.textContent = ageText(birthDateInput.value);
  pv.weight.textContent = weightInput.value && Number(weightInput.value) > 0 ? `${weightInput.value} kg` : '—';
  pv.color.textContent = colorInput.value.trim() || '—';

  pv.status.className = `badge ${activeCheckbox.checked ? 'badge--ok' : 'badge--off'}`;
  pv.status.lastChild.textContent = activeCheckbox.checked ? 'Activa' : 'Inactiva';
}

// --- Validaciones en el navegador -----------------------------------------
// Son las mismas reglas que valida el servidor (pets.controller.js).
// Si algo se escapa, el servidor responde 400 y mostramos su mensaje.

const VALIDATORS = {
  name: () => {
    const v = nameInput.value.trim();
    if (!v) return 'El nombre es obligatorio.';
    if (v.length > 60) return 'Máximo 60 caracteres.';
    return '';
  },
  client_id: () => (clientSelect.value ? '' : 'Seleccione el dueño.'),
  breed_id: () => (breedSelect.value ? '' : 'Seleccione la raza.'),
  sex: () => (form.elements.sex.value ? '' : "Seleccione 'Macho' o 'Hembra'."),
  birth_date: () => {
    if (!birthDateInput.value) return birthDateInput.validity.badInput ? 'Fecha no válida.' : '';
    if (birthDateInput.value > todayISO()) return 'La fecha de nacimiento no puede ser futura.';
    return '';
  },
  weight_kg: () => {
    if (weightInput.validity.badInput) return 'Escriba un número válido.';
    if (weightInput.value === '') return '';
    const n = Number(weightInput.value);
    if (!/^\d+(?:\.\d{1,2})?$/.test(weightInput.value)) return 'Use un número con máximo 2 decimales (ej.: 4.5).';
    if (!(n > 0)) return 'El peso debe ser mayor que 0.';
    if (n > 999.99) return 'El peso no puede superar 999.99 kg.';
    return '';
  },
  color: () => (colorInput.value.trim().length > 40 ? 'Máximo 40 caracteres.' : ''),
};

function fieldElement(name) {
  return name === 'sex' ? sexGroup : document.getElementById(name);
}

// Valida un campo y muestra (u oculta) su mensaje de error
function validateField(name) {
  const message = VALIDATORS[name]();
  const errorEl = document.getElementById(`${name}-error`);
  const el = fieldElement(name);
  errorEl.textContent = message;
  errorEl.hidden = !message;
  el.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (el.classList.contains('input')) el.classList.toggle('is-valid', !message && el.value !== '');
  return !message;
}

function validateAll() {
  let firstInvalid = null;
  for (const name of Object.keys(VALIDATORS)) {
    if (!validateField(name) && !firstInvalid) firstInvalid = name;
  }
  if (firstInvalid) {
    const el = firstInvalid === 'sex' ? sexGroup.querySelector('input') : fieldElement(firstInvalid);
    el.focus();
  }
  return !firstInvalid;
}

// --- Enviar el formulario --------------------------------------------------

// Arma el cuerpo JSON con los nombres de columna que espera la API
function readFormData() {
  return {
    name: nameInput.value,
    client_id: clientSelect.value,
    breed_id: breedSelect.value,
    sex: form.elements.sex.value,
    birth_date: birthDateInput.value,
    weight_kg: weightInput.value,
    color: colorInput.value,
    is_active: activeCheckbox.checked,
  };
}

async function handleSubmit(event) {
  event.preventDefault();
  hideBanner(statusBanner);

  if (!validateAll()) {
    showBanner(statusBanner, 'error', 'Revise los campos marcados en rojo.');
    return;
  }

  saveBtn.disabled = true;

  try {
    const data = readFormData();
    let message;

    if (petId) {
      await updatePet(petId, data);
      message = `Mascota "${data.name.trim()}" actualizada correctamente.`;
    } else {
      await createPet(data);
      message = `Mascota "${data.name.trim()}" registrada correctamente.`;
    }

    showBanner(statusBanner, 'success', `${message} Volviendo al listado...`);
    toast('success', 'Guardado', message);
    // El listado vuelve a mostrar el mensaje al cargar
    sessionStorage.setItem('vetcare-flash', message);

    setTimeout(() => {
      window.location.href = '../index.html';
    }, 1200);
  } catch (error) {
    // El mensaje viene del servidor (400 datos inválidos, 404, 409...)
    showBanner(statusBanner, 'error', error.message);
    toast('error', 'No se pudo guardar', error.message);
    saveBtn.disabled = false;
  }
}

// --- Inicio ----------------------------------------------------------------

async function init() {
  initShell();

  // La fecha de nacimiento no puede ser futura: el máximo es hoy
  birthDateInput.max = todayISO();

  form.addEventListener('submit', handleSubmit);
  form.addEventListener('input', updatePreview);
  form.addEventListener('change', updatePreview);

  // Validar cada campo cuando el usuario sale de él (y corregir en vivo si ya tenía error)
  for (const name of Object.keys(VALIDATORS)) {
    const el = fieldElement(name);
    el.addEventListener('focusout', (e) => {
      // Si el usuario va directo a "Guardar", no validamos aquí: el mensaje
      // movería el botón antes del clic. Guardar valida todo de una vez.
      if (e.relatedTarget === saveBtn) return;
      validateField(name);
    });
    el.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true') validateField(name);
    });
    el.addEventListener('change', () => {
      if (el.getAttribute('aria-invalid') === 'true') validateField(name);
    });
  }

  try {
    // Primero las listas, para poder seleccionar el dueño y la raza al editar
    await loadCatalogs();

    if (petId) {
      formTitle.textContent = 'Editar mascota';
      document.title = 'VetCare — Editar mascota';
      fillForm(await getPet(petId));
    }
    updatePreview();
  } catch (error) {
    showBanner(statusBanner, 'error', `No se pudo cargar el formulario: ${error.message}`);
    saveBtn.disabled = true;
  }
}

init();

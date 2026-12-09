import { getPets, deletePet } from '../api/pets.api.js';

const tbody = document.getElementById('pets-tbody');
const searchInput = document.getElementById('search-input');
const reloadBtn = document.getElementById('reload-btn');
const statusBanner = document.getElementById('status-banner');

// Número de columnas de la tabla (ID, Mascota, Dueño, Raza, Especie, Acciones)
const COLUMNS = 6;

// Para la búsqueda: espera a que el usuario deje de escribir (ver más abajo)
let searchTimer = null;
// Número de la última búsqueda enviada: si llega una respuesta vieja, se ignora
let lastRequest = 0;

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

// --- Pintar la tabla ------------------------------------------------------

function createCell(text) {
  const td = document.createElement('td');
  // textContent (y no innerHTML) para que un nombre con "<script>" se vea como texto
  td.textContent = text;
  return td;
}

function createActionsCell(pet) {
  const td = document.createElement('td');
  const wrapper = document.createElement('div');
  wrapper.className = 'actions';

  // Editar: lleva al formulario con el id en la URL (form.html?id=5)
  const editLink = document.createElement('a');
  editLink.href = `./pages/form.html?id=${encodeURIComponent(pet.id)}`;
  editLink.className = 'btn btn--small';
  editLink.textContent = 'Editar';

  // Eliminar: guardamos el id y el nombre en data-* para leerlos al hacer clic
  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn btn--small btn--danger';
  deleteBtn.textContent = 'Eliminar';
  deleteBtn.dataset.id = pet.id;
  deleteBtn.dataset.name = pet.mascota;

  wrapper.append(editLink, deleteBtn);
  td.appendChild(wrapper);
  return td;
}

function renderMessageRow(text) {
  tbody.innerHTML = '';
  const row = document.createElement('tr');
  const cell = document.createElement('td');
  cell.colSpan = COLUMNS;
  cell.className = 'table__empty';
  cell.textContent = text;
  row.appendChild(cell);
  tbody.appendChild(row);
}

function renderPets(pets) {
  if (!pets.length) {
    renderMessageRow('No se encontraron mascotas.');
    return;
  }

  tbody.innerHTML = '';
  for (const pet of pets) {
    const row = document.createElement('tr');
    row.appendChild(createCell(String(pet.id)));
    row.appendChild(createCell(pet.mascota));
    row.appendChild(createCell(pet.dueno));
    row.appendChild(createCell(pet.raza));
    row.appendChild(createCell(pet.especie));
    row.appendChild(createActionsCell(pet));
    tbody.appendChild(row);
  }
}

// --- Cargar desde la API (con o sin búsqueda) -----------------------------
// La búsqueda la hace la base de datos: GET /api/pets?q=texto ejecuta
// WHERE ... ILIKE $1 en el servidor (ver pets.controller.js).

async function loadPets() {
  const requestId = ++lastRequest;
  const term = searchInput.value;
  renderMessageRow('Cargando mascotas...');

  try {
    const pets = await getPets(term);
    // Si mientras tanto se envió otra búsqueda, esta respuesta ya no sirve
    if (requestId !== lastRequest) return;

    if (!pets.length && term.trim()) {
      renderMessageRow(`No se encontraron mascotas para "${term.trim()}".`);
      return;
    }
    renderPets(pets);
  } catch (error) {
    if (requestId !== lastRequest) return;
    renderPets([]);
    showError(`No se pudo cargar el listado: ${error.message}`);
  }
}

// Espera 300 ms después de la última tecla antes de consultar:
// así no se manda una petición a la base por cada letra.
function onSearchInput() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    clearStatus();
    loadPets();
  }, 300);
}

// --- Eliminar -------------------------------------------------------------

async function handleDelete(button) {
  const { id, name } = button.dataset;

  // 1. Confirmación antes de eliminar (requisito del docente)
  const ok = window.confirm(
    `¿Seguro que quieres eliminar a "${name}"? Esta acción no se puede deshacer.`
  );
  if (!ok) return;

  // 2. Desactivamos el botón para evitar doble clic mientras responde el servidor
  button.disabled = true;
  clearStatus();

  try {
    await deletePet(id);
    showSuccess(`La mascota "${name}" se eliminó correctamente.`);
    await loadPets();
    // loadPets no borra el mensaje de éxito, así el usuario lo alcanza a ver
  } catch (error) {
    // 3. Si el servidor responde 409 (tiene citas o vacunas), 404 o 500,
    //    mostramos el mensaje que mandó el servidor en { "error": "..." }
    showError(error.message);
    button.disabled = false;
  }
}

// Un solo "escuchador" en el <tbody> atiende todos los botones Eliminar
// (delegación de eventos): funciona aunque la tabla se vuelva a pintar.
tbody.addEventListener('click', (event) => {
  const button = event.target.closest('button.btn--danger');
  if (button) handleDelete(button);
});

searchInput.addEventListener('input', onSearchInput);
reloadBtn.addEventListener('click', () => {
  clearStatus();
  loadPets();
});

loadPets();

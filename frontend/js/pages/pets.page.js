import { getPets } from '../api/pets.api.js';

const tbody = document.getElementById('pets-tbody');
const searchInput = document.getElementById('search-input');
const reloadBtn = document.getElementById('reload-btn');
const statusBanner = document.getElementById('status-banner');

let allPets = [];

function showError(message) {
  statusBanner.textContent = message;
  statusBanner.className = 'status status--error';
  statusBanner.hidden = false;
}

function clearStatus() {
  statusBanner.hidden = true;
  statusBanner.textContent = '';
}

function createCell(text) {
  const td = document.createElement('td');
  td.textContent = text;
  return td;
}

function renderPets(pets) {
  tbody.innerHTML = '';

  if (!pets.length) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.className = 'table__empty';
    cell.textContent = 'No se encontraron mascotas.';
    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }

  for (const pet of pets) {
    const row = document.createElement('tr');
    row.appendChild(createCell(String(pet.id)));
    row.appendChild(createCell(pet.mascota));
    row.appendChild(createCell(pet.dueno));
    row.appendChild(createCell(pet.raza));
    row.appendChild(createCell(pet.especie));
    tbody.appendChild(row);
  }
}

function filterPets() {
  const term = searchInput.value.trim().toLowerCase();
  if (!term) {
    renderPets(allPets);
    return;
  }

  const filtered = allPets.filter((pet) =>
    [pet.mascota, pet.dueno, pet.raza, pet.especie].some((value) =>
      String(value).toLowerCase().includes(term)
    )
  );
  renderPets(filtered);
}

async function loadPets() {
  clearStatus();
  tbody.innerHTML =
    '<tr><td colspan="5" class="table__empty">Cargando mascotas...</td></tr>';

  try {
    allPets = await getPets();
    filterPets();
  } catch (error) {
    allPets = [];
    renderPets([]);
    showError(`No se pudo cargar el listado: ${error.message}`);
  }
}

searchInput.addEventListener('input', filterPets);
reloadBtn.addEventListener('click', loadPets);

loadPets();

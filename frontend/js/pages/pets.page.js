import { getPetsPage, deletePet } from '../api/pets.api.js';
import { icon, initTheme, toast, showBanner, hideBanner, speciesEmoji } from '../ui/ui.js';

const tbody = document.getElementById('pets-tbody');
const searchInput = document.getElementById('search-input');
const pageSizeSelect = document.getElementById('page-size');
const reloadBtn = document.getElementById('reload-btn');
const statusBanner = document.getElementById('status-banner');
const pagerInfo = document.getElementById('pager-info');
const pagerPages = document.getElementById('pager-pages');
const confirmDialog = document.getElementById('confirm-dialog');
const confirmText = document.getElementById('confirm-text');

// Títulos de las columnas: en celular cada celda los muestra (atributo data-label)
const LABELS = ['Mascota', 'Dueño', 'Raza', 'Especie', 'Sexo', 'Estado', ''];
const COLUMNS = LABELS.length;

// Estado del listado. Se copia en la URL (?q=luna&page=2) para que
// al recargar o al volver del formulario se quede en la misma página.
const params = new URLSearchParams(window.location.search);
const state = {
  q: params.get('q') || '',
  page: Number(params.get('page')) || 1,
  limit: Number(params.get('limit')) || 10,
};

// Para la búsqueda: espera a que el usuario deje de escribir (ver más abajo)
let searchTimer = null;
// Número de la última petición enviada: si llega una respuesta vieja, se ignora
let lastRequest = 0;

// --- Pintar la tabla ------------------------------------------------------

function createCell(label, content) {
  const td = document.createElement('td');
  td.dataset.label = label;
  if (content instanceof Node) {
    td.appendChild(content);
  } else {
    // textContent (y no innerHTML) para que un nombre con "<script>" se vea como texto
    td.textContent = content ?? '';
  }
  return td;
}

function createBadge(text, variant) {
  const span = document.createElement('span');
  span.className = `badge ${variant}`;
  const dot = document.createElement('span');
  dot.className = 'dot';
  span.append(dot, document.createTextNode(text));
  return span;
}

function createPetCell(pet) {
  const wrap = document.createElement('div');
  wrap.className = 'pet-cell';

  const avatar = document.createElement('span');
  avatar.className = `avatar avatar--${pet.especie}`;
  avatar.setAttribute('aria-hidden', 'true');
  avatar.textContent = speciesEmoji(pet.especie);

  const text = document.createElement('div');
  const name = document.createElement('span');
  name.className = 'pet-cell__name';
  name.textContent = pet.mascota;
  const id = document.createElement('span');
  id.className = 'pet-cell__id';
  id.textContent = `ID ${pet.id}`;
  text.append(name, id);

  wrap.append(avatar, text);
  return wrap;
}

function createActions(pet) {
  const wrapper = document.createElement('div');
  wrapper.className = 'actions';

  // Editar: lleva al formulario con el id en la URL (form.html?id=5)
  const editLink = document.createElement('a');
  editLink.href = `./pages/form.html?id=${encodeURIComponent(pet.id)}`;
  editLink.className = 'icon-btn';
  editLink.title = 'Editar';
  editLink.setAttribute('aria-label', `Editar a ${pet.mascota}`);
  editLink.appendChild(icon('edit'));

  // Eliminar: guardamos el id y el nombre en data-* para leerlos al hacer clic
  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'icon-btn icon-btn--danger js-delete';
  deleteBtn.title = 'Eliminar';
  deleteBtn.setAttribute('aria-label', `Eliminar a ${pet.mascota}`);
  deleteBtn.dataset.id = pet.id;
  deleteBtn.dataset.name = pet.mascota;
  deleteBtn.appendChild(icon('trash'));

  wrapper.append(editLink, deleteBtn);
  return wrapper;
}

function renderMessageRow(text) {
  const row = document.createElement('tr');
  const cell = document.createElement('td');
  cell.colSpan = COLUMNS;
  cell.className = 'table__empty';
  cell.textContent = text;
  row.appendChild(cell);
  tbody.replaceChildren(row);
}

// Filas "fantasma" animadas mientras llega la respuesta del servidor
function renderSkeleton() {
  tbody.replaceChildren();
  for (let i = 0; i < Math.min(state.limit, 6); i++) {
    const row = document.createElement('tr');
    for (const label of LABELS) {
      const td = document.createElement('td');
      td.dataset.label = label;
      const bar = document.createElement('span');
      bar.className = 'skeleton';
      bar.style.width = `${50 + ((i * 7 + label.length * 5) % 40)}%`;
      td.appendChild(bar);
      row.appendChild(td);
    }
    tbody.appendChild(row);
  }
}

function renderPets(pets) {
  tbody.replaceChildren();
  for (const pet of pets) {
    const row = document.createElement('tr');
    row.append(
      createCell(LABELS[0], createPetCell(pet)),
      createCell(LABELS[1], pet.dueno),
      createCell(LABELS[2], pet.raza),
      createCell(LABELS[3], pet.especie),
      createCell(LABELS[4], pet.sexo === 'Hembra' ? '♀ Hembra' : '♂ Macho'),
      createCell(
        LABELS[5],
        pet.activa ? createBadge('Activa', 'badge--ok') : createBadge('Inactiva', 'badge--off')
      ),
      createCell(LABELS[6], createActions(pet))
    );
    tbody.appendChild(row);
  }
}

// --- Paginación -------------------------------------------------------------
// El servidor ya devolvió solo las filas de esta página (LIMIT/OFFSET en SQL)
// y el total. Aquí solo se dibujan los botones.

// Páginas a mostrar: 1 … 4 5 [6] 7 8 … 20
function pageNumbers(current, total) {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const list = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const result = [];
  list.forEach((n, i) => {
    if (i > 0 && n - list[i - 1] > 1) result.push('…');
    result.push(n);
  });
  return result;
}

function pageButton(content, page, { disabled = false, current = false, label } = {}) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = typeof content === 'number' ? 'page-btn page-btn--num' : 'page-btn';
  if (content instanceof Node) btn.appendChild(content);
  else btn.textContent = String(content);
  btn.dataset.page = page;
  btn.disabled = disabled;
  if (label) btn.setAttribute('aria-label', label);
  if (current) btn.setAttribute('aria-current', 'page');
  return btn;
}

function renderPager({ total, page, limit, totalPages }) {
  if (total === 0) {
    pagerInfo.textContent = 'Sin resultados';
  } else {
    const from = (page - 1) * limit + 1;
    const to = Math.min(page * limit, total);
    pagerInfo.replaceChildren(
      document.createTextNode('Mostrando '),
      Object.assign(document.createElement('strong'), { textContent: `${from}–${to}` }),
      document.createTextNode(' de '),
      Object.assign(document.createElement('strong'), { textContent: String(total) }),
      document.createTextNode(total === 1 ? ' mascota' : ' mascotas')
    );
  }

  pagerPages.replaceChildren(
    pageButton(icon('chevron-left'), page - 1, { disabled: page <= 1, label: 'Página anterior' })
  );
  for (const n of pageNumbers(page, totalPages)) {
    if (n === '…') {
      const gap = document.createElement('span');
      gap.className = 'page-gap';
      gap.textContent = '…';
      pagerPages.appendChild(gap);
    } else {
      pagerPages.appendChild(
        pageButton(n, n, { current: n === page, label: `Página ${n}` })
      );
    }
  }
  pagerPages.appendChild(
    pageButton(icon('chevron-right'), page + 1, {
      disabled: page >= totalPages,
      label: 'Página siguiente',
    })
  );
}

// --- Cargar desde la API (con búsqueda y página) -----------------------------
// La búsqueda y la paginación las hace la base de datos:
// GET /api/pets?q=texto&page=2&limit=10 ejecuta WHERE ... ILIKE $1 LIMIT $2 OFFSET $3

function syncUrl() {
  const next = new URLSearchParams();
  if (state.q) next.set('q', state.q);
  if (state.page > 1) next.set('page', String(state.page));
  if (state.limit !== 10) next.set('limit', String(state.limit));
  const query = next.toString();
  history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
}

async function loadPets() {
  const requestId = ++lastRequest;
  syncUrl();
  renderSkeleton();

  try {
    const result = await getPetsPage(state);
    // Si mientras tanto se envió otra búsqueda, esta respuesta ya no sirve
    if (requestId !== lastRequest) return;

    // Si la página pedida ya no existe (ej. se borró la última fila), ir a la última
    if (result.data.length === 0 && result.total > 0 && state.page > result.totalPages) {
      state.page = result.totalPages;
      return loadPets();
    }

    if (!result.data.length) {
      renderMessageRow(
        state.q.trim()
          ? `No se encontraron mascotas para "${state.q.trim()}".`
          : 'No hay mascotas registradas.'
      );
    } else {
      renderPets(result.data);
    }
    renderPager(result);
  } catch (error) {
    if (requestId !== lastRequest) return;
    renderMessageRow('No se pudo cargar el listado.');
    pagerInfo.textContent = '';
    pagerPages.replaceChildren();
    showBanner(statusBanner, 'error', `No se pudo cargar el listado: ${error.message}`);
  }
}

// Espera 300 ms después de la última tecla antes de consultar:
// así no se manda una petición a la base por cada letra.
function onSearchInput() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    hideBanner(statusBanner);
    state.q = searchInput.value;
    state.page = 1; // una búsqueda nueva empieza en la página 1
    loadPets();
  }, 300);
}

// --- Eliminar -------------------------------------------------------------

// Abre la ventana de confirmación y espera la respuesta (true = eliminar)
function askConfirmation(name) {
  confirmText.textContent = `Vas a eliminar a "${name}". Esta acción no se puede deshacer.`;
  confirmDialog.returnValue = '';
  confirmDialog.showModal();
  return new Promise((resolve) => {
    confirmDialog.addEventListener(
      'close',
      () => resolve(confirmDialog.returnValue === 'confirm'),
      { once: true }
    );
  });
}

async function handleDelete(button) {
  const { id, name } = button.dataset;

  // 1. Confirmación antes de eliminar (requisito del docente)
  const ok = await askConfirmation(name);
  if (!ok) return;

  // 2. Desactivamos el botón para evitar doble clic mientras responde el servidor
  button.disabled = true;
  hideBanner(statusBanner);

  try {
    await deletePet(id);
    toast('success', 'Mascota eliminada', `"${name}" se eliminó correctamente.`);
    await loadPets();
  } catch (error) {
    // 3. Si el servidor responde 409 (tiene citas o vacunas), 404 o 500,
    //    mostramos el mensaje que mandó el servidor en { "error": "..." }
    toast('error', 'No se pudo eliminar', error.message);
    showBanner(statusBanner, 'error', error.message);
    button.disabled = false;
  }
}

// --- Eventos ------------------------------------------------------------------

// Un solo "escuchador" en el <tbody> atiende todos los botones Eliminar
// (delegación de eventos): funciona aunque la tabla se vuelva a pintar.
tbody.addEventListener('click', (event) => {
  const button = event.target.closest('button.js-delete');
  if (button) handleDelete(button);
});

pagerPages.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-page]');
  if (!button || button.disabled) return;
  state.page = Number(button.dataset.page);
  loadPets();
  document.getElementById('listado-titulo').closest('.card').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

pageSizeSelect.addEventListener('change', () => {
  state.limit = Number(pageSizeSelect.value);
  state.page = 1;
  loadPets();
});

searchInput.addEventListener('input', onSearchInput);

reloadBtn.addEventListener('click', () => {
  hideBanner(statusBanner);
  loadPets();
});

// --- Inicio ---------------------------------------------------------------------

initTheme();
searchInput.value = state.q;
if (![10, 20, 50].includes(state.limit)) state.limit = 10;
pageSizeSelect.value = String(state.limit);

// Mensaje que deja el formulario al guardar (ver form.page.js)
const flash = sessionStorage.getItem('vetcare-flash');
if (flash) {
  sessionStorage.removeItem('vetcare-flash');
  toast('success', 'Listo', flash);
}

loadPets();

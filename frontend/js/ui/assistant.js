// "Patitas": mascota asistente de VetCare.
// Es un ayudante con botones y palabras clave (sin inteligencia artificial):
// cada respuesta sale de la misma API que usan las pantallas, así que los
// datos vienen de la base (búsqueda con ILIKE en el servidor, reportes, etc.).

import { getPetsPage } from '../api/pets.api.js';
import { getReporteCitasProgramadas, getReporteSinVacunas } from '../api/reports.api.js';
import { speciesEmoji, getUser } from './ui.js';

// Rutas de las pantallas, calculadas desde este archivo (sirve en / y en /pages/)
const page = (path) => new URL(`../../${path}`, import.meta.url).href;

const TIPS = [
  'Los perros adultos necesitan refuerzo de vacunas una vez al año. 🐶',
  'Los gatos duermen entre 12 y 16 horas al día: ¡es normal! 🐱',
  'Desparasitar cada 3 meses ayuda a prevenir muchas enfermedades. 💊',
  'Un conejo necesita heno todos los días para cuidar sus dientes. 🐰',
  'El chocolate es tóxico para perros y gatos. 🍫🚫',
  'Revisar el peso en cada consulta ayuda a detectar problemas a tiempo. ⚖️',
];

const ACTIONS = [
  { id: 'buscar', label: '🔍 Buscar mascota' },
  { id: 'citas', label: '📅 Próximas citas' },
  { id: 'vacunas', label: '💉 Sin vacunas' },
  { id: 'registrar', label: '➕ Registrar' },
  { id: 'eliminar', label: '❓ ¿Por qué no puedo eliminar?' },
  { id: 'consejo', label: '💡 Un consejo' },
];

let panel;
let log;
let input;
let waitingSearch = false;

// --- Construcción de la interfaz ---------------------------------------------

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text; // siempre textContent
  return node;
}

function scrollDown() {
  log.scrollTop = log.scrollHeight;
}

// Mensaje de Patitas. "parts" puede incluir textos y nodos (enlaces, listas)
function say(...parts) {
  const row = el('div', 'bot-msg bot-msg--bot');
  const bubble = el('div', 'bot-msg__bubble');
  for (const part of parts) {
    bubble.append(typeof part === 'string' ? document.createTextNode(part) : part);
  }
  row.append(el('span', 'bot-msg__avatar', '🐶'), bubble);
  log.appendChild(row);
  scrollDown();
  return bubble;
}

function userSays(text) {
  const row = el('div', 'bot-msg bot-msg--user');
  row.appendChild(el('div', 'bot-msg__bubble', text));
  log.appendChild(row);
  scrollDown();
}

// "Escribiendo..." mientras llega la respuesta de la API
function typing() {
  const row = el('div', 'bot-msg bot-msg--bot');
  const bubble = el('div', 'bot-msg__bubble bot-typing');
  bubble.append(el('span'), el('span'), el('span'));
  row.append(el('span', 'bot-msg__avatar', '🐶'), bubble);
  log.appendChild(row);
  scrollDown();
  return () => row.remove();
}

function link(text, href) {
  const a = el('a', 'bot-link', text);
  a.href = href;
  return a;
}

function list(items) {
  const ul = el('ul', 'bot-list');
  for (const item of items) ul.appendChild(item);
  return ul;
}

function chips() {
  const wrap = el('div', 'bot-chips');
  for (const action of ACTIONS) {
    const b = el('button', 'bot-chip', action.label);
    b.type = 'button';
    b.dataset.action = action.id;
    wrap.appendChild(b);
  }
  log.appendChild(wrap);
  scrollDown();
}

// --- Respuestas ----------------------------------------------------------------

async function searchPets(term) {
  const done = typing();
  try {
    // Misma búsqueda del listado: GET /api/pets?q=...&page=1&limit=5 (ILIKE en SQL)
    const result = await getPetsPage({ q: term, page: 1, limit: 5 });
    done();
    if (!result.total) {
      say(`No encontré mascotas para "${term}". 😕 Prueba con otro nombre, dueño, raza o especie.`);
      return;
    }
    const items = result.data.map((pet) => {
      const li = el('li');
      li.append(
        el('span', 'bot-list__emoji', speciesEmoji(pet.especie)),
        link(pet.mascota, page(`pages/form.html?id=${encodeURIComponent(pet.id)}`)),
        el('span', 'bot-list__meta', ` · ${pet.raza} · ${pet.dueno}`)
      );
      return li;
    });
    say(
      `Encontré ${result.total} ${result.total === 1 ? 'mascota' : 'mascotas'} para "${term}":`,
      list(items),
      result.total > 5 ? link(`Ver las ${result.total} en el listado →`, page(`index.html?q=${encodeURIComponent(term)}`)) : ''
    );
  } catch (error) {
    done();
    say(`Uy, no pude buscar: ${error.message}`);
  }
}

async function showAppointments() {
  const done = typing();
  try {
    const citas = await getReporteCitasProgramadas();
    done();
    if (!citas.length) {
      say('No hay citas programadas. 🎉');
      return;
    }
    const now = Date.now();
    const next = citas.filter((c) => new Date(c.fecha_hora).getTime() >= now).slice(0, 3);
    const shown = next.length ? next : citas.slice(0, 3);
    const items = shown.map((c) => {
      const fecha = new Date(c.fecha_hora).toLocaleString('es-CO', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
      const li = el('li');
      li.append(el('strong', '', `${fecha}`), document.createTextNode(` · ${c.mascota} con ${c.veterinario}`));
      return li;
    });
    say(
      `Hay ${citas.length} citas programadas. ${next.length ? 'Las próximas son:' : 'Algunas son:'}`,
      list(items),
      link('Ver el reporte completo →', page('reportes.html#reporte1'))
    );
  } catch (error) {
    done();
    say(`No pude traer las citas: ${error.message}`);
  }
}

async function showWithoutVaccines() {
  const done = typing();
  try {
    const filas = await getReporteSinVacunas();
    done();
    const nombres = filas.slice(0, 5).map((f) => f.mascota).join(', ');
    say(
      `${filas.length} mascotas activas no tienen ninguna vacuna registrada${filas.length ? `, por ejemplo: ${nombres}.` : '.'} 💉`,
      el('br'),
      link('Ver a quién llamar →', page('reportes.html#reporte2'))
    );
  } catch (error) {
    done();
    say(`No pude traer el reporte: ${error.message}`);
  }
}

// echo = true: muestra el botón elegido como mensaje del usuario
function runAction(id, echo = true) {
  const action = ACTIONS.find((a) => a.id === id);
  if (action && echo) userSays(action.label);

  switch (id) {
    case 'buscar':
      waitingSearch = true;
      say('¿A quién buscamos? Escribe el nombre de la mascota, el dueño, la raza o la especie. 🐾');
      input.focus();
      break;
    case 'citas':
      showAppointments();
      break;
    case 'vacunas':
      showWithoutVaccines();
      break;
    case 'registrar':
      say('¡Claro! Te llevo al formulario de registro: ', link('Registrar mascota →', page('pages/form.html')));
      break;
    case 'eliminar':
      say(
        'Una mascota con citas o vacunas registradas no se puede eliminar: la base de datos lo impide ' +
          'con una llave foránea (error 23503) y el servidor responde 409. Si ya no viene a la clínica, ' +
          'edítala y desmarca "Mascota activa". 😉'
      );
      break;
    case 'consejo':
      say(TIPS[Math.floor(Math.random() * TIPS.length)]);
      break;
    default:
      break;
  }
}

// Texto libre: palabras clave sencillas; si no reconoce nada, busca mascotas
function handleText(text) {
  const t = text.toLowerCase();
  userSays(text);

  if (waitingSearch) {
    waitingSearch = false;
    searchPets(text);
    return;
  }
  if (/hola|buenas|hey/.test(t)) return say('¡Hola! 🐶 ¿En qué te ayudo? Usa los botones o escríbeme.');
  if (/gracias/.test(t)) return say('¡Con gusto! Guau. 🐾');
  if (/cita/.test(t)) return showAppointments();
  if (/vacun/.test(t)) return showWithoutVaccines();
  if (/registr|nueva|crear|agregar/.test(t)) return runAction('registrar', false);
  if (/elimin|borrar|409/.test(t)) return runAction('eliminar', false);
  if (/consejo|tip/.test(t)) return runAction('consejo', false);
  if (/ayuda|que puedes|qué puedes/.test(t)) {
    say('Puedo buscar mascotas, mostrarte citas, mascotas sin vacunas y darte consejos:');
    return chips();
  }
  // Cualquier otra cosa: se toma como búsqueda (máximo 60 caracteres, como el nombre)
  searchPets(text.slice(0, 60));
}

// --- Montaje ---------------------------------------------------------------------

function toggle(open) {
  const isOpen = open ?? panel.hidden;
  panel.hidden = !isOpen;
  document.querySelector('.bot-fab').setAttribute('aria-expanded', String(isOpen));
  document.querySelector('.bot-hello')?.remove();
  if (isOpen) {
    if (!log.childElementCount) greet();
    setTimeout(() => input.focus(), 50);
  }
}

function greet() {
  const user = getUser();
  const nombre = user ? user.nombre.split(' ')[0] : '';
  say(`¡Guau! Hola${nombre ? `, ${nombre}` : ''}. Soy Patitas 🐶, el asistente de VetCare. ¿Qué necesitas?`);
  chips();
}

export function mountAssistant() {
  if (document.querySelector('.bot-fab')) return;

  const fab = el('button', 'bot-fab');
  fab.type = 'button';
  fab.setAttribute('aria-label', 'Abrir asistente Patitas');
  fab.setAttribute('aria-expanded', 'false');
  fab.append(el('span', 'bot-fab__face', '🐶'));

  // Globito de saludo (solo la primera vez en la sesión)
  if (!sessionStorage.getItem('vetcare-bot-hello')) {
    sessionStorage.setItem('vetcare-bot-hello', '1');
    const hello = el('div', 'bot-hello', '¡Hola! Soy Patitas. ¿Te ayudo? 🐾');
    document.body.appendChild(hello);
    setTimeout(() => hello.remove(), 6000);
  }

  panel = el('section', 'bot-panel');
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Asistente Patitas');

  const header = el('header', 'bot-panel__header');
  const title = el('div', 'bot-panel__title');
  title.append(el('span', 'bot-panel__face', '🐶'));
  const titleText = el('div');
  titleText.append(el('strong', '', 'Patitas'), el('span', '', 'Asistente de VetCare · en línea'));
  title.appendChild(titleText);
  // Botón para volver a ver las opciones en cualquier momento
  const menu = el('button', 'bot-panel__menu', 'Opciones');
  menu.type = 'button';
  menu.addEventListener('click', () => chips());
  const close = el('button', 'bot-panel__close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', 'Cerrar asistente');
  const headerActions = el('div', 'bot-panel__actions');
  headerActions.append(menu, close);
  header.append(title, headerActions);

  log = el('div', 'bot-panel__log');
  log.setAttribute('aria-live', 'polite');

  const form = el('form', 'bot-panel__form');
  input = el('input', 'input');
  input.type = 'text';
  input.maxLength = 60;
  input.placeholder = 'Escribe un nombre o "citas"...';
  input.setAttribute('aria-label', 'Mensaje para Patitas');
  const send = el('button', 'btn btn--small', 'Enviar');
  send.type = 'submit';
  form.append(input, send);

  panel.append(header, log, form);
  document.body.append(panel, fab);

  fab.addEventListener('click', () => toggle());
  close.addEventListener('click', () => toggle(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) toggle(false);
  });
  log.addEventListener('click', (e) => {
    const chip = e.target.closest('.bot-chip');
    if (chip) runAction(chip.dataset.action);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    handleText(text);
  });
}

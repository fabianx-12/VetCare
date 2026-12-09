// Utilidades de interfaz compartidas por todas las pantallas:
// íconos, tema claro/oscuro, notificaciones (toast), tooltip y emojis por especie.
// No hacen llamadas a la API: eso queda en js/api/*.api.js.

// Ruta al archivo de íconos, calculada desde este archivo (sirve en / y en /pages/)
const ICONS_URL = new URL('../../assets/icons.svg', import.meta.url).href;
const SVG_NS = 'http://www.w3.org/2000/svg';

// Crea <svg class="icon"><use href="icons.svg#nombre"></svg>
export function icon(name) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `${ICONS_URL}#${name}`);
  svg.appendChild(use);
  return svg;
}

// --- Tema claro / oscuro ----------------------------------------------------
// El tema se guarda en localStorage para recordarlo entre pantallas.
// (El <head> de cada página ya lo aplica antes de pintar, para evitar parpadeo.)

// Prepara la barra lateral de cada pantalla: tema y usuario conectado
export function initShell() {
  initTheme();
  initUser();
  // Mascota asistente: se carga aparte para no frenar la pantalla
  import('./assistant.js').then((m) => m.mountAssistant());
}

export function initTheme() {
  const button = document.getElementById('theme-toggle');
  if (!button) return;

  const paint = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    button.replaceChildren(icon(dark ? 'sun' : 'moon'));
    const label = document.createElement('span');
    label.className = 'theme-toggle__label';
    label.textContent = dark ? 'Modo claro' : 'Modo oscuro';
    button.appendChild(label);
    button.setAttribute('aria-label', label.textContent);
  };

  button.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('vetcare-theme', next);
    paint();
    document.dispatchEvent(new CustomEvent('themechange'));
  });

  paint();
}

// --- Usuario conectado -------------------------------------------------------
// El veterinario que ingresó se guarda en sessionStorage (ver ingreso.page.js).
// El <head> de cada página ya redirige a ingreso.html si no hay sesión.

export function getUser() {
  try {
    return JSON.parse(sessionStorage.getItem('vetcare-user'));
  } catch {
    return null;
  }
}

function initUser() {
  const footer = document.querySelector('.sidebar__footer');
  const user = getUser();
  if (!footer || !user) return;

  const chip = document.createElement('div');
  chip.className = 'user-chip';
  const initials = document.createElement('span');
  initials.className = 'user-chip__avatar';
  initials.textContent = user.nombre
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('');
  initials.title = user.nombre;
  const text = document.createElement('span');
  text.className = 'user-chip__text';
  const name = document.createElement('strong');
  // Nombre + primer apellido para que quepa; el nombre completo queda en el title
  name.textContent = user.nombre.split(' ').slice(0, 2).join(' ');
  name.title = user.nombre;
  const role = document.createElement('span');
  role.textContent = user.especialidad;
  text.append(name, role);

  const logout = document.createElement('button');
  logout.type = 'button';
  logout.className = 'user-chip__logout';
  logout.title = 'Cerrar sesión';
  logout.setAttribute('aria-label', 'Cerrar sesión');
  logout.appendChild(icon('logout'));
  logout.addEventListener('click', () => {
    sessionStorage.removeItem('vetcare-user');
    window.location.href = new URL('../../ingreso.html', import.meta.url).href;
  });

  chip.append(initials, text, logout);
  footer.prepend(chip);
}

// --- Notificaciones flotantes (toast) ---------------------------------------
// type: 'success' | 'error'. Los errores se quedan más tiempo en pantalla.

export function toast(type, title, message = '') {
  const region = document.getElementById('toasts');
  if (!region) return;

  const item = document.createElement('div');
  item.className = `toast toast--${type}`;
  item.setAttribute('role', type === 'error' ? 'alert' : 'status');

  const iconWrap = document.createElement('span');
  iconWrap.className = 'toast__icon';
  iconWrap.appendChild(icon(type === 'error' ? 'alert' : 'check'));

  const body = document.createElement('div');
  body.className = 'toast__body';
  const strong = document.createElement('strong');
  strong.className = 'toast__title';
  strong.textContent = title;
  body.appendChild(strong);
  if (message) {
    const text = document.createElement('span');
    text.textContent = message; // textContent: el mensaje del servidor se muestra como texto
    body.appendChild(text);
  }

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'toast__close';
  close.setAttribute('aria-label', 'Cerrar notificación');
  close.textContent = '×';

  const remove = () => {
    item.classList.add('is-leaving');
    setTimeout(() => item.remove(), 250);
  };
  close.addEventListener('click', remove);
  setTimeout(remove, type === 'error' ? 8000 : 4000);

  item.append(iconWrap, body, close);
  region.appendChild(item);
}

// --- Banner de mensaje dentro de la página ----------------------------------

export function showBanner(banner, type, message) {
  banner.textContent = message;
  banner.className = `status status--${type}`;
  banner.hidden = false;
}

export function hideBanner(banner) {
  banner.hidden = true;
  banner.textContent = '';
}

// --- Emoji por especie (para los avatares) ----------------------------------

const SPECIES_EMOJI = {
  Perro: '🐶',
  Gato: '🐱',
  Ave: '🐦',
  Conejo: '🐰',
  Hámster: '🐹',
};

export function speciesEmoji(especie) {
  return SPECIES_EMOJI[especie] || '🐾';
}

// --- Tooltip para gráficos ----------------------------------------------------
// rows: [['Etiqueta', 'valor'], ...]

let tooltipEl = null;

export function showTooltip(event, title, rows) {
  if (!tooltipEl) {
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'tooltip';
    tooltipEl.setAttribute('role', 'tooltip');
    document.body.appendChild(tooltipEl);
  }
  tooltipEl.replaceChildren();
  const strong = document.createElement('strong');
  strong.textContent = title;
  tooltipEl.appendChild(strong);
  for (const [label, value] of rows) {
    const row = document.createElement('div');
    row.className = 'tooltip__row';
    const l = document.createElement('span');
    l.textContent = label;
    const v = document.createElement('b');
    v.textContent = value;
    row.append(l, v);
    tooltipEl.appendChild(row);
  }
  tooltipEl.hidden = false;

  // Posición: junto al cursor (o junto a la barra si se llegó con el teclado)
  const rect = event.currentTarget.getBoundingClientRect();
  const x = event.clientX || rect.left + rect.width / 2;
  const y = event.clientY || rect.top;
  const box = tooltipEl.getBoundingClientRect();
  const left = Math.min(x + 14, window.innerWidth - box.width - 8);
  const top = y - box.height - 12 < 8 ? y + 16 : y - box.height - 12;
  tooltipEl.style.left = `${Math.max(8, left)}px`;
  tooltipEl.style.top = `${top}px`;
}

export function hideTooltip() {
  if (tooltipEl) tooltipEl.hidden = true;
}

// --- Gráfico de barras horizontales (HTML + CSS, sin librerías) -----------------
// items: [{ label, value, tooltip: [['Etiqueta', 'valor'], ...] }]
// Una sola serie => un solo color, sin leyenda; el valor va escrito al lado de la barra.

export function renderBarChart(list, items, formatValue = (v) => String(v)) {
  list.replaceChildren();
  const max = Math.max(...items.map((i) => i.value), 0) || 1;

  items.forEach((item, index) => {
    const li = document.createElement('li');
    li.className = 'bar-row';
    li.tabIndex = 0;

    const label = document.createElement('span');
    label.className = 'bar-row__label';
    label.textContent = item.label;
    label.title = item.label;

    const track = document.createElement('span');
    track.className = 'bar-row__track';
    const bar = document.createElement('span');
    bar.className = 'bar-row__bar';
    bar.style.width = `${Math.max(2, (item.value / max) * 85)}%`;
    bar.style.animationDelay = `${index * 60}ms`;
    const value = document.createElement('span');
    value.className = 'bar-row__value';
    value.textContent = formatValue(item.value);
    track.append(bar, value);

    li.append(label, track);
    li.setAttribute('aria-label', `${item.label}: ${formatValue(item.value)}`);

    if (item.tooltip) {
      const show = (e) => showTooltip(e, item.label, item.tooltip);
      li.addEventListener('mousemove', show);
      li.addEventListener('focus', show);
      li.addEventListener('click', show); // en celular no hay cursor: se muestra al tocar
      li.addEventListener('mouseleave', hideTooltip);
      li.addEventListener('blur', hideTooltip);
    }
    list.appendChild(li);
  });
}

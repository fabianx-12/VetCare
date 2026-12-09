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

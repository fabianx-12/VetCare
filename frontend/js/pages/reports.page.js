import {
  getReporteCitasProgramadas,
  getReporteSinVacunas,
  getReporteEspecies,
  getReporteRazasFrecuentes,
} from '../api/reports.api.js';
import { initShell, renderBarChart } from '../ui/ui.js';

// Convierte la fecha que manda la API (ej. "2026-12-15T14:30:00.000Z")
// a un texto legible en español: "15/12/2026, 09:30 a. m."
function formatFechaHora(valor) {
  return new Date(valor).toLocaleString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Configuración de los 4 reportes: de dónde sale cada uno (función de la API),
// en qué tabla se pinta (prefijo de los id del HTML) y qué columnas muestra.
// Cada "campo" es un alias AS de la consulta SQL.
// "grafico" (reportes 3 y 4) dibuja además barras con el total de mascotas.
const REPORTES = [
  {
    prefijo: 'reporte1',
    tab: 'tab1-count',
    unidad: ['cita', 'citas'],
    cargar: getReporteCitasProgramadas,
    columnas: [
      { campo: 'cita', titulo: 'Cita' },
      { campo: 'fecha_hora', titulo: 'Fecha y hora', formato: formatFechaHora, clase: 'nowrap' },
      { campo: 'mascota', titulo: 'Mascota' },
      { campo: 'dueno', titulo: 'Dueño' },
      { campo: 'telefono_dueno', titulo: 'Teléfono dueño' },
      { campo: 'veterinario', titulo: 'Veterinario' },
      { campo: 'motivo', titulo: 'Motivo' },
    ],
  },
  {
    prefijo: 'reporte2',
    tab: 'tab2-count',
    unidad: ['mascota', 'mascotas'],
    cargar: getReporteSinVacunas,
    columnas: [
      { campo: 'id_mascota', titulo: 'ID' },
      { campo: 'mascota', titulo: 'Mascota' },
      { campo: 'dueno', titulo: 'Dueño' },
      { campo: 'telefono_dueno', titulo: 'Teléfono dueño' },
    ],
  },
  {
    prefijo: 'reporte3',
    tab: 'tab3-count',
    unidad: ['especie', 'especies'],
    cargar: getReporteEspecies,
    columnas: [
      { campo: 'especie', titulo: 'Especie' },
      { campo: 'total_mascotas', titulo: 'Total mascotas', num: true },
      { campo: 'peso_promedio_kg', titulo: 'Peso promedio (kg)', num: true },
      { campo: 'peso_minimo_kg', titulo: 'Peso mínimo (kg)', num: true },
      { campo: 'peso_maximo_kg', titulo: 'Peso máximo (kg)', num: true },
    ],
    grafico: (fila) => ({
      label: fila.especie,
      value: Number(fila.total_mascotas),
      tooltip: [
        ['Mascotas activas', fila.total_mascotas],
        ['Peso promedio', `${fila.peso_promedio_kg} kg`],
        ['Peso mínimo', `${fila.peso_minimo_kg} kg`],
        ['Peso máximo', `${fila.peso_maximo_kg} kg`],
      ],
    }),
  },
  {
    prefijo: 'reporte4',
    tab: 'tab4-count',
    unidad: ['raza', 'razas'],
    cargar: getReporteRazasFrecuentes,
    columnas: [
      { campo: 'raza', titulo: 'Raza' },
      { campo: 'especie', titulo: 'Especie' },
      { campo: 'total_mascotas', titulo: 'Total mascotas', num: true },
      { campo: 'peso_promedio_kg', titulo: 'Peso promedio (kg)', num: true },
    ],
    grafico: (fila) => ({
      label: fila.raza,
      value: Number(fila.total_mascotas),
      tooltip: [
        ['Especie', fila.especie],
        ['Mascotas activas', fila.total_mascotas],
        ['Peso promedio', `${fila.peso_promedio_kg} kg`],
      ],
    }),
  },
];

// Crea una celda <td> con texto (textContent, nunca innerHTML)
function createCell(text, columna) {
  const td = document.createElement('td');
  td.textContent = text ?? '';
  if (columna) {
    td.dataset.label = columna.titulo; // título que se ve en celular
    if (columna.num) td.className = 'num';
    if (columna.clase) td.className = columna.clase;
  }
  return td;
}

// Fila única con un mensaje (cargando, sin resultados...)
function renderMessageRow(tbody, colspan, texto) {
  const tr = document.createElement('tr');
  const td = createCell(texto);
  td.colSpan = colspan;
  td.className = 'table__empty';
  tr.appendChild(td);
  tbody.replaceChildren(tr);
}

function setCount(reporte, total) {
  const [uno, varios] = reporte.unidad;
  document.getElementById(`${reporte.prefijo}-count`).textContent =
    `${total} ${total === 1 ? uno : varios}`;
  document.getElementById(reporte.tab).textContent = String(total);
}

// Carga UN reporte: pide los datos a la API y pinta su tabla (y su gráfico).
// Si falla, muestra el error solo en la tarjeta de ese reporte
// (los otros reportes siguen funcionando).
async function cargarReporte(reporte) {
  const tbody = document.getElementById(`${reporte.prefijo}-tbody`);
  const status = document.getElementById(`${reporte.prefijo}-status`);
  const chart = document.getElementById(`${reporte.prefijo}-chart`);
  const total = reporte.columnas.length;

  renderMessageRow(tbody, total, 'Cargando reporte...');

  try {
    const filas = await reporte.cargar();
    setCount(reporte, filas.length);

    if (!filas.length) {
      renderMessageRow(tbody, total, 'El reporte no tiene resultados.');
      return;
    }

    tbody.replaceChildren();
    for (const fila of filas) {
      const tr = document.createElement('tr');
      for (const columna of reporte.columnas) {
        const valor = fila[columna.campo];
        const texto = columna.formato ? columna.formato(valor) : valor;
        tr.appendChild(createCell(texto, columna));
      }
      tbody.appendChild(tr);
    }

    if (chart && reporte.grafico) {
      renderBarChart(chart, filas.map(reporte.grafico));
    }
  } catch (error) {
    renderMessageRow(tbody, total, 'Sin datos.');
    if (chart) chart.replaceChildren();
    document.getElementById(`${reporte.prefijo}-count`).textContent = 'Error';
    document.getElementById(reporte.tab).textContent = '!';
    status.textContent = `No se pudo cargar el reporte: ${error.message}`;
    status.className = 'status status--error';
    status.hidden = false;
  }
}

// --- Interruptor Gráfico / Tabla (reportes 3 y 4) ------------------------------

document.addEventListener('click', (event) => {
  const button = event.target.closest('.segmented button[data-view]');
  if (!button) return;
  const { report, view } = button.dataset;
  document.getElementById(`${report}-chart`).hidden = view !== 'chart';
  document.getElementById(`${report}-table`).hidden = view !== 'table';
  for (const b of button.parentElement.querySelectorAll('button')) {
    b.setAttribute('aria-pressed', String(b === button));
  }
});

// --- Pestañas: marcar la del reporte que se está viendo ---------------------------

const tabs = [...document.querySelectorAll('.report-tabs a')];
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const tab of tabs) {
        tab.classList.toggle('is-active', tab.getAttribute('href') === `#${entry.target.id}`);
      }
    }
  },
  { rootMargin: '-30% 0px -60% 0px' }
);
document.querySelectorAll('.report').forEach((section) => observer.observe(section));

initShell();

// Se cargan los 4 al mismo tiempo (cada uno es una petición independiente)
for (const reporte of REPORTES) {
  cargarReporte(reporte);
}

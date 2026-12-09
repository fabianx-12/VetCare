import {
  getReporteCitasProgramadas,
  getReporteSinVacunas,
  getReporteEspecies,
  getReporteRazasFrecuentes,
} from '../api/reports.api.js';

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
const REPORTES = [
  {
    prefijo: 'reporte1',
    cargar: getReporteCitasProgramadas,
    columnas: [
      { campo: 'cita' },
      { campo: 'fecha_hora', formato: formatFechaHora },
      { campo: 'mascota' },
      { campo: 'dueno' },
      { campo: 'telefono_dueno' },
      { campo: 'veterinario' },
      { campo: 'motivo' },
    ],
  },
  {
    prefijo: 'reporte2',
    cargar: getReporteSinVacunas,
    columnas: [
      { campo: 'id_mascota' },
      { campo: 'mascota' },
      { campo: 'dueno' },
      { campo: 'telefono_dueno' },
    ],
  },
  {
    prefijo: 'reporte3',
    cargar: getReporteEspecies,
    columnas: [
      { campo: 'especie' },
      { campo: 'total_mascotas' },
      { campo: 'peso_promedio_kg' },
      { campo: 'peso_minimo_kg' },
      { campo: 'peso_maximo_kg' },
    ],
  },
  {
    prefijo: 'reporte4',
    cargar: getReporteRazasFrecuentes,
    columnas: [
      { campo: 'raza' },
      { campo: 'especie' },
      { campo: 'total_mascotas' },
      { campo: 'peso_promedio_kg' },
    ],
  },
];

// Crea una celda <td> con texto (textContent, nunca innerHTML)
function createCell(text) {
  const td = document.createElement('td');
  td.textContent = text ?? '';
  return td;
}

// Fila única con un mensaje (cargando, sin resultados...)
function renderMessageRow(tbody, colspan, texto) {
  tbody.innerHTML = '';
  const tr = document.createElement('tr');
  const td = createCell(texto);
  td.colSpan = colspan;
  td.className = 'table__empty';
  tr.appendChild(td);
  tbody.appendChild(tr);
}

// Carga UN reporte: pide los datos a la API y pinta su tabla.
// Si falla, muestra el error solo en la tarjeta de ese reporte
// (los otros reportes siguen funcionando).
async function cargarReporte(reporte) {
  const tbody = document.getElementById(`${reporte.prefijo}-tbody`);
  const status = document.getElementById(`${reporte.prefijo}-status`);
  const total = reporte.columnas.length;

  renderMessageRow(tbody, total, 'Cargando reporte...');

  try {
    const filas = await reporte.cargar();

    if (!filas.length) {
      renderMessageRow(tbody, total, 'El reporte no tiene resultados.');
      return;
    }

    tbody.innerHTML = '';
    for (const fila of filas) {
      const tr = document.createElement('tr');
      for (const columna of reporte.columnas) {
        const valor = fila[columna.campo];
        const texto = columna.formato ? columna.formato(valor) : valor;
        tr.appendChild(createCell(texto));
      }
      tbody.appendChild(tr);
    }
  } catch (error) {
    renderMessageRow(tbody, total, 'Sin datos.');
    status.textContent = `No se pudo cargar el reporte: ${error.message}`;
    status.className = 'status status--error';
    status.hidden = false;
  }
}

// Se cargan los 4 al mismo tiempo (cada uno es una petición independiente)
for (const reporte of REPORTES) {
  cargarReporte(reporte);
}

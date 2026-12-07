import { getReporteEspecies } from '../api/reports.api.js';

// Crea una celda <td> con texto (textContent, nunca innerHTML)
function createCell(text) {
  const td = document.createElement('td');
  td.textContent = text;
  return td;
}

// --- Reporte 3: mascotas activas por especie ---------------------------
async function loadReporte3() {
  const tbody = document.getElementById('reporte3-tbody');
  const status = document.getElementById('reporte3-status');

  try {
    const filas = await getReporteEspecies();
    tbody.innerHTML = '';

    for (const fila of filas) {
      const tr = document.createElement('tr');
      tr.appendChild(createCell(fila.especie));
      tr.appendChild(createCell(fila.total_mascotas));
      tr.appendChild(createCell(fila.peso_promedio_kg));
      tr.appendChild(createCell(fila.peso_minimo_kg));
      tr.appendChild(createCell(fila.peso_maximo_kg));
      tbody.appendChild(tr);
    }
  } catch (error) {
    tbody.innerHTML = '';
    status.textContent = `No se pudo cargar el reporte: ${error.message}`;
    status.className = 'status status--error';
    status.hidden = false;
  }
}

loadReporte3();
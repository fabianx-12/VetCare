import { getPetsPage } from '../api/pets.api.js';
import { getClients } from '../api/clients.api.js';
import {
  getReporteCitasProgramadas,
  getReporteSinVacunas,
  getReporteEspecies,
} from '../api/reports.api.js';
import { initShell, renderBarChart, speciesEmoji } from '../ui/ui.js';

// Pantalla de inicio: no tiene SQL propio. Reutiliza endpoints que ya existen
// y muestra un resumen (indicadores) y el reporte 3 como gráfico.

// Animación del número: cuenta desde 0 hasta el valor final
function animateNumber(el, value) {
  const duration = 700;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = String(Math.round(value * eased));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Cada indicador se carga por separado: si uno falla, los demás siguen
async function loadKpi(id, loader) {
  const el = document.getElementById(id);
  try {
    animateNumber(el, await loader());
  } catch {
    el.textContent = '—';
    el.title = 'No se pudo cargar este dato';
  }
}

async function loadSpeciesChart() {
  const list = document.getElementById('especies-chart');
  const status = document.getElementById('inicio-status');
  try {
    const filas = await getReporteEspecies();
    renderBarChart(
      list,
      filas.map((f) => ({
        label: `${speciesEmoji(f.especie)} ${f.especie}`,
        value: Number(f.total_mascotas),
        tooltip: [
          ['Mascotas activas', f.total_mascotas],
          ['Peso promedio', `${f.peso_promedio_kg} kg`],
        ],
      }))
    );
  } catch (error) {
    status.textContent = `No se pudo cargar el gráfico: ${error.message}`;
    status.hidden = false;
  }
}

initShell();

// limit=1: solo interesa el total que devuelve la paginación
loadKpi('kpi-mascotas', async () => (await getPetsPage({ page: 1, limit: 1 })).total);
loadKpi('kpi-duenos', async () => (await getClients()).length);
loadKpi('kpi-citas', async () => (await getReporteCitasProgramadas()).length);
loadKpi('kpi-sin-vacunas', async () => (await getReporteSinVacunas()).length);
loadSpeciesChart();

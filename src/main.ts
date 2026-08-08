import './styles/global.css';
import { ShipmentService } from './services/shipment.service';
import { ShipmentBoardView } from './views/shipmentBoard.view';
import { createElement } from './utils/dom.utils';

/**
 * Inicializa y orquesta el sistema de logística Hermesafe utilizando Top-Level Await y async/await.
 */
async function bootstrap(): Promise<void> {
  const view = new ShipmentBoardView();

  // Configurar botón toggle para mostrar/ocultar el formulario de nuevo envío
  const toggleBtn = document.getElementById('btn-toggle-form');
  const formSection = document.getElementById('seccion-formulario');

  if (toggleBtn !== null && formSection !== null) {
    toggleBtn.addEventListener('click', () => {
      formSection.classList.toggle('hidden');
      const isHidden = formSection.classList.contains('hidden');
      toggleBtn.replaceChildren(
        createElement('span', {
          textContent: isHidden ? '+ Nuevo Envío' : '✕ Cerrar Formulario',
        }),
      );
    });
  }

  try {
    // 1. Mostrar estado de carga (skeleton loaders) en el DOM
    view.showLoading();

    // 2. Obtener datos de envíos de la fuente remota (JSON/API) mediante async/await
    const shipments = await ShipmentService.getAllShipments();

    // 3. Inicializar vista y controladores
    view.init(shipments);
  } catch (error) {
    console.error('[Hermesafe] Error crítico durante la carga asíncrona:', error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : 'No fue posible conectarse al servidor de logística Hermesafe.';

    // 4. Mostrar feedback de error continuo en el DOM con botón de reintento
    view.showError(errorMessage, () => bootstrap());
  }
}

// Inicializar la aplicación utilizando Top-Level Await
await bootstrap();


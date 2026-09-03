import {
  type Shipment,
  type ShipmentFilterOptions,
  ShipmentStatus,
  ShippingPriority,
} from '../models';
import { ShipmentService } from '../services/shipment.service';
import { createMetricsElement } from '../components/Metrics/Metrics';
import { createShipmentCardElement } from '../components/ShipmentCard/ShipmentCard';
import { createFeaturedBannerElement } from '../components/FeaturedBanner/FeaturedBanner';
import {
  createBannerSkeletonElement,
  createGridSkeletonElement,
} from '../components/LoadingSkeleton/LoadingSkeleton';
import {
  createErrorStateElement,
  createEmptyStateElement,
} from '../components/StateViews/StateViews';
import { setupShipmentForm } from '../components/ShipmentForm/ShipmentForm';
import { createElement } from '../utils/dom.utils';

export class ShipmentBoardView {
  private metricsContainer: HTMLElement | null;
  private bannerContainer: HTMLElement | null;
  private enviosContainer: HTMLElement | null;
  private contadorEnviosContainer: HTMLElement | null;

  // Filtros del sistema
  private currentFilters: ShipmentFilterOptions = {
    searchTerm: '',
    statusFilter: 'ALL',
    priorityFilter: 'ALL',
  };

  // Envíos en memoria
  private shipmentsState: Shipment[] = [];

  constructor() {
    this.metricsContainer = document.getElementById('contenedor-metricas');
    this.bannerContainer = document.getElementById('contenedor-banner');
    this.enviosContainer = document.getElementById('contenedor-envios');
    this.contadorEnviosContainer = document.getElementById('contador-envios');

    this.setupFilterListeners();
  }

  /**
   * Muestra esqueletos visuales de carga en los contenedores del DOM.
   */
  showLoading(): void {
    if (this.contadorEnviosContainer) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'animate-spin h-3.5 w-3.5 text-indigo-500');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('viewBox', '0 0 24 24');

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('class', 'opacity-25');
      circle.setAttribute('cx', '12');
      circle.setAttribute('cy', '12');
      circle.setAttribute('r', '10');
      circle.setAttribute('stroke', 'currentColor');
      circle.setAttribute('stroke-width', '4');

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('class', 'opacity-75');
      path.setAttribute('fill', 'currentColor');
      path.setAttribute(
        'd',
        'M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z',
      );

      svg.appendChild(circle);
      svg.appendChild(path);

      const span = createElement('span', { textContent: 'Cargando envíos...' });

      this.contadorEnviosContainer.replaceChildren(svg, span);
    }

    if (this.bannerContainer) {
      this.bannerContainer.replaceChildren(createBannerSkeletonElement());
    }

    if (this.enviosContainer) {
      this.enviosContainer.replaceChildren(createGridSkeletonElement(3));
    }
  }

  /**
   * Inicializa el estado local de envíos y configura el formulario interactivo.
   */
  init(shipments: Shipment[]): void {
    this.shipmentsState = shipments;

    setupShipmentForm({
      onShipmentCreated: (newShipment) => {
        this.shipmentsState.unshift(newShipment);
        this.renderAll();
      },
    });

    this.renderAll();
  }

  /**
   * Re-renderiza de forma coordinada las métricas, banner, lista filtrada y contadores.
   */
  private renderAll(): void {
    const filteredShipments = ShipmentService.filterShipments(
      this.shipmentsState,
      this.currentFilters,
    );

    // 1. Renderizar Métricas Globales
    if (this.metricsContainer) {
      this.metricsContainer.replaceChildren(createMetricsElement(this.shipmentsState));
    }

    // 2. Actualizar Contador de Envíos Visibles
    if (this.contadorEnviosContainer) {
      const count = filteredShipments.length;
      const totalCount = this.shipmentsState.length;
      this.contadorEnviosContainer.replaceChildren(
        createElement('span', { textContent: `${count} de ${totalCount} Envíos Visibles` }),
      );
    }

    // 3. Renderizar Banner Prioritario Destacado
    const featuredShipment = ShipmentService.getFeaturedShipment(this.shipmentsState);
    if (this.bannerContainer) {
      if (featuredShipment) {
        this.bannerContainer.replaceChildren(createFeaturedBannerElement(featuredShipment));
      } else {
        this.bannerContainer.replaceChildren();
      }
    }

    // 4. Renderizar Grilla de Envíos o Estado Vacío
    if (!this.enviosContainer) return;

    if (filteredShipments.length === 0) {
      this.enviosContainer.replaceChildren(
        createEmptyStateElement(() => this.resetFilters()),
      );
      return;
    }

    const fragment = document.createDocumentFragment();

    filteredShipments.forEach((shipment) => {
      const card = createShipmentCardElement(shipment, {
        onStatusChange: (id, newStatus) => this.handleStatusChange(id, newStatus),
      });
      fragment.appendChild(card);
    });

    this.enviosContainer.replaceChildren(fragment);
  }

  /**
   * Maneja el cambio interactivo de estado de un envío con sincronización hacia el backend.
   */
  private async handleStatusChange(shipmentId: string, newStatus: ShipmentStatus): Promise<void> {
    const target = this.shipmentsState.find((s) => s.id === shipmentId);
    if (target) {
      target.status = newStatus;
      this.renderAll();

      try {
        await ShipmentService.updateShipmentStatus(shipmentId, newStatus);
      } catch (err) {
        console.warn('[Hermesafe] No se pudo sincronizar el cambio de estado con el backend:', err);
      }
    }
  }

  /**
   * Configura los escuchadores de los controles de filtro y búsqueda del DOM.
   */
  private setupFilterListeners(): void {
    const searchInput = document.getElementById('txt-buscar') as HTMLInputElement | null;
    const statusSelect = document.getElementById('select-filtro-estado') as HTMLSelectElement | null;
    const prioritySelect = document.getElementById('select-filtro-prioridad') as HTMLSelectElement | null;

    if (searchInput !== null) {
      searchInput.addEventListener('input', () => {
        this.currentFilters.searchTerm = searchInput.value;
        this.renderAll();
      });
    }

    if (statusSelect !== null) {
      statusSelect.addEventListener('change', () => {
        const val = statusSelect.value;
        this.currentFilters.statusFilter = val === 'ALL' ? 'ALL' : (val as ShipmentStatus);
        this.renderAll();
      });
    }

    if (prioritySelect !== null) {
      prioritySelect.addEventListener('change', () => {
        const val = prioritySelect.value;
        this.currentFilters.priorityFilter = val === 'ALL' ? 'ALL' : (val as ShippingPriority);
        this.renderAll();
      });
    }
  }

  /**
   * Restablece los filtros a su estado por defecto.
   */
  private resetFilters(): void {
    this.currentFilters = {
      searchTerm: '',
      statusFilter: 'ALL',
      priorityFilter: 'ALL',
    };

    const searchInput = document.getElementById('txt-buscar') as HTMLInputElement | null;
    const statusSelect = document.getElementById('select-filtro-estado') as HTMLSelectElement | null;
    const prioritySelect = document.getElementById('select-filtro-prioridad') as HTMLSelectElement | null;

    if (searchInput !== null) searchInput.value = '';
    if (statusSelect !== null) statusSelect.value = 'ALL';
    if (prioritySelect !== null) prioritySelect.value = 'ALL';

    this.renderAll();
  }

  /**
   * Muestra la pantalla de error ante fallos asíncronos.
   */
  showError(message: string, onRetry?: () => void): void {
    if (this.contadorEnviosContainer) {
      this.contadorEnviosContainer.replaceChildren(
        createElement('span', { textContent: '0 Envíos Visibles' }),
      );
    }
    if (this.bannerContainer) {
      this.bannerContainer.replaceChildren();
    }
    if (this.metricsContainer) {
      this.metricsContainer.replaceChildren();
    }
    if (this.enviosContainer) {
      this.enviosContainer.replaceChildren(
        createErrorStateElement(message, onRetry),
      );
    }
  }
}

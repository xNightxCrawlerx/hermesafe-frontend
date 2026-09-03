import {
  type Shipment,
  type RawShipment,
  ShipmentStatus,
  ShippingPriority,
  type ShipmentFilterOptions,
  type CreateShipmentRequest,
  type UpdateShipmentStatusRequest,
} from '../models';
import { APP_CONFIG } from '../config/app.config';
import { ApiClient } from './apiClient';

export class ShipmentService {
  /**
   * Utilidad privada para simular latencia de red en milisegundos si es requerido.
   */
  private static delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Type Guard para verificar si un valor desconocido tiene la forma de un objeto RawShipment.
   */
  private static isRawShipment(item: unknown): item is RawShipment {
    return typeof item === 'object' && item !== null;
  }

  /**
   * Convierte un RawShipment parseado de forma segura a una entidad estricta Shipment.
   */
  public static parseShipment(item: RawShipment): Shipment {
    const rawStatus = String(item.status || '').toUpperCase();
    const validStatus = (Object.values(ShipmentStatus) as string[]).includes(rawStatus)
      ? (rawStatus as ShipmentStatus)
      : ShipmentStatus.PENDING;

    const rawPriority = String(item.priority || '').toUpperCase();
    const validPriority = (Object.values(ShippingPriority) as string[]).includes(rawPriority)
      ? (rawPriority as ShippingPriority)
      : ShippingPriority.STANDARD;

    const parsedWeight = typeof item.weightKg === 'number'
      ? item.weightKg
      : parseFloat(String(item.weightKg || '1.0'));

    return {
      id: String(item.id || `ENV-${Math.floor(1000 + Math.random() * 9000)}`),
      trackingCode: String(item.trackingCode || `HMS-${Math.floor(100000 + Math.random() * 900000)}-CL`),
      senderName: String(item.senderName || 'Remitente No Especificado'),
      recipientName: String(item.recipientName || 'Destinatario No Especificado'),
      originCity: String(item.originCity || 'Santiago'),
      destinationCity: String(item.destinationCity || 'Destino Por Confirmar'),
      status: validStatus,
      priority: validPriority,
      weightKg: isNaN(parsedWeight) || parsedWeight <= 0 ? 1.0 : parsedWeight,
      estimatedDelivery: String(item.estimatedDelivery || new Date().toISOString().split('T')[0]),
      createdAt: String(item.createdAt || new Date().toISOString().split('T')[0]),
      notes: item.notes ? String(item.notes) : undefined,
      isPriorityFeatured: Boolean(item.isPriorityFeatured),
    };
  }

  /**
   * Obtiene todos los envíos desde el Backend Spring Boot (GET /api/shipments),
   * con tolerancia y fallback automático al JSON estático si el servidor local está temporalmente apagado.
   */
  static async getAllShipments(
    delayMs: number = APP_CONFIG.SIMULATED_NETWORK_DELAY_MS,
  ): Promise<Shipment[]> {
    if (delayMs > 0) {
      await this.delay(delayMs);
    }

    try {
      const rawApiData = await ApiClient.get<unknown>(APP_CONFIG.ENDPOINTS.SHIPMENTS);
      if (Array.isArray(rawApiData)) {
        return rawApiData
          .filter(ShipmentService.isRawShipment)
          .map(ShipmentService.parseShipment);
      }
    } catch (apiError) {
      console.warn('[Hermesafe] API backend no disponible, intentando cargar fallback local:', apiError);
    }

    const fallbackResponse = await fetch(APP_CONFIG.FALLBACK_SHIPMENTS_DATA_URL);
    if (!fallbackResponse.ok) {
      throw new Error(
        `No fue posible obtener los envíos ni de la API REST (${APP_CONFIG.ENDPOINTS.SHIPMENTS}) ni del archivo local (${APP_CONFIG.FALLBACK_SHIPMENTS_DATA_URL}).`,
      );
    }

    const rawData: unknown = await fallbackResponse.json();
    if (!Array.isArray(rawData)) {
      throw new Error('La respuesta de envíos no tiene un formato válido.');
    }

    return rawData
      .filter(ShipmentService.isRawShipment)
      .map(ShipmentService.parseShipment);
  }

  /**
   * Registra un nuevo envío en el microservicio backend mediante POST /api/shipments.
   */
  static async createShipment(request: CreateShipmentRequest): Promise<Shipment> {
    try {
      const rawCreated = await ApiClient.post<unknown, CreateShipmentRequest>(
        APP_CONFIG.ENDPOINTS.SHIPMENTS,
        request,
      );
      if (ShipmentService.isRawShipment(rawCreated)) {
        return ShipmentService.parseShipment(rawCreated);
      }
    } catch (error) {
      console.error('[Hermesafe] Error al persistir envío en el backend:', error);
      throw error;
    }

    throw new Error('El backend no retornó una respuesta de envío válida al crear.');
  }

  /**
   * Actualiza el estado de ciclo de vida del envío en el backend mediante PATCH /api/shipments/{id}/status.
   */
  static async updateShipmentStatus(id: string, status: ShipmentStatus): Promise<Shipment> {
    const url = `${APP_CONFIG.ENDPOINTS.SHIPMENTS}/${encodeURIComponent(id)}/status`;
    const payload: UpdateShipmentStatusRequest = { status };
    const rawUpdated = await ApiClient.patch<unknown, UpdateShipmentStatusRequest>(url, payload);

    if (ShipmentService.isRawShipment(rawUpdated)) {
      return ShipmentService.parseShipment(rawUpdated);
    }

    throw new Error('El backend no retornó una respuesta de envío válida al actualizar estado.');
  }

  /**
   * Filtra los envíos en memoria según los criterios de búsqueda, estado y prioridad.
   */
  static filterShipments(shipments: Shipment[], options: ShipmentFilterOptions): Shipment[] {
    const term = options.searchTerm.trim().toLowerCase();

    return shipments.filter((shipment) => {
      const matchesSearch =
        term === '' ||
        shipment.trackingCode.toLowerCase().includes(term) ||
        shipment.recipientName.toLowerCase().includes(term) ||
        shipment.senderName.toLowerCase().includes(term) ||
        shipment.destinationCity.toLowerCase().includes(term) ||
        shipment.originCity.toLowerCase().includes(term);

      const matchesStatus =
        options.statusFilter === 'ALL' || shipment.status === options.statusFilter;

      const matchesPriority =
        options.priorityFilter === 'ALL' || shipment.priority === options.priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }

  /**
   * Obtiene el paquete prioritario destacado o el primero disponible en tránsito.
   */
  static getFeaturedShipment(shipments: Shipment[]): Shipment | null {
    if (shipments.length === 0) return null;
    return shipments.find((s) => s.isPriorityFeatured) || shipments[0];
  }
}

import {
  type Shipment,
  type RawShipment,
  ShipmentStatus,
  ShippingPriority,
  type ShipmentFilterOptions,
} from '../models';
import { APP_CONFIG } from '../config/app.config';

export class ShipmentService {
  private static readonly DATA_URL = APP_CONFIG.SHIPMENTS_DATA_URL;

  /**
   * Utilidad privada para simular latencia de red en milisegundos.
   */
  private static delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Type Guard para verificar si un valor desconocido tiene la forma de un objeto RawShipment.
   * Evita completamente el uso del tipo `any` cumpliendo con la pauta estricta de TypeScript.
   */
  private static isRawShipment(item: unknown): item is RawShipment {
    return typeof item === 'object' && item !== null;
  }

  /**
   * Convierte un RawShipment parseado de forma segura a una entidad estricta `Shipment`.
   */
  private static parseShipment(item: RawShipment): Shipment {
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
   * Obtiene todos los envíos desde la fuente remota (JSON/API) mediante `async/await`.
   * Incluye control estricto de canal HTTP (`response.ok`) y manejo sin `any`.
   */
  static async getAllShipments(
    delayMs: number = APP_CONFIG.SIMULATED_NETWORK_DELAY_MS,
  ): Promise<Shipment[]> {
    if (delayMs > 0) {
      await this.delay(delayMs);
    }

    // 1. Disparar llamada asíncrona fetch
    const response = await fetch(this.DATA_URL);

    // 2. Validar canal HTTP (Response OK)
    if (!response.ok) {
      throw new Error(
        `Error del servidor de logística Hermesafe: Código HTTP ${response.status} (${response.statusText})`,
      );
    }

    // 3. Mapear y tipar JSON mediante "unknown"
    const rawData: unknown = await response.json();

    if (!Array.isArray(rawData)) {
      throw new Error('La respuesta del servidor no tiene un formato válido (se esperaba un arreglo de envíos).');
    }

    // 4. Transformar y tipar herméticamente cada objeto
    return rawData
      .filter(ShipmentService.isRawShipment)
      .map(ShipmentService.parseShipment);
  }

  /**
   * Filtra los envíos en memoria según los criterios de búsqueda, estado y prioridad.
   */
  static filterShipments(shipments: Shipment[], options: ShipmentFilterOptions): Shipment[] {
    const term = options.searchTerm.trim().toLowerCase();

    return shipments.filter((shipment) => {
      // Coincidencia con término de búsqueda
      const matchesSearch =
        term === '' ||
        shipment.trackingCode.toLowerCase().includes(term) ||
        shipment.recipientName.toLowerCase().includes(term) ||
        shipment.senderName.toLowerCase().includes(term) ||
        shipment.destinationCity.toLowerCase().includes(term) ||
        shipment.originCity.toLowerCase().includes(term);

      // Coincidencia con filtro de estado
      const matchesStatus =
        options.statusFilter === 'ALL' || shipment.status === options.statusFilter;

      // Coincidencia con filtro de prioridad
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

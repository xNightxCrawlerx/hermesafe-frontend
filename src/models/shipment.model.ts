/**
 * Enumeración estricta para el control de estados del envío en la UI y modelo.
 */
export enum ShipmentStatus {
  PENDING = 'PENDING',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

/**
 * Enumeración estricta para prioridades y categorías de paquetería Hermesafe.
 */
export enum ShippingPriority {
  STANDARD = 'STANDARD',
  EXPRESS = 'EXPRESS',
  OVERNIGHT = 'OVERNIGHT',
  FRAGILE = 'FRAGILE',
}

/**
 * Contrato de datos estandarizado para un envío en Hermesafe (alineado 1:1 con ShipmentDto del backend).
 */
export interface Shipment {
  id: string;
  trackingCode: string;
  senderName: string;
  recipientName: string;
  originCity: string;
  destinationCity: string;
  status: ShipmentStatus;
  priority: ShippingPriority;
  weightKg: number;
  estimatedDelivery: string;
  createdAt: string;
  notes?: string;
  isPriorityFeatured?: boolean;
}

/**
 * Contrato de petición para registrar un nuevo envío (POST /api/shipments).
 */
export interface CreateShipmentRequest {
  trackingCode?: string;
  senderName: string;
  recipientName: string;
  originCity: string;
  destinationCity: string;
  priority: ShippingPriority | string;
  status?: ShipmentStatus | string;
  weightKg: number;
  notes?: string;
}

/**
 * Contrato de petición para actualizar el estado del ciclo de vida del envío (PATCH /api/shipments/{id}/status).
 */
export interface UpdateShipmentStatusRequest {
  status: ShipmentStatus | string;
}

/**
 * Representación del JSON sin procesar proveniente de la API o archivo remoto.
 */
export interface RawShipment {
  id?: string | number;
  trackingCode?: string;
  senderName?: string;
  recipientName?: string;
  originCity?: string;
  destinationCity?: string;
  status?: string;
  priority?: string;
  weightKg?: number | string;
  estimatedDelivery?: string;
  createdAt?: string;
  notes?: string;
  isPriorityFeatured?: boolean;
}

/**
 * Filtros de datos para la vista de envíos.
 */
export interface ShipmentFilterOptions {
  searchTerm: string;
  statusFilter: ShipmentStatus | 'ALL';
  priorityFilter: ShippingPriority | 'ALL';
}

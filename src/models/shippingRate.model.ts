/**
 * Contrato de solicitud para el cálculo de tarifa de despacho (POST /api/shipping-rates/calculate).
 */
export interface CalculateRateRequest {
  weightKg: number;
  distanceKm: number;
  rural: boolean;
}

/**
 * Contrato de respuesta con el desglose de tarifa de envío calculado por el backend.
 */
export interface CalculateRateResponse {
  amount: number;
  weightKg: number;
  distanceKm: number;
  rural: boolean;
}

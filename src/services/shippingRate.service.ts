import { ApiClient } from './apiClient';
import { APP_CONFIG } from '../config/app.config';
import type { CalculateRateRequest, CalculateRateResponse } from '../models';

export class ShippingRateService {
  /**
   * Calcula la tarifa de envío en el backend Spring Boot según peso, distancia y recargo rural.
   */
  static async calculateRate(request: CalculateRateRequest): Promise<CalculateRateResponse> {
    return ApiClient.post<CalculateRateResponse, CalculateRateRequest>(
      APP_CONFIG.ENDPOINTS.SHIPPING_RATES,
      request
    );
  }
}

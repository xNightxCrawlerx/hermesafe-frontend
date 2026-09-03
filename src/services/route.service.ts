import { ApiClient } from './apiClient';
import { APP_CONFIG } from '../config/app.config';
import type { CoverageResponse } from '../models';

export class RouteService {
  /**
   * Verifica si la red de logística Hermesafe cubre una ciudad de destino.
   */
  static async checkCoverage(city: string): Promise<CoverageResponse> {
    const encodedCity = encodeURIComponent(city.trim());
    return ApiClient.get<CoverageResponse>(
      `${APP_CONFIG.ENDPOINTS.ROUTES_COVERAGE}/${encodedCity}`
    );
  }

  /**
   * Obtiene la lista ordenada de bodegas de despacho disponibles.
   */
  static async getClosestWarehouses(): Promise<string[]> {
    return ApiClient.get<string[]>(APP_CONFIG.ENDPOINTS.ROUTES_WAREHOUSES);
  }
}

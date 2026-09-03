/**
 * Configuración global del sistema de logística Hermesafe.
 * Centraliza las rutas de la API REST de Spring Boot y opciones de red.
 */
export const APP_CONFIG = {
  /**
   * Prefijo base de la API REST proxificada por Vite o servida en producción.
   */
  API_BASE_URL: '/api',

  /**
   * Endpoints estandarizados del microservicio backend.
   */
  ENDPOINTS: {
    SHIPMENTS: '/api/shipments',
    SHIPPING_RATES: '/api/shipping-rates/calculate',
    ROUTES_COVERAGE: '/api/routes/coverage',
    ROUTES_WAREHOUSES: '/api/routes/closest-warehouses',
  },

  /**
   * Fuente estática de respaldo en caso de desconexión del backend en desarrollo.
   */
  FALLBACK_SHIPMENTS_DATA_URL: './data/shipments.json',

  /**
   * Latencia simulada en milisegundos para feedback de carga visual.
   */
  SIMULATED_NETWORK_DELAY_MS: 150,
} as const;

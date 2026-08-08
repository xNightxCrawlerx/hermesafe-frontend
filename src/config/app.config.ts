/**
 * Configuración global del sistema de envíos y logística Hermesafe.
 */
export const APP_CONFIG = {
  /**
   * Ruta relativa a la fuente de datos de envios de paqueteria (JSON / API).
   */
  SHIPMENTS_DATA_URL: './data/shipments.json',
  /**
   * Simulación de latencia de red en milisegundos para probar el feedback visual de carga.
   */
  SIMULATED_NETWORK_DELAY_MS: 300,
} as const;

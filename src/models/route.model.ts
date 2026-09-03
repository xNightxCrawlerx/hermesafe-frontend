/**
 * Contrato de respuesta para la validación de cobertura de reparto por ciudad (GET /api/routes/coverage/{city}).
 */
export interface CoverageResponse {
  city: string;
  covered: boolean;
}

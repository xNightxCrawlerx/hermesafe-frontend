/**
 * Contrato estandarizado de error proveniente del backend Spring Boot (GlobalExceptionHandler).
 */
export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}

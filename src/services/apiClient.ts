import type { ApiErrorResponse } from '../models';

/**
 * Cliente HTTP tipado estrictamente (Zero-Any) para interactuar con la API REST de Hermesafe.
 */
export class ApiClient {
  /**
   * Helper privado para parsear errores del backend de forma segura.
   */
  private static async handleErrorResponse(response: Response): Promise<never> {
    let errorDetail = `Error HTTP ${response.status} (${response.statusText})`;
    try {
      const errorJson: unknown = await response.json();
      if (typeof errorJson === 'object' && errorJson !== null) {
        const errObj = errorJson as Partial<ApiErrorResponse>;
        if (typeof errObj.message === 'string' && errObj.message.trim() !== '') {
          errorDetail = errObj.message;
        } else if (typeof errObj.error === 'string') {
          errorDetail = `${errObj.error} (Código ${errObj.status || response.status})`;
        }
      }
    } catch {
      // Si la respuesta no es JSON válido, usamos el error HTTP genérico
    }
    throw new Error(errorDetail);
  }

  /**
   * Realiza una petición GET tipada.
   */
  static async get<T>(url: string): Promise<T> {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return this.handleErrorResponse(response);
    }

    const data: unknown = await response.json();
    return data as T;
  }

  /**
   * Realiza una petición POST enviando un cuerpo JSON tipado.
   */
  static async post<T, B = unknown>(url: string, body: B): Promise<T> {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return this.handleErrorResponse(response);
    }

    const data: unknown = await response.json();
    return data as T;
  }

  /**
   * Realiza una petición PATCH enviando un cuerpo JSON tipado.
   */
  static async patch<T, B = unknown>(url: string, body: B): Promise<T> {
    const response = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return this.handleErrorResponse(response);
    }

    const data: unknown = await response.json();
    return data as T;
  }
}

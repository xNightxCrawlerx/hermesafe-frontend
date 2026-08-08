import { createElement } from '../../utils/dom.utils';

/**
 * Genera una vista DOM interactiva de error crítico ante fallas de red o servidor.
 */
export function createErrorStateElement(
  message: string,
  onRetry?: () => void,
): HTMLElement {
  const container = createElement('div', {
    className:
      'w-full py-12 px-6 rounded-2xl bg-rose-950/20 border border-rose-800/40 text-center flex flex-col items-center justify-center gap-4 my-6 shadow-xl',
    children: [
      createElement('div', {
        className:
          'w-14 h-14 rounded-full bg-rose-900/40 text-rose-400 flex items-center justify-center text-2xl font-black border border-rose-700/40',
        textContent: '⚠️',
      }),
      createElement('div', {
        className: 'space-y-1 max-w-md',
        children: [
          createElement('h3', {
            className: 'text-xl font-bold text-white',
            textContent: 'Error en el Servicio de Logística',
          }),
          createElement('p', {
            className: 'text-xs text-rose-300 font-mono break-words',
            textContent: message,
          }),
        ],
      }),
    ],
  });

  if (onRetry) {
    const retryBtn = createElement('button', {
      className:
        'px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors shadow-lg cursor-pointer flex items-center gap-2',
      attributes: { type: 'button' },
      children: [
        createElement('span', { textContent: 'Reintentar Conexión' }),
        ' 🔄',
      ],
      events: {
        click: () => onRetry(),
      },
    });
    container.appendChild(retryBtn);
  }

  return container;
}

/**
 * Genera una vista de estado vacío cuando no existen envíos o no coinciden los filtros.
 */
export function createEmptyStateElement(onResetFilters?: () => void): HTMLElement {
  const container = createElement('div', {
    className:
      'w-full py-12 px-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 text-center flex flex-col items-center justify-center gap-3 my-6',
    children: [
      createElement('div', {
        className:
          'w-12 h-12 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center text-xl',
        textContent: '🔍',
      }),
      createElement('h3', {
        className: 'text-lg font-bold text-white',
        textContent: 'No se encontraron envíos',
      }),
      createElement('p', {
        className: 'text-xs text-slate-400 max-w-sm',
        textContent:
          'No hay envíos registrados o ninguno coincide con el código de seguimiento o filtro seleccionado.',
      }),
    ],
  });

  if (onResetFilters) {
    const resetBtn = createElement('button', {
      className:
        'mt-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-400 text-xs font-bold rounded-lg transition-colors cursor-pointer',
      attributes: { type: 'button' },
      textContent: 'Limpiar Filtros de Búsqueda',
      events: {
        click: () => onResetFilters(),
      },
    });
    container.appendChild(resetBtn);
  }

  return container;
}


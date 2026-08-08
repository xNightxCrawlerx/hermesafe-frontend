import { type Shipment, ShipmentStatus, ShippingPriority } from '../../models';
import { createElement } from '../../utils/dom.utils';

interface ShipmentCardCallbacks {
  onStatusChange?: (shipmentId: string, newStatus: ShipmentStatus) => void;
}

/**
 * Obtiene la configuración de estilos y texto para la etiqueta de Estado.
 */
function getStatusBadgeConfig(status: ShipmentStatus): { text: string; bgClass: string; borderClass: string; textClass: string; dotClass: string } {
  switch (status) {
    case ShipmentStatus.PENDING:
      return {
        text: 'Pendiente',
        bgClass: 'bg-amber-950/40',
        borderClass: 'border-amber-700/50',
        textClass: 'text-amber-400',
        dotClass: 'bg-amber-400 animate-pulse',
      };
    case ShipmentStatus.IN_TRANSIT:
      return {
        text: 'En Tránsito',
        bgClass: 'bg-blue-950/40',
        borderClass: 'border-blue-700/50',
        textClass: 'text-blue-400',
        dotClass: 'bg-blue-400 animate-ping',
      };
    case ShipmentStatus.DELIVERED:
      return {
        text: 'Entregado',
        bgClass: 'bg-emerald-950/40',
        borderClass: 'border-emerald-700/50',
        textClass: 'text-emerald-400',
        dotClass: 'bg-emerald-400',
      };
    case ShipmentStatus.CANCELLED:
      return {
        text: 'Cancelado',
        bgClass: 'bg-rose-950/40',
        borderClass: 'border-rose-700/50',
        textClass: 'text-rose-400',
        dotClass: 'bg-rose-500',
      };
  }
}

/**
 * Obtiene la configuración de estilos para la etiqueta de Prioridad.
 */
function getPriorityBadgeConfig(priority: ShippingPriority): { text: string; bgClass: string; textClass: string } {
  switch (priority) {
    case ShippingPriority.STANDARD:
      return { text: 'Estándar', bgClass: 'bg-slate-800', textClass: 'text-slate-300' };
    case ShippingPriority.EXPRESS:
      return { text: 'Express ⚡', bgClass: 'bg-amber-900/60', textClass: 'text-amber-300' };
    case ShippingPriority.OVERNIGHT:
      return { text: 'Overnight 🌙', bgClass: 'bg-purple-900/60', textClass: 'text-purple-300' };
    case ShippingPriority.FRAGILE:
      return { text: 'Frágil 💎', bgClass: 'bg-rose-900/60', textClass: 'text-rose-300' };
  }
}

/**
 * Crea una tarjeta DOM interactiva y segura para visualizar un envío de paquetería Hermesafe.
 */
export function createShipmentCardElement(
  shipment: Shipment,
  callbacks?: ShipmentCardCallbacks,
): HTMLElement {
  const statusConfig = getStatusBadgeConfig(shipment.status);
  const priorityConfig = getPriorityBadgeConfig(shipment.priority);

  const actionButtons: HTMLElement[] = [];

  if (shipment.status === ShipmentStatus.PENDING) {
    actionButtons.push(
      createElement('button', {
        className:
          'px-2.5 py-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 border border-blue-500/40 text-[11px] font-bold rounded transition-colors cursor-pointer',
        attributes: {
          type: 'button',
          'data-action': 'advance-status',
          'data-next-status': ShipmentStatus.IN_TRANSIT,
          title: 'Despachar paquete a Tránsito',
        },
        textContent: 'Despachar 🚚',
        events: {
          click: () => {
            if (callbacks?.onStatusChange) {
              callbacks.onStatusChange(shipment.id, ShipmentStatus.IN_TRANSIT);
            }
          },
        },
      }),
    );
  }

  if (shipment.status === ShipmentStatus.IN_TRANSIT) {
    actionButtons.push(
      createElement('button', {
        className:
          'px-2.5 py-1 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold rounded transition-colors cursor-pointer',
        attributes: {
          type: 'button',
          'data-action': 'advance-status',
          'data-next-status': ShipmentStatus.DELIVERED,
          title: 'Marcar como Entregado',
        },
        textContent: 'Entregar ✅',
        events: {
          click: () => {
            if (callbacks?.onStatusChange) {
              callbacks.onStatusChange(shipment.id, ShipmentStatus.DELIVERED);
            }
          },
        },
      }),
    );
  }

  if (shipment.status !== ShipmentStatus.CANCELLED && shipment.status !== ShipmentStatus.DELIVERED) {
    actionButtons.push(
      createElement('button', {
        className:
          'px-2 py-1 bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-800/40 text-[11px] font-bold rounded transition-colors cursor-pointer',
        attributes: {
          type: 'button',
          'data-action': 'advance-status',
          'data-next-status': ShipmentStatus.CANCELLED,
          title: 'Cancelar envío',
        },
        textContent: '✕',
        events: {
          click: () => {
            if (callbacks?.onStatusChange) {
              callbacks.onStatusChange(shipment.id, ShipmentStatus.CANCELLED);
            }
          },
        },
      }),
    );
  }

  const card = createElement('article', {
    className:
      'bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between hover:border-slate-700 transition-all duration-200 group relative overflow-hidden',
    attributes: {
      'data-shipment-id': shipment.id,
    },
    children: [
      createElement('div', {
        children: [
          // Header de Tarjeta
          createElement('div', {
            className: 'flex items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-800/80',
            children: [
              createElement('div', {
                children: [
                  createElement('span', {
                    className: 'text-[10px] font-bold text-slate-500 uppercase tracking-widest block',
                    textContent: 'Código de Envió',
                  }),
                  createElement('span', {
                    className:
                      'font-mono text-sm font-bold text-indigo-400 group-hover:text-indigo-300 transition-colors',
                    textContent: shipment.trackingCode,
                  }),
                ],
              }),
              createElement('span', {
                className: `px-2.5 py-1 rounded-md text-[11px] font-extrabold uppercase tracking-wide ${priorityConfig.bgClass} ${priorityConfig.textClass} border border-white/5`,
                textContent: priorityConfig.text,
              }),
            ],
          }),

          // Ruta Origen -> Destino
          createElement('div', {
            className:
              'mb-4 bg-slate-950/60 rounded-lg p-3 border border-slate-800/50 flex items-center justify-between',
            children: [
              createElement('div', {
                children: [
                  createElement('span', {
                    className: 'text-[10px] font-semibold text-slate-400 block uppercase',
                    textContent: 'Origen',
                  }),
                  createElement('span', {
                    className: 'text-xs font-bold text-slate-200',
                    textContent: shipment.originCity,
                  }),
                ],
              }),
              createElement('div', {
                className: 'flex flex-col items-center px-2 text-indigo-500',
                children: [
                  createElement('span', { className: 'text-xs', textContent: '➔' }),
                ],
              }),
              createElement('div', {
                className: 'text-right',
                children: [
                  createElement('span', {
                    className: 'text-[10px] font-semibold text-slate-400 block uppercase',
                    textContent: 'Destino',
                  }),
                  createElement('span', {
                    className: 'text-xs font-bold text-emerald-400',
                    textContent: shipment.destinationCity,
                  }),
                ],
              }),
            ],
          }),

          // Participantes
          createElement('div', {
            className: 'space-y-2 mb-4 text-xs',
            children: [
              createElement('div', {
                className: 'flex items-center justify-between',
                children: [
                  createElement('span', { className: 'text-slate-400 font-medium', textContent: 'Destinatario:' }),
                  createElement('span', {
                    className: 'font-bold text-white text-right',
                    textContent: shipment.recipientName,
                  }),
                ],
              }),
              createElement('div', {
                className: 'flex items-center justify-between text-slate-400',
                children: [
                  createElement('span', { textContent: 'Remitente:' }),
                  createElement('span', {
                    className: 'text-slate-300 font-medium text-right',
                    textContent: shipment.senderName,
                  }),
                ],
              }),
              createElement('div', {
                className: 'flex items-center justify-between text-slate-400',
                children: [
                  createElement('span', { textContent: 'Peso del paquete:' }),
                  createElement('span', {
                    className: 'font-mono text-slate-200 font-semibold',
                    textContent: `${shipment.weightKg.toFixed(1)} kg`,
                  }),
                ],
              }),
              createElement('div', {
                className: 'flex items-center justify-between text-slate-400',
                children: [
                  createElement('span', { textContent: 'Entrega estimada:' }),
                  createElement('span', {
                    className: 'font-mono text-indigo-300 font-semibold',
                    textContent: shipment.estimatedDelivery,
                  }),
                ],
              }),
            ],
          }),

          // Nota si existe
          shipment.notes
            ? createElement('div', {
                className: 'mb-4 text-[11px] text-slate-400 bg-slate-800/40 rounded p-2 border border-slate-800',
                children: [
                  createElement('span', { className: 'font-bold text-slate-300', textContent: 'Nota: ' }),
                  shipment.notes,
                ],
              })
            : null,
        ],
      }),

      // Footer de Tarjeta
      createElement('div', {
        className: 'pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2',
        children: [
          // Badge Estado
          createElement('div', {
            className: `inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${statusConfig.bgClass} ${statusConfig.borderClass} ${statusConfig.textClass} border`,
            children: [
              createElement('span', { className: `w-2 h-2 rounded-full ${statusConfig.dotClass}` }),
              createElement('span', { textContent: statusConfig.text }),
            ],
          }),

          // Botones de acción
          createElement('div', {
            className: 'flex items-center gap-1',
            children: actionButtons,
          }),
        ],
      }),
    ],
  });

  return card;
}


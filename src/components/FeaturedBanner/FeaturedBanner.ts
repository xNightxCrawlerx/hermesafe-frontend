import { type Shipment } from '../../models';
import { createElement } from '../../utils/dom.utils';

/**
 * Genera el elemento visual para el Banner de Envío Prioritario Destacado.
 */
export function createFeaturedBannerElement(shipment: Shipment): HTMLElement {
  return createElement('div', {
    className:
      'relative w-full rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 p-6 md:p-8 mb-8 shadow-2xl shadow-indigo-950/40 overflow-hidden',
    children: [
      createElement('div', {
        className:
          'absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none',
      }),
      createElement('div', {
        className:
          'relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6',
        children: [
          createElement('div', {
            className: 'space-y-2 max-w-2xl',
            children: [
              createElement('div', {
                className:
                  'inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-black uppercase tracking-wider',
                children: [
                  createElement('span', { textContent: '⚡ ENVÍO DESTACADO / PRIORIDAD ALTA' }),
                ],
              }),
              createElement('h2', {
                className: 'text-2xl md:text-3xl font-black text-white tracking-tight',
                textContent: `${shipment.trackingCode} — ${shipment.destinationCity}`,
              }),
              createElement('p', {
                className: 'text-slate-300 text-sm',
                children: [
                  'Destinatario: ',
                  createElement('strong', { className: 'text-white', textContent: shipment.recipientName }),
                  ' | Remitente: ',
                  createElement('span', { className: 'text-slate-300', textContent: shipment.senderName }),
                ],
              }),
              createElement('div', {
                className: 'flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 pt-1',
                children: [
                  createElement('span', {
                    children: [
                      'Origen: ',
                      createElement('strong', { className: 'text-slate-200', textContent: shipment.originCity }),
                    ],
                  }),
                  createElement('span', { textContent: '•' }),
                  createElement('span', {
                    children: [
                      'Peso: ',
                      createElement('strong', { className: 'text-slate-200', textContent: `${shipment.weightKg} kg` }),
                    ],
                  }),
                  createElement('span', { textContent: '•' }),
                  createElement('span', {
                    children: [
                      'Entrega: ',
                      createElement('strong', { className: 'text-indigo-400', textContent: shipment.estimatedDelivery }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          createElement('div', {
            className: 'flex flex-col items-start md:items-end justify-center shrink-0',
            children: [
              createElement('span', {
                className: 'text-xs text-slate-400 uppercase tracking-widest font-semibold mb-1',
                textContent: 'Estado de Seguimiento',
              }),
              createElement('div', {
                className:
                  'px-4 py-2 rounded-xl bg-indigo-600 text-white font-black text-sm tracking-wider shadow-lg shadow-indigo-600/30 border border-indigo-400/40 flex items-center gap-2',
                children: [
                  createElement('span', { className: 'w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping' }),
                  createElement('span', { textContent: shipment.status }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}


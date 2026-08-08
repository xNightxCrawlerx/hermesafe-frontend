import { type Shipment, ShipmentStatus, ShippingPriority } from '../../models';
import { createElement } from '../../utils/dom.utils';

function createMetricCard(
  title: string,
  icon: string,
  value: number | string,
  description: string,
  iconColorClass: string,
  iconBgClass: string,
  valueColorClass: string = 'text-white',
  hoverBorderClass: string = 'hover:border-slate-700',
): HTMLElement {
  return createElement('div', {
    className: `bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col justify-between shadow-lg shadow-black/40 ${hoverBorderClass} transition-colors`,
    children: [
      createElement('div', {
        className: 'flex items-center justify-between text-slate-400 mb-2',
        children: [
          createElement('span', {
            className: 'text-xs font-semibold uppercase tracking-wider',
            textContent: title,
          }),
          createElement('div', {
            className: `w-8 h-8 rounded-lg ${iconBgClass} ${iconColorClass} flex items-center justify-center font-bold text-sm`,
            textContent: icon,
          }),
        ],
      }),
      createElement('div', {
        className: `text-2xl md:text-3xl font-black ${valueColorClass}`,
        textContent: String(value),
      }),
      createElement('p', {
        className: 'text-[11px] text-slate-400 mt-1',
        textContent: description,
      }),
    ],
  });
}

/**
 * Genera el markup HTML seguro para los indicadores KPI del dashboard de Hermesafe.
 */
export function createMetricsElement(shipments: Shipment[]): HTMLElement {
  const total = shipments.length;
  const inTransit = shipments.filter((s) => s.status === ShipmentStatus.IN_TRANSIT).length;
  const delivered = shipments.filter((s) => s.status === ShipmentStatus.DELIVERED).length;
  const urgent = shipments.filter(
    (s) => s.priority === ShippingPriority.EXPRESS || s.priority === ShippingPriority.OVERNIGHT,
  ).length;

  return createElement('div', {
    className: 'grid grid-cols-2 md:grid-cols-4 gap-4 mb-6',
    children: [
      createMetricCard('Total Envíos', '📦', total, 'Registrados en sistema', 'text-blue-400', 'bg-blue-500/10', 'text-white', 'hover:border-slate-700'),
      createMetricCard('En Tránsito', '🚚', inTransit, 'En ruta de entrega', 'text-cyan-400', 'bg-cyan-500/10', 'text-cyan-400', 'hover:border-blue-500/30'),
      createMetricCard('Entregados', '✅', delivered, 'Confirmados con éxito', 'text-emerald-400', 'bg-emerald-500/10', 'text-emerald-400', 'hover:border-emerald-500/30'),
      createMetricCard('Envíos Urgentes', '⚡', urgent, 'Prioridad Alta / Overnight', 'text-amber-400', 'bg-amber-500/10', 'text-amber-400', 'hover:border-amber-500/30'),
    ],
  });
}


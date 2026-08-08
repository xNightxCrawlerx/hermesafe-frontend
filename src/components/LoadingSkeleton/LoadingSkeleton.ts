import { createElement } from '../../utils/dom.utils';

/**
 * Genera un skeleton loader de carga para el banner principal de Hermesafe.
 */
export function createBannerSkeletonElement(): HTMLElement {
  return createElement('div', {
    className:
      'w-full h-44 mb-8 rounded-2xl bg-slate-900 border border-slate-800 animate-pulse p-6 flex flex-col justify-between',
    children: [
      createElement('div', {
        className: 'space-y-3',
        children: [
          createElement('div', { className: 'h-4 w-40 bg-slate-800 rounded' }),
          createElement('div', { className: 'h-8 w-3/4 md:w-1/2 bg-slate-800 rounded' }),
          createElement('div', { className: 'h-4 w-2/3 bg-slate-800 rounded' }),
        ],
      }),
      createElement('div', { className: 'h-8 w-36 bg-slate-800 rounded self-end' }),
    ],
  });
}

/**
 * Genera la grilla de skeletons para las tarjetas de envíos en estado de carga.
 */
export function createGridSkeletonElement(count: number = 3): HTMLElement {
  const container = createElement('div', {
    className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch',
  });

  for (let i = 0; i < count; i++) {
    const card = createElement('div', {
      className:
        'h-72 rounded-xl bg-slate-900 border border-slate-800 animate-pulse p-5 flex flex-col justify-between',
      children: [
        createElement('div', {
          className: 'space-y-3',
          children: [
            createElement('div', {
              className: 'flex justify-between items-center',
              children: [
                createElement('div', { className: 'h-4 w-32 bg-slate-800 rounded' }),
                createElement('div', { className: 'h-5 w-20 bg-slate-800 rounded' }),
              ],
            }),
            createElement('div', { className: 'h-16 w-full bg-slate-800/60 rounded-lg' }),
            createElement('div', {
              className: 'space-y-2 pt-2',
              children: [
                createElement('div', { className: 'h-4 w-3/4 bg-slate-800 rounded' }),
                createElement('div', { className: 'h-4 w-1/2 bg-slate-800 rounded' }),
              ],
            }),
          ],
        }),
        createElement('div', {
          className: 'flex justify-between items-center pt-3 border-t border-slate-800/80',
          children: [
            createElement('div', { className: 'h-6 w-24 bg-slate-800 rounded-full' }),
            createElement('div', { className: 'h-6 w-16 bg-slate-800 rounded' }),
          ],
        }),
      ],
    });
    container.appendChild(card);
  }

  return container;
}


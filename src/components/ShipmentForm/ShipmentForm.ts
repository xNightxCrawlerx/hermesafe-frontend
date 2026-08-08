import { type Shipment, ShipmentStatus, ShippingPriority } from '../../models';
import { createElement, clearElement } from '../../utils/dom.utils';

interface ShipmentFormCallbacks {
  onShipmentCreated: (newShipment: Shipment) => void;
}

/**
 * Orquesta la captura, neutralización, validación reactiva y extracción de datos
 * del formulario de registro de envíos Hermesafe. Cumple strictly con el Pilar 2 del Hito 2.
 */
export function setupShipmentForm(callbacks: ShipmentFormCallbacks): void {
  // 1. Guardia de nulidad al seleccionar el nodo del formulario
  const shipmentForm = document.getElementById('form-envio') as HTMLFormElement | null;
  const errorBlock = document.getElementById('bloque-error-form');
  const successBlock = document.getElementById('bloque-exito-form');

  if (shipmentForm === null) {
    console.warn('[Hermesafe] No se encontró el nodo del formulario "#form-envio" en el DOM.');
    return;
  }

  // 2. Neutralización de envío por defecto (event.preventDefault() como PRIMERA instrucción)
  shipmentForm.addEventListener('submit', (event: Event) => {
    event.preventDefault(); // PRIMERA INSTRUCCIÓN OBLIGATORIA

    // Ocultar mensajes de estado previos
    if (errorBlock !== null) {
      clearElement(errorBlock);
      errorBlock.classList.add('hidden');
    }
    if (successBlock !== null) {
      clearElement(successBlock);
      successBlock.classList.add('hidden');
    }

    // 3. Extracción de elementos con asersiones de tipo especializadas
    const trackingInput = document.getElementById('txt-tracking') as HTMLInputElement | null;
    const senderInput = document.getElementById('txt-remitente') as HTMLInputElement | null;
    const recipientInput = document.getElementById('txt-destinatario') as HTMLInputElement | null;
    const originInput = document.getElementById('txt-origen') as HTMLInputElement | null;
    const destinationInput = document.getElementById('txt-destino') as HTMLInputElement | null;
    const weightInput = document.getElementById('txt-peso') as HTMLInputElement | null;
    const prioritySelect = document.getElementById('select-prioridad') as HTMLSelectElement | null;
    const statusSelect = document.getElementById('select-estado') as HTMLSelectElement | null;
    const notesInput = document.getElementById('txt-notas') as HTMLInputElement | null;

    // Guardias de nulidad para todos los inputs requeridos
    if (
      !trackingInput ||
      !senderInput ||
      !recipientInput ||
      !originInput ||
      !destinationInput ||
      !weightInput ||
      !prioritySelect ||
      !statusSelect
    ) {
      if (errorBlock !== null) {
        errorBlock.textContent = 'Error interno: Faltan elementos requeridos en el formulario.';
        errorBlock.classList.remove('hidden');
      }
      return;
    }

    // Leer valores limpios
    const trackingValue = trackingInput.value.trim().toUpperCase();
    const senderValue = senderInput.value.trim();
    const recipientValue = recipientInput.value.trim();
    const originValue = originInput.value.trim();
    const destinationValue = destinationInput.value.trim();
    const weightValue = parseFloat(weightInput.value);
    const priorityValue = prioritySelect.value as ShippingPriority;
    const statusValue = statusSelect.value as ShipmentStatus;
    const notesValue = notesInput ? notesInput.value.trim() : '';

    // 4. Validaciones reactivas en el cliente
    const validationErrors: string[] = [];

    if (trackingValue.length < 4) {
      validationErrors.push('El código de seguimiento debe tener al menos 4 caracteres.');
    }
    if (senderValue.length === 0) {
      validationErrors.push('Ingrese el nombre del remitente.');
    }
    if (recipientValue.length === 0) {
      validationErrors.push('Ingrese el nombre del destinatario.');
    }
    if (originValue.length === 0) {
      validationErrors.push('Ingrese la ciudad de origen.');
    }
    if (destinationValue.length === 0) {
      validationErrors.push('Ingrese la ciudad de destino.');
    }
    if (isNaN(weightValue) || weightValue <= 0) {
      validationErrors.push('El peso del paquete debe ser un número mayor a 0 kg.');
    }

    // Si existen errores, actualizar el bloque visual del DOM y abortar
    if (validationErrors.length > 0) {
      if (errorBlock !== null) {
        const listItems = validationErrors.map((err) =>
          createElement('li', { textContent: err }),
        );
        const errorContent = createElement('div', {
          className: 'p-3 bg-rose-950/60 border border-rose-700/60 rounded-lg text-rose-300 text-xs',
          children: [
            createElement('strong', {
              className: 'font-bold block mb-1',
              textContent: 'Por favor corrija los siguientes errores:',
            }),
            createElement('ul', {
              className: 'list-disc list-inside space-y-0.5',
              children: listItems,
            }),
          ],
        });

        errorBlock.replaceChildren(errorContent);
        errorBlock.classList.remove('hidden');
      }
      return;
    }

    // Construir la nueva entidad Shipment con tipado estricto
    const newShipment: Shipment = {
      id: `ENV-${Math.floor(1000 + Math.random() * 9000)}`,
      trackingCode: trackingValue.startsWith('HMS-') ? trackingValue : `HMS-${trackingValue}-CL`,
      senderName: senderValue,
      recipientName: recipientValue,
      originCity: originValue,
      destinationCity: destinationValue,
      status: statusValue,
      priority: priorityValue,
      weightKg: weightValue,
      estimatedDelivery: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
      createdAt: new Date().toISOString().split('T')[0],
      notes: notesValue.length > 0 ? notesValue : undefined,
      isPriorityFeatured: priorityValue === ShippingPriority.EXPRESS || priorityValue === ShippingPriority.OVERNIGHT,
    };

    // Feedback de éxito en el DOM
    if (successBlock !== null) {
      const successContent = createElement('div', {
        className:
          'p-3 bg-emerald-950/60 border border-emerald-700/60 rounded-lg text-emerald-300 text-xs font-semibold flex items-center justify-between',
        children: [
          createElement('span', {
            textContent: `✅ ¡Envío ${newShipment.trackingCode} registrado exitosamente!`,
          }),
        ],
      });

      successBlock.replaceChildren(successContent);
      successBlock.classList.remove('hidden');
    }

    // Notificar al controlador para actualizar la grilla y KPIs
    callbacks.onShipmentCreated(newShipment);

    // Limpiar formulario y regenerar código sugerido
    shipmentForm.reset();
    trackingInput.value = `HMS-${Math.floor(100000 + Math.random() * 900000)}-CL`;
  });
}

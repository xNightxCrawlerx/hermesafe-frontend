import {
  type Shipment,
  ShipmentStatus,
  ShippingPriority,
  type CreateShipmentRequest,
} from '../../models';
import { createElement, clearElement } from '../../utils/dom.utils';
import { ShipmentService } from '../../services/shipment.service';
import { RouteService } from '../../services/route.service';
import { ShippingRateService } from '../../services/shippingRate.service';

interface ShipmentFormCallbacks {
  onShipmentCreated: (newShipment: Shipment) => void;
}

/**
 * Orquesta la captura, validación reactiva, verificación de contratos de ruta y tarifas,
 * y persistencia en el backend para el formulario de registro de envíos Hermesafe.
 */
export function setupShipmentForm(callbacks: ShipmentFormCallbacks): void {
  const shipmentForm = document.getElementById('form-envio') as HTMLFormElement | null;
  const errorBlock = document.getElementById('bloque-error-form');
  const successBlock = document.getElementById('bloque-exito-form');

  if (shipmentForm === null) {
    console.warn('[Hermesafe] No se encontró el nodo del formulario "#form-envio" en el DOM.');
    return;
  }

  const trackingInput = document.getElementById('txt-tracking') as HTMLInputElement | null;
  const senderInput = document.getElementById('txt-remitente') as HTMLInputElement | null;
  const recipientInput = document.getElementById('txt-destinatario') as HTMLInputElement | null;
  const originInput = document.getElementById('txt-origen') as HTMLInputElement | null;
  const destinationInput = document.getElementById('txt-destino') as HTMLInputElement | null;
  const weightInput = document.getElementById('txt-peso') as HTMLInputElement | null;
  const prioritySelect = document.getElementById('select-prioridad') as HTMLSelectElement | null;
  const statusSelect = document.getElementById('select-estado') as HTMLSelectElement | null;
  const notesInput = document.getElementById('txt-notas') as HTMLInputElement | null;

  // --- Contrato Reactivo 1: Validación en tiempo real de cobertura por ciudad ---
  if (destinationInput !== null) {
    const coverageFeedback = createElement('div', {
      className: 'mt-1 text-[11px] font-medium hidden transition-all duration-200',
    });
    destinationInput.parentElement?.appendChild(coverageFeedback);

    const checkCityCoverage = async () => {
      const city = destinationInput.value.trim();
      if (city.length < 2) {
        coverageFeedback.classList.add('hidden');
        return;
      }
      try {
        const res = await RouteService.checkCoverage(city);
        coverageFeedback.classList.remove('hidden');
        if (res.covered) {
          coverageFeedback.className =
            'mt-1 text-[11px] font-medium text-emerald-400 flex items-center gap-1';
          coverageFeedback.textContent = `✓ Cobertura directa confirmada en ${res.city}`;
        } else {
          coverageFeedback.className =
            'mt-1 text-[11px] font-medium text-amber-400 flex items-center gap-1';
          coverageFeedback.textContent = `ℹ Cobertura extendida / reexpedición para ${res.city}`;
        }
      } catch {
        coverageFeedback.classList.add('hidden');
      }
    };

    destinationInput.addEventListener('blur', checkCityCoverage);
  }

  // --- Contrato Reactivo 2: Cotización de tarifa en tiempo real según peso ---
  if (weightInput !== null) {
    const rateFeedback = createElement('div', {
      className: 'mt-1 text-[11px] font-medium text-indigo-300 hidden transition-all duration-200',
    });
    weightInput.parentElement?.appendChild(rateFeedback);

    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const calculateEstimatedRate = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(async () => {
        const weight = parseFloat(weightInput.value);
        if (isNaN(weight) || weight <= 0) {
          rateFeedback.classList.add('hidden');
          return;
        }
        try {
          const res = await ShippingRateService.calculateRate({
            weightKg: weight,
            distanceKm: 120,
            rural: false,
          });
          rateFeedback.classList.remove('hidden');
          rateFeedback.textContent = `Tarifa estimada: $${res.amount.toFixed(2)} USD`;
        } catch {
          rateFeedback.classList.add('hidden');
        }
      }, 350);
    };

    weightInput.addEventListener('input', calculateEstimatedRate);
  }

  // --- Manejo del Submit con Neutralización de Evento y Persistencia en Backend ---
  shipmentForm.addEventListener('submit', async (event: Event) => {
    event.preventDefault(); // PRIMERA INSTRUCCIÓN OBLIGATORIA

    if (errorBlock !== null) {
      clearElement(errorBlock);
      errorBlock.classList.add('hidden');
    }
    if (successBlock !== null) {
      clearElement(successBlock);
      successBlock.classList.add('hidden');
    }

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

    const trackingValue = trackingInput.value.trim().toUpperCase();
    const senderValue = senderInput.value.trim();
    const recipientValue = recipientInput.value.trim();
    const originValue = originInput.value.trim();
    const destinationValue = destinationInput.value.trim();
    const weightValue = parseFloat(weightInput.value);
    const priorityValue = prioritySelect.value as ShippingPriority;
    const statusValue = statusSelect.value as ShipmentStatus;
    const notesValue = notesInput ? notesInput.value.trim() : '';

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

    const createPayload: CreateShipmentRequest = {
      trackingCode: trackingValue.startsWith('HMS-') ? trackingValue : `HMS-${trackingValue}-CL`,
      senderName: senderValue,
      recipientName: recipientValue,
      originCity: originValue,
      destinationCity: destinationValue,
      priority: priorityValue,
      status: statusValue,
      weightKg: weightValue,
      notes: notesValue.length > 0 ? notesValue : undefined,
    };

    const submitButton = shipmentForm.querySelector('button[type="submit"]') as HTMLButtonElement | null;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.classList.add('opacity-50', 'cursor-not-allowed');
    }

    try {
      const persistedShipment = await ShipmentService.createShipment(createPayload);

      if (successBlock !== null) {
        const successContent = createElement('div', {
          className:
            'p-3 bg-emerald-950/60 border border-emerald-700/60 rounded-lg text-emerald-300 text-xs font-semibold flex items-center justify-between',
          children: [
            createElement('span', {
              textContent: `✓ ¡Envío ${persistedShipment.trackingCode} registrado y guardado exitosamente en el backend!`,
            }),
          ],
        });

        successBlock.replaceChildren(successContent);
        successBlock.classList.remove('hidden');
      }

      callbacks.onShipmentCreated(persistedShipment);

      shipmentForm.reset();
      trackingInput.value = `HMS-${Math.floor(100000 + Math.random() * 900000)}-CL`;
    } catch (err) {
      console.error('[Hermesafe] Error al enviar el formulario:', err);
      const message = err instanceof Error ? err.message : 'Error desconocido al registrar el envío.';
      if (errorBlock !== null) {
        errorBlock.replaceChildren(
          createElement('div', {
            className: 'p-3 bg-rose-950/60 border border-rose-700/60 rounded-lg text-rose-300 text-xs',
            textContent: `Error del servidor: ${message}`,
          }),
        );
        errorBlock.classList.remove('hidden');
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.classList.remove('opacity-50', 'cursor-not-allowed');
      }
    }
  });
}

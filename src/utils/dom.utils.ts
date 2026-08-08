export interface ElementOptions {
  className?: string;
  textContent?: string;
  attributes?: Record<string, string>;
  children?: (Node | string | null | undefined | false)[];
  events?: Record<string, EventListener>;
}

/**
 * Crea un elemento DOM de forma segura, fuertemente tipada y libre de vulnerabilidades XSS.
 */
export function createElement<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  options: ElementOptions = {},
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tagName);

  if (options.className) {
    element.className = options.className;
  }

  if (options.textContent !== undefined) {
    element.textContent = options.textContent;
  }

  if (options.attributes) {
    for (const [key, value] of Object.entries(options.attributes)) {
      element.setAttribute(key, value);
    }
  }

  if (options.events) {
    for (const [eventName, listener] of Object.entries(options.events)) {
      element.addEventListener(eventName, listener);
    }
  }

  if (options.children) {
    for (const child of options.children) {
      if (child) {
        if (typeof child === 'string') {
          element.appendChild(document.createTextNode(child));
        } else {
          element.appendChild(child);
        }
      }
    }
  }

  return element;
}

/**
 * Vacía el contenido de un elemento del DOM de forma eficiente utilizando replaceChildren.
 */
export function clearElement(element: HTMLElement): void {
  element.replaceChildren();
}

# 📦 Hermesafe - Shipment & Logistics Management Platform

![Status](https://img.shields.io/badge/Status-Completed-emerald?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict_Zero_Any-blue?style=for-the-badge&logo=typescript)
![Security](https://img.shields.io/badge/Security-Zero_innerHTML_Anti--XSS-purple?style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-Vanilla_TS-646CFF?style=for-the-badge&logo=vite)

**Hermesafe** is an interactive web platform developed for enterprise express shipping management, tracking, and logistics. The system provides real-time visibility into active shipments, filtering by status and priority, key performance indicators (KPI metrics), reactive package registration with client-side validation, and interactive status management (Pending ➔ In Transit ➔ Delivered).

---

## 🚀 Technologies Used

- **Vanilla TypeScript**: Strict typing with zero usage of `any`, `enum` types for status and priority, and structured interfaces.
- **Secure DOM Manipulation**: **Zero `innerHTML` usage**. Programmatic UI rendering via `document.createElement`, `textContent`, and `replaceChildren` using a dedicated utility library ([`src/utils/dom.utils.ts`]) to prevent XSS vulnerabilities.
- **Vite**: Next-generation lightning-fast dev server and strict production bundler.
- **Native ES Modules**: Modular architecture for decoupled, maintainable components.
- **Tailwind CSS v4**: Modern, accessible, responsive, and dynamic dark-mode user interface.

---

## 🛠️ Installation & Execution

Follow these steps to run the project locally:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Run TypeScript type checking & build for production:**
   ```bash
   npm run build
   ```

---

## 📌 Architecture & Design Highlights

### Data Modeling in TypeScript
- **Zero `any` Usage**: Strict type enforcement throughout the codebase. Remote API responses are parsed using Type Guards (`unknown` + Type Guards) in [`src/services/shipment.service.ts`].
- **Enumerations (`enum`)**:
  - `ShipmentStatus`: `PENDING`, `IN_TRANSIT`, `DELIVERED`, `CANCELLED`.
  - `ShippingPriority`: `STANDARD`, `EXPRESS`, `OVERNIGHT`, `FRAGILE`.
- **Structured Interfaces**: Clean data contracts defined in [`src/models/shipment.model.ts`] (`Shipment`, `RawShipment`, `ShipmentFilterOptions`).

### DOM Handling, Security & Forms
- **Safe DOM Manipulation (Anti-XSS)**: Element creation is executed programmatically using native DOM APIs and [`src/utils/dom.utils.ts`]. Dynamic text content is safely injected via `.textContent` and containers are cleared using `.replaceChildren()` to prevent Cross-Site Scripting (XSS) risks.
- **Null Safety (Type Guards)**: All DOM elements queried via `document.getElementById` perform explicit null checks (`if (element !== null)`) prior to manipulation.
- **Form Event Neutralization**: In [`src/components/ShipmentForm/ShipmentForm.ts`], the first instruction in the form `submit` handler is strictly `event.preventDefault()`.
- **Specialized Element Assertions**: Form elements are cast using specialized types (`HTMLInputElement`, `HTMLSelectElement`, `HTMLFormElement`).
- **Reactive Validation**: Client-side validation checks tracking codes, sender/recipient names, origin/destination cities, and positive parcel weights, rendering error feedback safely into the DOM.

### Asynchronous Flow & Error Handling
- **Modern `async/await`**: Data retrieval from remote sources (`/data/shipments.json`) is handled via async functions.
- **Robust `try/catch` & `response.ok` Checks**: HTTP calls in `ShipmentService.getAllShipments()` validate `response.ok` and catch network failures gracefully.
- **Continuous Feedback**: Displays animated Skeleton Loaders during network requests ([`src/components/LoadingSkeleton/LoadingSkeleton.ts`]), configurable via `SIMULATED_NETWORK_DELAY_MS` in [`src/config/app.config.ts`], and displays a fallback error UI with a **Retry Connection** button upon network failure.

---

## 📁 Project Structure

```text
hermesafe-frontend/
├── public/                      # Static assets served by Vite
│   ├── data/
│   │   └── shipments.json       # Mock API data source
│   ├── favicon.svg
│   └── icons.svg
├── src/                         # Application source code
│   ├── components/              # Modular UI components
│   │   ├── FeaturedBanner/      # Featured priority shipment banner
│   │   ├── LoadingSkeleton/     # Async loading skeletons
│   │   ├── Metrics/             # KPI metrics dashboard
│   │   ├── ShipmentCard/        # Interactive shipment cards
│   │   ├── ShipmentForm/        # Reactive form with event neutralization
│   │   └── StateViews/          # Error retry and empty state views
│   ├── config/
│   │   └── app.config.ts        # Global configuration (Endpoints, Latency)
│   ├── models/                  # TypeScript interfaces and enums
│   │   ├── index.ts
│   │   └── shipment.model.ts
│   ├── services/                # Async fetch service layer
│   │   └── shipment.service.ts
│   ├── styles/                  # Global styles & Tailwind CSS
│   │   └── global.css
│   ├── utils/                   # Safe DOM manipulation helpers (Anti-XSS)
│   │   └── dom.utils.ts
│   ├── views/                   # Main view controller
│   │   └── shipmentBoard.view.ts
│   └── main.ts                  # Application entry point & async bootstrap
├── index.html                   # Semantic HTML5 entry document
├── package-lock.json            # Locked dependency tree
├── package.json                 # Project dependencies and scripts
├── tsconfig.json                # Strict TypeScript configuration
├── vite.config.ts               # Vite configuration
└── README.md                    # Project documentation
```





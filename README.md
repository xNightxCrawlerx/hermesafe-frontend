# 📦 Hermesafe - Full-Stack Integration (Frontend Web App)

Interactive web platform for real-time logistics management, shipment dispatch tracking, and metrics visualization, developed with **Vite**, strict **Vanilla TypeScript** (**Zero `any`**), secure anti-XSS DOM manipulation, and modern responsive styling via **Tailwind CSS v4**, connected end-to-end with the Spring Boot backend microservice and PostgreSQL database.

---

## 🛠️ Tech Stack
* **Backend:** Java 21, Spring Boot 3, Spring Data JPA, Hibernate 6, OpenAPI/Swagger.
* **Frontend:** TypeScript Vanilla, Vite, Native ESM, Semantic HTML5/CSS3, Tailwind CSS v4.
* **Infrastructure:** Docker Compose, PostgreSQL 16 Alpine.
* **Quality & Testing:** TypeScript Strict Mode (`noImplicitAny`), Type Guards, Asynchronous Fetch with reactive error handling.

---

## 🔗 Reference Repositories
* Core Domain / Milestone 1: https://github.com/xNightxCrawlerx/hermesafe
* Backend Spring Boot / Milestone 4: https://github.com/xNightxCrawlerx/hermesafe-Backend
* Frontend Vite + TS / Milestone 2: https://github.com/xNightxCrawlerx/hermesafe-frontend
---

## 🚀 Local Quick Start Guide

### 1. Start the Relational Database
```bash
cd backend
docker compose up -d
```
*Verify container status with: `docker compose ps` (must be running on port `5432:5432`).*

### 2. Run Automated Tests
```bash
./mvnw clean test
```
*(On Windows PowerShell / CMD: `.\mvnw.cmd clean test`)*

### 3. Start Backend Microservice
```bash
./mvnw spring-boot:run
```
*(On Windows PowerShell / CMD: `.\mvnw.cmd spring-boot:run`)*
* **REST API:** `http://localhost:8080/api/shipments`
* **Swagger UI (Dev Profile):** `http://localhost:8080/swagger-ui.html`

### 4. Start Frontend Web Interface
```bash
cd ../frontend
npm install
npm run dev
```
* **Web App:** `http://localhost:5173`

---

## 📁 Project Directory Structure

```text
frontend/
├── src/
│   ├── models/                                 # 1. MODELS & TYPED CONTRACTS (Zero 'any', Enums)
│   │   ├── shipment.model.ts                   # Shipment, RawShipment, ShipmentStatus, ShippingPriority
│   │   ├── route.model.ts                      # Route, Warehouse, CoverageResponse
│   │   ├── shippingRate.model.ts               # ShippingRate, RateCalculationRequest
│   │   ├── apiError.model.ts                   # Standardized ApiError response contract
│   │   └── index.ts                            # Centralized barrel export
│   ├── services/                               # 2. ASYNCHRONOUS NETWORK SERVICES (Fetch / Try-Catch)
│   │   ├── apiClient.ts                        # Centralized HTTP Client (GET, POST, PATCH)
│   │   ├── shipment.service.ts                 # Full CRUD, fallback data source & Type Guards
│   │   ├── route.service.ts                    # Routes and coverage queries
│   │   └── shippingRate.service.ts             # Dynamic freight cost calculations
│   ├── components/                             # 3. MODULAR UI COMPONENTS (Safe DOM / Anti-XSS)
│   │   ├── ShipmentCard/                       # Interactive parcel card with status badges
│   │   ├── ShipmentForm/                       # Reactive registration form with client validation
│   │   ├── Metrics/                            # Real-time logistics KPI counters
│   │   ├── FeaturedBanner/                     # Priority highlighted parcel banner
│   │   ├── LoadingSkeleton/                    # Async loading placeholders
│   │   └── StateViews/                         # Error and empty state feedback views
│   ├── views/                                  # 4. VIEW ORCHESTRATION & BOARD
│   │   └── shipmentBoard.view.ts               # Board coordinator, filters and reactive re-renders
│   ├── utils/                                  # 5. SECURE DOM UTILITIES
│   │   └── dom.utils.ts                        # Anti-XSS createElement, sanitize, replaceChildren
│   ├── styles/                                 # 6. DESIGN SYSTEM & TAILWIND CSS V4
│   │   └── global.css                          # Modern dark-mode layout and animations
│   ├── config/                                 # 7. ENVIRONMENT & ENDPOINT CONFIG
│   │   └── app.config.ts                       # Backend base URLs and routes
│   └── main.ts                                 # 8. APPLICATION BOOTSTRAP (Top-Level Await)
├── public/
│   └── data/shipments.json                     # Offline backup data fixture
├── index.html                                  # Semantic HTML5 entrypoint
├── package.json
├── tsconfig.json
├── vite.config.ts                              # Dev server & reverse proxy configuration
└── README.md
```

---

## ✨ Features & Engineering Standards

1. **Full-Stack End-to-End Lifecycle:**
   * The reactive "New Shipment" form dispatches `POST /api/shipments` requests directly to the Spring Boot microservice.
   * Data is validated and physically persisted in the PostgreSQL database.
   * The UI immediately updates the interactive logistics board, rendering the newly registered parcel with its tracking code and live metrics.
2. **Strict Typing (Zero `any`):**
   * Enforced with TypeScript strict compiler checks.
   * Dedicated `enum` types for lifecycle statuses (`ShipmentStatus: PENDING, IN_TRANSIT, DELIVERED, CANCELLED`) and shipping priorities (`ShippingPriority`).
   * Type Guards for safe runtime deserialization in [`src/services/shipment.service.ts`].
   * Clean production build verified via: `npm run build` (0 errors).
3. **Security & Anti-XSS DOM Rendering:**
   * Safe programmatic DOM tree construction utilizing `document.createElement`, `textContent`, and `replaceChildren` (Zero `innerHTML` usage).
   * Script injection prevention and thorough client-side validation prior to network dispatch.
4. **Cybersecurity & .gitignore:**
   * Strict exclusions of `.env`, `.env.*`, `node_modules/`, `dist/`, and `dist-ssr/`.

# Stayora — Curated Hotel Discovery & Booking Platform

Stayora is a boutique hotel discovery and direct reservation platform across five Indian travel regions: **Kochi**, **Munnar**, **Wayanad**, **Goa**, and **Jaipur**.

> **Sample Data Notice**: All hotel names, room categories, nightly rates, availability figures, and guest reviews included in this repository are illustrative demonstration records created for platform verification.

---

## Architecture & Environment Strategy

This repository contains:

1. **Standalone Angular 19 Frontend (`/angular-frontend`)**
   - Angular standalone components with lazy-loaded routes (`/`, `/hotels`, `/hotels/:slug`, `/booking/:roomId`, `/booking-confirmation/:id`, `/about`).
   - Centralized `StayoraApiService` using `HttpClient`, RxJS `Observable` streams, environment configuration, and Strapi media URL resolution.
   - Reactive Forms with required field, email, phone, date-range, and guest-capacity validation.
   - SCSS design tokens matching Stayora's brand palette (`#F7F5F0`, `#252923`, `#727C62`, `#B77B5C`, `#FFFFFF`).

2. **Standalone Strapi v5 Headless CMS Backend (`/strapi-backend`)**
   - Collection types: `Destination`, `Hotel`, `Room Type`, `Booking`, `Review`, `Contact Inquiry`.
   - Single type: `Site Settings`.
   - Reusable components: `shared.amenity-item`, `shared.editorial-story`, `shared.contact-info`, `booking.guest-details`.
   - Custom `api::booking.availability` service and `booking.create` controller enforcing night-by-night overlapping reservation checks against `totalInventory`, server-side pricing + 18% tax calculation, and unique booking references.
   - Bootstrap script configuring public read access and restricted public creation for bookings and inquiries.

3. **Live Runtime Preview Server (`/server.ts`, `/server/*`, `/src/*`)**
   - Because the AI Studio sandbox exposes a single Node runtime on port `3000` configured around Vite/Express (and cannot simultaneously boot a dual-process Angular CLI dev server + Strapi SQLite instance), the root application serves a **Strapi-compatible REST API** via Express (`/api/*`) backed by `/server/data/stayora-db.json` alongside a complete live web client implementing all 6 Stayora pages, filters, real-time availability checks, and booking validation.

---

## Running Locally

### Option A: Standalone Strapi + Angular Stack

1. **Start Strapi Backend (`http://localhost:1337`)**
   ```bash
   cd strapi-backend
   cp .env.example .env
   npm install
   npm run develop
   ```
   Open `http://localhost:1337/admin` to create your Strapi administrator account and manage content types.

2. **Start Angular Frontend (`http://localhost:4200`)**
   ```bash
   cd angular-frontend
   npm install
   npm start
   ```
   Ensure `angular-frontend/src/environments/environment.ts` points `apiUrl` to `http://localhost:1337/api`.

### Option B: Unified Express + Vite Preview (`http://localhost:3000`)

```bash
cp .env.example .env
npm install
npm run dev
```

For production build and start:
```bash
npm run build
npm start
```

---

## Environment Variables

| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Port for the unified Express server | `3000` |
| `STRAPI_API_URL` | Base URL for Strapi REST endpoints | `http://localhost:1337/api` |
| `STRAPI_API_TOKEN` | API token created in Strapi Admin | `""` |
| `BOOKING_TAX_RATE` | Hospitality tax & fee multiplier | `0.18` |

Strapi-specific variables (`APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`, `DATABASE_CLIENT`, `DATABASE_FILENAME`) are documented in `/strapi-backend/.env.example`.

---

## API Endpoints Implemented

- `GET /api/site-setting` — Global hero, editorial stories, concierge contact info, and sample-data notice
- `GET /api/destinations` — Destinations list with property counts
- `GET /api/hotels` — Searchable & filterable hotel directory (`destination`, `checkIn`, `checkOut`, `guests`, `rooms`, `minPrice`, `maxPrice`, `category`, `amenities`, `minRating`, `offersOnly`, `sort`, `page`, `pageSize`)
- `GET /api/hotels/:slug` — Full property profile with room availability and guest reviews
- `GET /api/room-types/:id` — Room category details and associated hotel
- `GET /api/availability` — Live per-night room inventory and itemized price quote
- `POST /api/bookings` — Validates dates, guest capacity, and overlapping confirmed bookings; generates `STY-YYYY-XXXX` reference
- `GET /api/bookings/:referenceOrId` — Retrieves confirmation record
- `GET /api/bookings?email=...&reference=...` — Guest reservation lookup
- `POST /api/contact-inquiries` — Persists contact form submissions
- `POST /api/property-inquiries` — Persists partner property submissions
- `POST /api/newsletter` — Saves newsletter subscriptions
- 

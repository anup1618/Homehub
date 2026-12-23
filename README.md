# HomeHub — Private Residential Brokerage

Full-stack web application featuring a **Java Spring Boot** REST API backend and a **Vite + Vanilla ES Modules + Three.js** frontend.

## Tech Stack

- **Backend (`backend/`)**: Java 21+, **Spring Boot 4.1.3** (Spring MVC, Spring Data JPA, Jakarta Bean Validation, H2 embedded database, JUnit 5 + MockMvc integration tests)
- **Frontend (`src/`)**: Vite 8, ES Modules, Tailwind CSS, Three.js (interactive 3D residence walkthrough)
- **Optional Cloud Auth**: Supabase JS SDK (`@supabase/supabase-js`) with local fallback when `.env` keys are not configured

## Running Locally

### 1. Start the Java Spring Boot API (Port `8080`)
```bash
mvn -f backend/pom.xml spring-boot:run
```

### 2. Run Backend Integration Tests
```bash
mvn -f backend/pom.xml test
```

### 3. Start the Frontend (Port `3000`, proxies `/api` to `:8080`)
```bash
npm install
npm run dev
```

## API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/health` | Service health and Java runtime status |
| `GET` | `/api/security-status` | Security headers, CORS, and rate-limiter status |
| `GET` | `/api/properties` | Search and filter listings (`keyword`, `type`, `minPrice`, `maxPrice`, `beds`, `sortBy`) |
| `GET` | `/api/properties/{id}` | Retrieve a single listing |
| `POST` | `/api/properties` | Create a listing (Jakarta Bean Validation enforced) |
| `DELETE` | `/api/properties/{id}` | Remove a listing |
| `GET` | `/api/advisors` | List brokerage advisors |
| `POST` | `/api/valuations/estimate` | Comparable-weighted valuation estimate |
| `GET` | `/api/tours` | List scheduled tours (filterable by `email`) |
| `POST` | `/api/tours` | Book a private showing |
| `DELETE` | `/api/tours/{id}` | Cancel a tour booking |
| `GET` / `POST` / `DELETE` | `/api/favorites` | Manage saved residences per `X-Client-Key` |
| `POST` | `/api/analytics/visits` | Record a page visit |
| `GET` | `/api/analytics/summary` | Retrieve visit metrics |
| `POST` | `/api/chat/recommend` | Preference-based property advisor recommendations |

## Design Notes

- Editorial matte palette: charcoal surface (`#121110`), stone panels (`#181715` / `#1C1A18`), warm brass accent (`#C6A56E`), paired with `Playfair Display` and `Montserrat`.
- Production builds disable source maps (`sourcemap: false`), enforce security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `CSP`), and apply sliding-window per-IP rate limiting on `/api/*`.

## Maps & Free Location Resources

No paid Google Maps API key is required:
- **Interactive Maps**: **OpenStreetMap** rendered with **Leaflet** (free, open-source tiles)
- **Address Geocoding**: **OpenStreetMap Nominatim** (`ListPropertyView` resolves coordinates when submitting new listings)
- **Live Nearby Places**: **OpenStreetMap Overpass API** (loads nearby schools, parks, restaurants, cafes, and transit within 1.5 km)
- **Google Maps Links**: Every listing provides direct zero-key **Google Maps** & **Directions** links plus an **OpenStreetMap** link, generated automatically by the Java Spring Boot backend (`googleMapsUrl`, `openStreetMapUrl`)

## Stitch Asset Downloader (Optional)

The original design assets downloader remains available via:
```bash
npm run download -- <YOUR_STITCH_API_KEY>
```

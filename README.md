# ChainTrace

**AI-Powered Scope 3 Emissions Intelligence for Indian Manufacturers**

Automatically maps, measures, and reports supply chain emissions from any ERP system. CSRD · SEBI BRSR · GRI 305 compliant.

---

## Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- An Anthropic API key (get one at [console.anthropic.com](https://console.anthropic.com))
- PostgreSQL (optional — the app works without it for demo purposes)

### 1. Clone and install

```bash
git clone https://github.com/yourname/chaintrace.git
cd chaintrace
npm run install:all
```

### 2. Configure backend environment

```bash
cd backend
cp .env.example .env
```

Edit `.env` and add your `ANTHROPIC_API_KEY`.

### 3. Run the full stack

```bash
# From the root directory — starts both frontend and backend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001
- Health check: http://localhost:3001/api/health

---

## Architecture

```
chaintrace/
├── frontend/               # React + Vite application
│   └── src/
│       ├── pages/
│       │   ├── Home.jsx        Landing page
│       │   ├── Platform.jsx    Main app — Measure/Reduce/Offset/Report
│       │   └── Pricing.jsx     Pricing page
│       ├── components/
│       │   ├── Nav.jsx         Navigation
│       │   ├── Footer.jsx      Footer
│       │   └── Toast.jsx       Toast notification system
│       └── utils/
│           ├── adapter.js      AI adapter — detects & normalises any ERP format
│           └── emissionFactors.js  DEFRA/IPCC/CEA emission factor database
│
├── backend/                # Node.js + Express API
│   ├── server.js           Main server with middleware
│   ├── routes/
│   │   ├── classify.js     AI classification — Claude API + fallback
│   │   ├── ingest.js       CSV file upload and parsing
│   │   ├── reports.js      Report generation
│   │   └── health.js       Health check endpoint
│   ├── services/
│   │   └── emissionFactors.js  Emission factor lookup + calculation
│   └── db/
│       ├── client.js       PostgreSQL connection pool
│       └── schema.sql      Database schema — run once to set up
│
└── package.json            Root — runs both with concurrently
```

---

## How the AI Adapter Works

The adapter (`frontend/src/utils/adapter.js`) accepts any CSV/ERP export and:

1. **Detects column structure** using fuzzy matching against 50+ known column name patterns from SAP, Oracle, Tally, and Busy exports
2. **Identifies ERP type** (SAP / Tally / Oracle / Busy / Generic CSV)
3. **Normalises every row** into the standard ChainTrace transaction schema
4. **Validates the mapping** and warns about missing critical columns

The backend classifier (`backend/routes/classify.js`) then:

1. **Batches transactions** (50 per call) for efficiency
2. **Calls Claude API** with a GHG Protocol expert system prompt
3. **Gets structured JSON** back — scope, category, material type, confidence
4. **Falls back to keyword matching** if Claude API is unavailable
5. **Calculates CO₂e** using DEFRA 2024 / IPCC AR6 / India CEA 2024 emission factors
6. **Persists to PostgreSQL** if DATABASE_URL is configured

---

## API Reference

### POST /api/classify
Classify and calculate emissions for a batch of transactions.

**Request:**
```json
{
  "transactions": [
    {
      "supplier_name": "Tata Steel Ltd",
      "description": "HR Coil 5mm",
      "quantity": 120000,
      "quantity_unit": "kg",
      "spend_inr": 5400000
    }
  ],
  "sector": "auto",
  "company_name": "Your Company Ltd"
}
```

**Response:**
```json
{
  "success": true,
  "transactions": [
    {
      "supplier_name": "Tata Steel Ltd",
      "material_type": "Steel / iron",
      "scope": 3,
      "ghg_category": "cat1",
      "confidence": 0.98,
      "emission_factor": 1.85,
      "ef_unit": "kgCO₂e/kg",
      "ef_source": "DEFRA 2024",
      "co2e_tonnes": 222.0,
      "calculation_method": "activity_based",
      "data_quality": "high"
    }
  ],
  "meta": { "total": 1, "ai_classified": 1, "flagged_for_review": 0 }
}
```

### POST /api/ingest/upload
Upload a CSV file. Returns parsed headers and rows.

### POST /api/reports/generate
Generate a structured compliance report from analysed data.

### GET /api/health
Health check — returns service status.

---

## Database Setup (Optional)

If you have PostgreSQL running:

```bash
# Create the database
createdb chaintrace

# Run the schema
psql -d chaintrace -f backend/db/schema.sql

# Add to .env
DATABASE_URL=postgresql://localhost/chaintrace
```

The app works fully without a database — it processes everything in memory. The database adds persistence so customers can retrieve past reports.

---

## Emission Factor Sources

| Source | Used for |
|--------|---------|
| DEFRA 2024 | Materials (steel, aluminium, copper, plastics), freight, waste, travel |
| IPCC AR6 | Combustion (natural gas 1.9, diesel 2.68, LPG 1.51 kgCO₂e/unit) |
| India CEA Grid 2024 | Grid electricity — 0.82 kgCO₂e/kWh national average |
| GHG Protocol Appendix A | Spend-based intensity factors for gap-filling |

---

## Compliance Frameworks

- **EU CSRD ESRS E1** — In force January 2025
- **SEBI BRSR Core** — Mandatory FY 2024-25 for top 1000 listed companies  
- **GRI 305 — Emissions** — Global standard

---

## Deployment

**Frontend:** Deploy `frontend/` to Vercel — drag the folder, it deploys automatically.

**Backend:** Deploy to Azure App Service or Railway.

**Environment variables:** Set `ANTHROPIC_API_KEY` and optionally `DATABASE_URL` in your deployment platform.

# AgroVision — AI-Powered Smart Agriculture Assistant

AgroVision is a 100% browser-local smart agriculture web application built with **React**, **Vite**, **Tailwind CSS**, **TensorFlow.js**, **Recharts**, and **jsPDF**. It requires **no backend server, no database, no authentication, and no paid APIs**.

---

## Problem Statement & Objectives

Smallholder farmers, agronomy students, and agricultural advisors often lack instant, privacy-preserving tools to inspect leaf health, interpret soil parameters, compare crop suitability, plan irrigation, and generate structured reports without relying on paid cloud APIs or unstable connectivity.

**Objectives:**
- Run plant leaf disease and healthy-leaf classification locally inside the browser via TensorFlow.js.
- Provide transparent, deterministic, educational calculators for soil analysis, crop suitability, irrigation planning, and nutrient guidance.
- Persist user analyses and farm tasks locally in `localStorage` with zero external data transmission.
- Export genuine user results to formatted PDF reports using `jsPDF`.

---

## Application Modules

1. **Dashboard (`/`)** — Real-time summary cards, module usage chart, recent activity feed, farm task progress, and agronomy tips derived strictly from user activity.
2. **AI Disease Detection (`/disease-detection`)** — Drag-and-drop leaf image upload (JPG/JPEG/PNG/WEBP), validation, local TensorFlow.js MobileNet inference, top-3 predictions, symptoms, prevention guidance, and session history.
3. **Healthy Leaf Check (`/healthy-leaf`)** — Verifies healthy leaf classes using the same trained TensorFlow.js model (never assumes health without a genuine healthy-class prediction).
4. **Crop Information Center (`/crops`, `/crops/:cropId`)** — Searchable & filterable library covering Tomato, Potato, Rice, Wheat, Maize, Grape, Cotton, and Pepper.
5. **Soil Analysis (`/soil-analysis`)** — Educational soil pH, NPK (mg/kg), moisture, and texture evaluator with parameter score charts and transparent rules.
6. **Crop Suitability Analyzer (`/crop-suitability`)** — Reproducible rule-based matcher ranking all 8 crops against entered soil parameters with limiting factors.
7. **Smart Irrigation Planner (`/irrigation`)** — Calculates estimated water volume per cycle and a 7-day schedule using crop base ET, growth stage Kc, soil texture, moisture, and irrigation method efficiency.
8. **Fertilizer Assistant (`/fertilizer`)** — Evaluates NPK adequacy by crop & growth stage, suggesting general improvements and organic alternatives.
9. **Farm Activity Planner (`/activities`)** — Full CRUD task manager (create, edit, toggle completion, delete, search, filter) persisted in `localStorage`.
10. **Farm Analytics (`/analytics`)** — Recharts bar, pie, and line charts built exclusively from recorded user data with 7-day / 30-day / All-Time filters.
11. **Report Generator (`/reports`)** — Client-side `jsPDF` exporter compiling only sections with actual recorded results.
12. **Settings & About (`/settings`)** — Farm workspace name, model readiness check, privacy details, and safe confirmation dialogs for clearing data or resetting preferences.

---

## Technology Stack

- **Frontend:** React 19 + Vite 8 (JavaScript)
- **Routing:** React Router (`react-router-dom`)
- **Styling:** Tailwind CSS v4 + custom CSS (`src/index.css`)
- **Machine Learning:** TensorFlow.js (`@tensorflow/tfjs`)
- **Charts:** Recharts (`recharts`)
- **Icons:** Lucide React (`lucide-react`)
- **PDF Generation:** jsPDF (`jspdf`)
- **Storage:** Browser `localStorage` only

---

## Architecture

```text
src/
  algorithms/       # Deterministic soil, suitability, irrigation & fertilizer logic
  components/       # Reusable UI components, ErrorBoundary, LeafUploadZone
  data/             # Static local crop & PlantVillage disease reference data
  layouts/          # Collapsible sidebar, mobile drawer, breadcrumbs
  pages/            # Lazy-loaded route pages for all 12 modules
  services/         # TensorFlow.js loader/inference, image preprocessing, localStorage, jsPDF
public/
  models/plant-disease/  # Local TF.js model.json, weight shards, and classes.json
```

---

## ML Workflow & Model Integration

AgroVision **never** generates random predictions or hardcoded disease results. If the trained model artifacts are not present, the UI displays an explicit **Model Not Loaded** state listing the missing files.

To enable live browser inference:
1. Train a MobileNetV2 transfer-learning model on the **PlantVillage** dataset (224×224 RGB inputs normalized to `[-1, 1]`).
2. Convert the model to TensorFlow.js LayersModel format:
   ```bash
   tensorflowjs_converter --input_format=keras model.h5 public/models/plant-disease/
   ```
3. Place `model.json`, `group1-shard*.bin`, and `classes.json` inside `public/models/plant-disease/`.

### Model Integration Checklist
- [ ] `public/models/plant-disease/model.json` (valid TF.js LayersModel with `224×224×3` input)
- [ ] `public/models/plant-disease/group1-shard*.bin` (all weight shards referenced in `weightsManifest`)
- [ ] `public/models/plant-disease/classes.json` (ordered JSON array matching model output dimension)
- [ ] Total model assets kept under Vercel static deployment limits (< 25 MB recommended for fast client download)

### Model Limitations
- Trained PlantVillage models are typically captured against uniform backgrounds; field photos with complex backgrounds or poor lighting may reduce accuracy.
- Always confirm visual disease classifications with a local agricultural extension specialist.

---

## Local Development & Build

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run automated unit tests (algorithms, validation, data & storage recovery)
npm test

# Lint check
npm run lint

# Production build
npm run build
```

---

## Deployment (GitHub → Vercel)

1. Push the repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/).
3. Framework preset: **Vite** | Build command: `npm run build` | Output directory: `dist`.
4. `vercel.json` is preconfigured with SPA route rewrites (`/(.*) -> /index.html`) and immutable caching headers for `/models/*`.

---

## Privacy & Limitations

- **100% Browser-Local:** Uploaded leaf images are processed in-memory via `tf.browser.fromPixels` and never leave your device.
- **No Live Weather/Sensors:** Irrigation and soil modules use transparent local formulas and user-entered values.
- **Educational Guidance:** Soil, suitability, irrigation, and fertilizer outputs are educational estimates, not laboratory soil tests or yield guarantees.

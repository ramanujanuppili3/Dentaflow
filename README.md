# Dentaflow — Clinical Quality & Compliance Platform

**Dentaflow** is a multi-site dental quality management application designed to replace paper sterilization binders, fragmented spreadsheets, and manual audit tracking. It gives dental networks a single operational workspace to execute daily clinical safety protocols, escalate equipment incidents, close corrective and preventive actions (CAPA), and maintain inspection-ready compliance records.

---

## Table of Contents

1. [Business Purpose & Key Functionalities](#business-purpose--key-functionalities)
2. [UI Screens & Functional Walkthrough](#ui-screens--functional-walkthrough)
3. [Login & Authentication Setup](#login--authentication-setup)
4. [API Reference & Purposes](#api-reference--purposes)
5. [Database Design & ER Diagram](#database-design--er-diagram)
6. [Client Demo Presentation & MP4 Export](#client-demo-presentation--mp4-export)
7. [Architecture & Project Structure](#architecture--project-structure)
8. [Getting Started & Environment Variables](#getting-started--environment-variables)

---

## Business Purpose & Key Functionalities

Multi-clinic dental groups must continuously demonstrate compliance with sterilisation standards (autoclave Bowie-Dick cycles, spore testing, water-line flushing), radiation protection rules (CBCT interlocks, dosimetry, ALARA protocols), and emergency readiness (AED, adrenaline kits, medical oxygen).

Dentaflow streamlines this entire lifecycle:

- **Daily Protocol Execution:** Standardised checklists per clinic site and shift (`Morning Shift` / `Afternoon Shift`) with real-time progress tracking, verification timestamps, clinician notes, and custom protocol extensions.
- **Digital Audit Sign-Off:** One-click sign-off stamps the responsible clinician's name, role, site, and timestamp into a permanent audit register.
- **Closed-Loop Incident Escalation:** Any failed check can be flagged directly into a tracked safety incident with severity classification, equipment reference, and checklist traceability.
- **CAPA Action Management:** Incidents escalate cleanly into assigned corrective actions with owners, target due dates, priorities, and lifecycle statuses (`Open` → `In Progress` → `Completed`).
- **Executive Visibility & Regulatory Exports:** Live KPI dashboards, 7-day compliance trends, site-to-site comparison, printable audit summaries, and one-click CSV exports.
- **Built-in Client Demo Video Mode:** Guided 9-chapter live product walkthrough with AI voice narration (Gemini TTS), captions, spotlight cursor choreography, and direct H.264 `.mp4` video export.

---

## UI Screens & Functional Walkthrough

### 1. Quality Checklist Module (Primary Workspace)

![Quality Checklist Module](docs/screenshots/quality-checklists.svg)

**Business Perspective:** This is the frontline screen used at the start of every clinical shift by dental nurses and quality leads. Instead of signing paper logs in the sterilisation room, staff verify each required safety check digitally (`CHK-01`–`CHK-05` for Sterilisation & Hygiene, `RAD-01`–`RAD-05` for Radiation & CBCT, and `EMG-01`–`EMG-05` for Emergency Readiness).

- **Live Progress Feedback:** Completion percentage and progress bar update immediately as checks change between `Passed`, `Pending`, and `Flagged`.
- **Notes & Readings:** Expanding any row lets clinicians attach cycle readings, biological indicator batch numbers, or free-text observations.
- **Non-Conformance Escalation:** Clicking **Flag & Log Incident** marks the row as failed and automatically creates a linked incident record with full traceability.
- **Custom Checks:** Clinics can add site-specific verification rows directly to any active protocol template.
- **Audit Sign-Off:** Clicking **Sign Off Audit** records a formal shift sign-off entry in the permanent register and displays a confirmation banner.

---

### 2. Operational Dashboard

![Operational Dashboard](docs/screenshots/operational-dashboard.svg)

**Business Perspective:** Built for clinic managers and clinical directors who need to confirm safety readiness across sites in under 10 seconds before opening patient operatories.

- **KPI Strip:** Live computed metrics for *Shift Checklist Progress*, *Audits Signed Off Today*, *Open Incidents (Site)*, and *Active Corrective Actions*.
- **Protocol Readiness Panel:** Drill-down progress bars showing completion and sign-off status for each safety category—clicking any protocol jumps straight to that checklist tab.
- **Clinic Network Comparison:** Side-by-side completion rates across **Brussels Central (`BRU-01`)**, **Antwerp North (`ANT-02`)**, and **Ghent Station (`GNT-03`)**; clicking a site switches the active workspace context globally.
- **Priority Feed:** Highlights urgent open CAPA tasks and recent signed-off audits across the group.

---

### 3. Incident Reporting

![Incident Reporting](docs/screenshots/incident-reporting.svg)

**Business Perspective:** Establishes a blameless, traceable register for equipment failures (such as autoclave pressure decay or CBCT warning light faults), waste overfills, and safety deviations.

- **Structured Logging:** Captures summary, category, severity (`Low`, `Medium`, `High`, `Critical`), clinic site, equipment/room ID, source checklist code, and containment steps.
- **Filtering & Search:** Instant status filters (`All`, `Open`, `Investigating`, `Resolved`) and full-text search across incident codes, titles, categories, and equipment references.
- **One-Click CAPA Escalation:** Clicking **Create Action** spawns a pre-populated corrective action linked back to the incident code (`INC-2026-xxx`).

---

### 4. Action Management (CAPA)

![Action Management](docs/screenshots/action-management.svg)

**Business Perspective:** Ensures reported issues never fall through the cracks by translating audit findings and incidents into accountable corrective and preventive actions.

- **Ownership & Deadlines:** Every CAPA item assigns a responsible staff member, clinic site, target due date, priority (`Low`–`Urgent`), and source reference code.
- **Lifecycle Tracking:** Inline status controls advance actions cleanly from `Open` → `In Progress` → `Completed`, keeping leadership metrics and report counts automatically up to date.
- **Filter Counts:** Live tab counters show exact queue volume per status.

---

### 5. Compliance Reports & Audit Register

![Compliance Reports](docs/screenshots/compliance-reports.svg)

**Business Perspective:** Eliminates last-minute scrambling during regulatory inspections by keeping historical performance charts and signed audit evidence continuously ready.

- **7-Day Compliance Trend:** Bar chart comparing daily network verification percentage against the 95% operational benchmark.
- **Incident Breakdown:** Horizontal category distribution highlighting recurring operational risk areas (e.g. Sterilisation, Clinical Waste, Radiation).
- **Audit Sign-Off Register:** Immutable-style log of date, shift, clinic code, protocol, signatory name/role, pass/flag counts, and notes.
- **Export & Print:** One-click **Export CSV** downloads `dentaflow-audit-log.csv` for external review, and **Print Report** triggers a clean print stylesheet that hides navigation chrome.

---

## Login & Authentication Setup

![Clinic Role Sign-In](docs/screenshots/role-login.svg)

**Business Perspective:** Clinical compliance depends on attributable signatures—every verified check, sign-off, incident, and CAPA update must be tied to a named clinician and role. Clicking the **Sign out** icon in the top header opens the **Clinic Role Sign-In** screen.

### Current Implementation (Interactive Workspace Session)

In the current build, `SecureLoginView` provides a frictionless **role-and-clinic switcher** backed by `localStorage` so evaluators can immediately test workflows under each clinical persona without account setup:

| Staff Member | Role | Email | Default Clinic |
| :--- | :--- | :--- | :--- |
| **Dr. S. Vermeulen** | Quality Lead | `s.vermeulen@dentaflow.be` | Brussels Central (`BRU-01`) |
| **M. De Vries** | Lead Dental Nurse | `m.devries@dentaflow.be` | Brussels Central (`BRU-01`) |
| **Dr. L. Peeters** | Radiation Officer | `l.peeters@dentaflow.be` | Antwerp North (`ANT-02`) |
| **K. Janssens** | Clinic Manager | `k.janssens@dentaflow.be` | Ghent Station (`GNT-03`) |

> The sign-in screen also includes a **Reset sample data** action to restore the workspace back to its initial clinical seed dataset.

### Recommended Production Authentication Setup

To deploy Dentaflow in a regulated healthcare environment with verified identities and Role-Based Access Control (RBAC):

1. **Identity Provider (IdP):** Integrate **Firebase Authentication** (Email/Password + Google/Microsoft SSO) or an enterprise **OIDC / SAML 2.0** provider (e.g. Entra ID, Okta, Auth0).
2. **Custom Claims / RBAC Matrix:** Assign clinic access and role claims on the server token (`{ role, clinicIds }`):

| Capability | Lead Dental Nurse | Radiation Officer | Quality Lead | Clinic Manager |
| :--- | :---: | :---: | :---: | :---: |
| Verify daily checklist items | Yes | Yes | Yes | Yes |
| Sign off Sterilisation / Emergency audits | Own Shift | — | All Shifts | All Shifts |
| Sign off Radiation & CBCT audits | — | Yes | Yes | View Only |
| Log safety incidents | Yes | Yes | Yes | Yes |
| Create / close CAPA actions | Create | Own Category | Full | Full |
| Add/remove protocol template items | — | Radiation | Full | Full |
| Export audit CSV & compliance reports | — | Yes | Yes | Yes |

3. **Server-Side Token Verification:** Verify ID tokens / session cookies in Express middleware before permitting mutating API requests, and enforce `clinic_id` scoping so staff only access authorised sites.
4. **Session & Audit Security:** Enforce short-lived access tokens, MFA for `Quality Lead` and `Clinic Manager` roles, and automatic idle sign-out on shared sterilisation-room tablets.

---

## API Reference & Purposes

Dentaflow runs an Express backend (`server.ts`) that serves the Vite frontend alongside two server-side media endpoints. Private API keys (`GEMINI_API_KEY`) stay strictly server-side.

### `POST /api/tts`

**Purpose:** Generates studio-grade neural voiceover narration (`audio/wav`, 24kHz mono 16-bit) using **Gemini TTS** (`gemini-3.8-flash-lite-tts` via `@google/genai` on `v1beta`) to power the live Client Demo presenter mode. Includes in-memory SHA-256 caching (up to 60 clips) so repeated playback is instantaneous and avoids redundant quota usage.

- **Request Body (`application/json`):**
  ```json
  {
    "text": "Welcome to Dentaflow — a unified clinical quality and compliance platform.",
    "voice": "Kore",
    "style": "Warm, articulate executive product presenter for a healthcare SaaS client demo"
  }
  ```
  - `text` *(required, string, max 1500 chars)* — Narration transcript.
  - `voice` *(optional, enum)* — One of `Kore` (default), `Puck`, `Charon`, `Fenrir`, `Zephyr`.
  - `style` *(optional, string, max 120 chars)* — Delivery direction passed via `speech_metadata`.

- **Success Response (`200 OK`):**
  ```json
  {
    "mimeType": "audio/wav",
    "data": "<base64-encoded WAV>",
    "cached": false
  }
  ```

- **Error Responses:**
  - `400 Bad Request` — Missing text or length > 1500 characters.
  - `403 Forbidden` — Invalid or unauthorized `GEMINI_API_KEY`.
  - `429 Too Many Requests` — Rate limit / quota reached.
  - `502 Bad Gateway` — Model returned empty audio payload.
  - `503 Service Unavailable` — `GEMINI_API_KEY` is not configured in the server environment.

---

### `POST /api/export-mp4`

**Purpose:** Encodes a downloadable **1280×720 HD H.264 + AAC `.mp4` presentation video** covering all client demo chapters using server-side **FFmpeg**. When `includeAudio` is `true`, each slide's narration is synthesised via `gemini-3.8-flash-lite-tts`, its exact WAV duration is parsed dynamically from the RIFF header, and the video segment duration is matched seamlessly with fade transitions and `+faststart` streaming optimization.

- **Request Body (`application/json`, max 25 MB):**
  ```json
  {
    "voice": "Kore",
    "includeAudio": true,
    "slides": [
      {
        "id": "welcome",
        "imageDataUrl": "data:image/jpeg;base64,...",
        "narration": "Welcome to Dentaflow...",
        "durationSec": 13
      }
    ]
  }
  ```
  - `slides` *(required, array, 1–15 items)* — Rendered slide frames (`image/jpeg` or `image/png` data URLs), narration text, and fallback duration in seconds.
  - `voice` *(optional, string)* — Presenter voice ID (same allowlist as `/api/tts`).
  - `includeAudio` *(boolean)* — If `true`, muxes Gemini AI voiceover; if `false`, generates a silent AAC track with embedded slide captions.

- **Success Response (`200 OK`):**
  - `Content-Type: video/mp4`
  - `Content-Disposition: attachment; filename="dentaflow-client-demo.mp4"`
  - Binary H.264 (`yuv420p`, 24fps) + AAC (`44.1kHz` stereo) MP4 payload.

- **Error Responses:**
  - `400 Bad Request` — Invalid slide count or malformed base64 image data URL.
  - `503 Service Unavailable` — `includeAudio: true` requested without `GEMINI_API_KEY`.
  - `500 Internal Server Error` — FFmpeg encoding failure (temporary files are always cleaned up).

---

## Database Design & ER Diagram

### Current Runtime Persistence

In the current standalone workspace, all operational state is persisted client-side in `localStorage` under the key `dentaflow_state_v1` (managed by `src/store/useDentaflowStore.ts`). This allows zero-setup offline evaluation while preserving checklist checks, custom rows, notes, sign-offs, incidents, actions, active clinic/shift, and theme preferences across page reloads.

### Recommended Production Relational Schema (ER Diagram)

For multi-clinic production deployment (PostgreSQL / Cloud SQL / Firestore equivalent), the domain maps cleanly to the following normalised schema:

```mermaid
erDiagram
    CLINICS ||--o{ STAFF_MEMBERS : "default clinic"
    CLINICS ||--o{ CHECKLIST_TEMPLATES : "configures"
    CLINICS ||--o{ AUDIT_SIGNOFFS : "records"
    CLINICS ||--o{ INCIDENTS : "reports"
    CLINICS ||--o{ CORRECTIVE_ACTIONS : "tracks"

    CHECKLIST_TEMPLATES ||--o{ CHECKLIST_ITEMS : "contains"
    CHECKLIST_TEMPLATES ||--o{ AUDIT_SIGNOFFS : "signed off for"

    STAFF_MEMBERS ||--o{ CHECKLIST_ITEMS : "verifies"
    STAFF_MEMBERS ||--o{ AUDIT_SIGNOFFS : "signs"
    STAFF_MEMBERS ||--o{ INCIDENTS : "reports"
    STAFF_MEMBERS ||--o{ CORRECTIVE_ACTIONS : "owns"

    CHECKLIST_ITEMS |o--o{ INCIDENTS : "escalates to"
    INCIDENTS |o--o{ CORRECTIVE_ACTIONS : "spawns"

    CLINICS {
        uuid id PK
        varchar code UK "e.g. BRU-01"
        varchar name
        varchar city
        int chair_count
        jsonb autoclaves
        timestamptz created_at
    }

    STAFF_MEMBERS {
        uuid id PK
        uuid default_clinic_id FK
        varchar full_name
        varchar role "Quality Lead | Nurse | RPO | Manager"
        varchar email UK
        varchar initials
        boolean is_active
        timestamptz created_at
    }

    CHECKLIST_TEMPLATES {
        uuid id PK
        uuid clinic_id FK
        varchar category_slug "sterilisation | radiation | emergency"
        varchar label
        text description
        varchar frequency "Every shift | Daily morning"
        boolean is_active
    }

    CHECKLIST_ITEMS {
        uuid id PK
        uuid template_id FK
        uuid verified_by_id FK
        date audit_date
        varchar shift "Morning Shift | Afternoon Shift"
        varchar code "e.g. CHK-01"
        text title
        text detail
        varchar status "passed | pending | flagged"
        text notes
        timestamptz verified_at
    }

    AUDIT_SIGNOFFS {
        uuid id PK
        uuid clinic_id FK
        uuid template_id FK
        uuid signed_by_id FK
        date audit_date
        varchar shift
        int passed_count
        int flagged_count
        int total_count
        text notes
        timestamptz signed_at
    }

    INCIDENTS {
        uuid id PK
        varchar code UK "e.g. INC-2026-041"
        uuid clinic_id FK
        uuid reported_by_id FK
        uuid source_item_id FK "nullable"
        varchar title
        varchar category
        varchar severity "Low | Medium | High | Critical"
        varchar status "Open | Investigating | Resolved"
        varchar equipment_ref
        text description
        timestamptz reported_at
    }

    CORRECTIVE_ACTIONS {
        uuid id PK
        varchar code UK "e.g. CAPA-114"
        uuid clinic_id FK
        uuid owner_id FK
        uuid incident_id FK "nullable"
        varchar title
        text description
        date due_date
        varchar priority "Low | Medium | High | Urgent"
        varchar status "Open | In Progress | Completed"
        timestamptz updated_at
    }
```

### Indexing & Compliance Notes

- Composite index on `CHECKLIST_ITEMS (template_id, audit_date, shift)` for instant shift loading.
- Composite index on `AUDIT_SIGNOFFS (clinic_id, audit_date DESC)` for regulatory register queries.
- Index on `INCIDENTS (clinic_id, status, severity)` and `CORRECTIVE_ACTIONS (status, due_date)` for dashboard queues.
- Treat `AUDIT_SIGNOFFS` as append-only (disable hard deletes; record amendments as linked records) to preserve legal audit traceability.

---

## Client Demo Presentation & MP4 Export

Click **Client Demo** in the top navigation bar to launch the automated 9-chapter guided presentation directly inside the live application:

1. **Overview** — Top shell, clinic site selector, and shift indicator
2. **Verification** — Live checkbox verification (`60%` → `100%`) and note attachment
3. **Protocols** — Switching across Sterilisation, Radiation & CBCT, and Emergency Readiness
4. **Sign-Off** — Digital audit signature and confirmation banner
5. **Dashboard** — Computed KPIs and protocol readiness overview
6. **Multi-Site** — Live switching to Antwerp North (`ANT-02`) and Afternoon Shift
7. **Incidents** — Severity filters, equipment traceability, and CAPA escalation
8. **Actions** — CAPA ownership, due dates, priorities, and lifecycle tracking
9. **Reports** — Recharts compliance analytics, CSV export, and dark mode preview

Choose **AI Voice** (Gemini TTS), **Browser Voice** (Web Speech API), or **Mute**, and click **Download MP4** at any time to encode and save a shareable `1280×720` H.264 `.mp4` presentation file directly to your device.

---

## Architecture & Project Structure

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4 (custom Stitch design tokens in `src/index.css`), Recharts
- **Typography:** `Space Grotesk` (headings), `Instrument Sans` (body & controls), `Space Mono` (codes, timestamps, tabular numerals), Material Symbols Outlined
- **Backend:** Express (`server.ts`), `@google/genai` (Gemini TTS on `v1beta`), FFmpeg (`libx264` + `aac`)

```text
├── server.ts                          # Express server, Vite dev middleware, /api/tts & /api/export-mp4
├── index.html                         # HTML shell, metadata, Google Fonts & Material Symbols
├── src/
│   ├── App.tsx                        # Route orchestration & demo snapshot baseline
│   ├── index.css                      # Tailwind v4 @theme design tokens (light & dark palettes)
│   ├── types/dentaflow.ts             # Domain TypeScript interfaces
│   ├── data/
│   │   ├── seedData.ts                # Multi-clinic seed data & weekly compliance dataset
│   │   └── demoScript.ts              # 9-chapter client demo script & choreography events
│   ├── store/useDentaflowStore.ts     # localStorage-backed state & action hooks
│   ├── utils/renderDemoVideo.ts       # 1280x720 HD canvas slide renderer for MP4 export
│   └── components/
│       ├── AppShell.tsx               # Persistent top navigation, clinic/shift switcher, theme & demo launcher
│       ├── SecureLoginView.tsx        # Clinic role sign-in & session reset view
│       ├── QualityChecklistModule.tsx # Core verification checklist, notes, flagging & audit sign-off
│       ├── OperationalDashboard.tsx   # KPI cards, readiness bars, clinic network & urgent queues
│       ├── IncidentReporting.tsx      # Incident filter toolbar, logging modal & CAPA escalation
│       ├── ActionManagement.tsx       # CAPA management table, filters & creation modal
│       ├── ReportingOverview.tsx      # Recharts analytics, audit register, CSV export & print view
│       └── DemoPresentationPlayer.tsx # Floating presenter controls, spotlight, cursor & MP4 modal
└── docs/screenshots/                  # Vector UI screenshots referenced in this README
```

---

## Getting Started & Environment Variables

### Prerequisites

- **Node.js** `>= 20` (tested on `v22`)
- **FFmpeg** with `libx264` and `aac` encoders (required for `/api/export-mp4`)

### Environment Variables (`.env`)

Copy `.env.example` to `.env` and configure:

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `GEMINI_API_KEY` | For AI Voice / Narrated MP4 | Server-side key for Gemini TTS (`gemini-3.8-flash-lite-tts`). Never exposed to the browser. |
| `APP_URL` | Optional | Public hosted URL of the applet (injected automatically in AI Studio). |
| `PORT` | Optional | Server port (defaults to `3000`). |

### Commands

```bash
# Install dependencies
npm install

# Run full-stack development server (Express + Vite middleware on port 3000)
npm run dev

# Type-check TypeScript
npm run lint

# Build production frontend bundle
npm run build

# Start production server (serves dist/ + /api/* routes)
NODE_ENV=production npm start
```

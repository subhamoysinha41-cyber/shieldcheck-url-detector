# Project Plan

**Status**: Approved
**Created**: 2026-12-13
**Mode**: NEW

---

## 1. Project Overview

**Goal**: Build a real-time phishing and malicious URL detector with a polished web interface and an Azure Functions API that combines explainable URL rules, Python feature extraction, and a demo ML likelihood signal.

**App Type**: SPA + API

**API Login**: No

**Mode**: NEW

**Deployment Plan**: No deployment plan found

---

## 2. Backend - Azure Functions

| Component | Technology |
|-----------|------------|
| **Language** | Python |
| **Runtime** | CPython |
| **Framework** | Azure Functions |
| **Package Manager** | pip |
| **Test Runner** | unittest |
| **Mocking Library** | unittest.mock |
| **Test Command** | python -m unittest discover |
| **Orchestration** | docker-compose |

The API will normalize and validate submitted URLs, evaluate well-defined risk signals, and return a consistent result. A Python data and feature extractor will also accept raw URL text and extract lexical, host-based, and content-based signals without fetching the destination. An explainable Naive Bayes model will return an independent suspicious-likelihood estimate and top contributing URL tokens; its bundled synthetic corpus is for hackathon demonstration only. Analysis may use local checks such as suspicious hostname patterns, unusual schemes or ports, URL-encoding anomalies, IP-literal hosts, and an optional external reputation-provider integration. External-provider failures must degrade to local analysis rather than failing the whole scan.

---

## 3. Frontend - Web App

| Component | Technology |
|-----------|------------|
| **Language** | TypeScript |
| **Framework** | React + Vite |
| **Package Manager** | npm |
| **Test Runner** | vitest |
| **Mocking Library** | vi.mock |
| **Test Command** | npm test |

The frontend will provide a URL-analysis form, a readable risk verdict, supporting findings, a methodology view, and a live API health/status view. It is also a responsive, installable PWA: after an initial online visit, the service worker caches the app shell and static assets, while on-device URL structure checks remain available without a connection or API. Offline checks inspect URL text only and do not claim reputation or ML results. A GitHub Actions workflow can publish the static frontend to GitHub Pages; the Python API still requires separate hosting.

---

## 4. Services Required

| Azure Service | Role in App | Environment Variable | Default Value (Local) | Classification |
|---------------|-------------|----------------------|-----------------------|----------------|
| Blob Storage | Azure Functions `AzureWebJobsStorage`; reserved for future scan artifacts or reports | `STORAGE_CONNECTION_STRING` | `UseDevelopmentStorage=true` | Essential |

---

## 5. Prerequisites

### Run

| Tool | Service(s) | Installed | Version |
|------|------------|-----------|---------|
| Node.js | url-detector-web | ✅ | v26.5.1 |
| npm | url-detector-web | ✅ | 11.17.0 |
| Python 3.11+ compatible interpreter | url-detector-api | ❓ | CPython 3.15.2 detected; Azure Functions compatibility unconfirmed |
| pip | url-detector-api | ❓ | pip 26.2.2 detected with CPython 3.15.2 |
| Azure Functions Core Tools | url-detector-api | ✅ | 4.16.0 |

### Debug

| Tool | Service(s) | Installed | Version |
|------|------------|-----------|---------|
| Docker | Blob Storage emulator dependencies | ❓ | Docker CLI and Compose v5.5.0 detected; engine is not ready |
| Docker Compose | Blob Storage emulator dependencies | ✅ | v5.5.0 |
| Chrome | url-detector-web | ✅ | Installed |
| `ms-azuretools.vscode-azurefunctions` | url-detector-api | ❓ | Extension not found by filesystem scan |
| `ms-python.python` | url-detector-api | ❓ | Extension not found by filesystem scan |
| `ms-python.debugpy` | url-detector-api | ❓ | Extension not found by filesystem scan |

Double-check all ❓ tools and compatible Azure Functions Python versions before running or debugging the project.

---

## 6. Design System & UI

**Component Library**: Fluent UI v9
**Style Direction**: Security-console interface with a calm blue foundation, high-contrast verdict states, restrained elevation, and scan results arranged for fast scanning.
**Typography**: Segoe UI Variable, Segoe UI, system-ui

### Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | `#155EEF` | Primary scan and navigation actions, active elements |
| `accent`  | `#0E7490` | Supporting analysis accents and links |
| `surface` | `#F5F8FC` | Page and panel backgrounds |
| `text`    | `#172033` | Headlines and findings |
| `muted`   | `#667085` | Captions, timestamps, and helper text |
| `border`  | `#D8E1EC` | Dividers and input borders |

### Pages

| Page | Route | Purpose | Layout |
|------|-------|---------|--------|
| URL Analyzer | `/` | Accept a URL, run an API or on-device scan, and show its verdict and evidence | responsive layout; mobile bottom navigation; header connectivity state |
| Detection Method | `/methodology` | Explain the checks used and show the current rule configuration | header, nav, main, table, footer |
| API Status | `/status` | Show on-device availability, live API health, and reputation-provider health | responsive header, navigation, service list, footer |

### Sample Content

URL Analyzer — scan samples:
| URL | Verdict | Score | Findings |
|-----|---------|-------|----------|
| `https://paypa1-support.example/login` | Critical | 96 | Brand impersonation; 1-letter domain substitution |
| `https://secure-example.com/account/sign-in` | Low | 18 | HTTPS present; known test domain |
| `http://10.20.30.40/verify` | High | 81 | Plain HTTP; IP-literal host |

URL Analyzer — form: URL `https://paypa1-support.example/login`

Detection Method — rule configuration:
| Rule | Signal | Weight |
|------|--------|--------|
| Brand impersonation | Domain resembles a trusted brand | +45 |
| IP-literal host | Host is an IP address instead of DNS | +35 |
| Plain HTTP | Credentials page is not encrypted | +20 |
| URL shortener | Destination cannot be verified locally | +15 |

API Status — service records:
| Service | State | Detail |
|---------|-------|--------|
| On-device URL checks | Operational | URL structure checks run in the browser without opening the destination |
| URL Analysis API | Operational or Unavailable | Live `/api/health` status; unavailable when offline or unconfigured |
| Reputation provider | Operational or Unavailable | Optional external lookup status |

---

## 7. Project Structure

```
project-root/
├── .azure/
│   └── project-plan.md
├── package.json
├── services/
│   ├── url-detector-api/
│   │   ├── host.json
│   │   ├── local.settings.json
│   │   ├── requirements.txt
│   │   ├── function_app.py
│   │   ├── src/
│   │   │   ├── functions/
│   │   │   │   ├── analyze_url.py
│   │   │   │   ├── features.py
│   │   │   │   └── health.py
│   │   │   ├── services/
│   │   │   │   ├── feature_extractor.py
│   │   │   │   ├── url_ml_model.py
│   │   │   │   ├── url_analyzer.py
│   │   │   │   └── reputation_provider.py
│   │   │   ├── data/
│   │   │   │   └── url_training_data.csv
│   │   │   └── models/
│   │   │       └── analysis.py
│   │   ├── scripts/
│   │   │   └── evaluate_url_model.py
│   │   └── tests/
│   │       ├── test_url_analyzer.py
│   │       ├── test_url_ml_model.py
│   │       ├── test_feature_extractor.py
│   │       ├── test_features_route.py
│   │       └── test_analyze_url.py
│   └── url-detector-web/
│       ├── package.json
│       ├── vite.config.ts
│       └── src/
│           ├── api/client.ts
│           ├── components/
│           ├── pages/
│           └── test/
└── docker-compose.yml
```

---

## 8. Route Definitions

| # | Method | Path | Description | Request Body | Response Body | Status Codes |
|---|--------|------|-------------|--------------|---------------|--------------|
| 1 | POST | `/api/analyze` | Normalize and analyze a submitted URL | `{ "url": "https://..." }` | `{ "url", "verdict", "score", "findings", "providerStatus", "features", "mlPrediction" }` | 200, 422, 503 |
| 2 | POST | `/api/features` | Extract URL-string signals without fetching the destination | `{ "url": "raw URL text" }` | `{ "lexical", "host_based", "content_based" }` | 200, 422 |
| 3 | GET | `/api/health` | Report API and optional provider health | — | `{ "status", "services" }` | 200, 503 |

---

## 9. Next Steps

1. Run **azure-project-scaffold** to execute this plan
2. Run **azure-project-integrate** to wire the frontend to live data and smoke-test the backend
3. Run **azure-debug-plan** → **azure-debug-generate** for Docker emulators and VS Code debugging
4. Run the **azure-deploy** agent when ready

# ShieldCheck URL Protection

ShieldCheck is a mobile-friendly URL analysis demo. Its static frontend can be deployed to GitHub Pages and installed as a progressive web app. After the first online visit, the app shell is cached for offline use and performs basic URL-structure checks on-device. It never opens the submitted URL.

## GitHub Pages

The `Deploy ShieldCheck to GitHub Pages` workflow builds and tests the frontend on pushes to `main`. For this repository, the public site URL is:

`https://subhamoysinha41-cyber.github.io/shieldcheck-url-detector/`

In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions** if it is not already enabled. The workflow publishes only `services/url-detector-web/dist`.

## Render deployment

The root `render.yaml` defines a Render Blueprint for both services: a Python API and a static frontend. In Render, choose **New → Blueprint**, connect this repository, and deploy the blueprint. The frontend build receives the API hostname automatically, and the API health check is configured at `/api/health`.

The API allows cross-origin requests because it is a public, unauthenticated demo. Add authentication or rate limiting before using it for production traffic. Optional reputation checks require `REPUTATION_PROVIDER_URL` and, if needed, `REPUTATION_PROVIDER_API_KEY`; without them URL analysis and the experimental model still run. The API can also continue to run on Azure Functions.

## Local frontend

From `services/url-detector-web`:

```powershell
npm ci
npm test
npm run build
npm run dev
```

Without an API connection, the frontend shows demo samples and uses on-device URL checks when requested. GitHub Pages hosts only the frontend; use the Render Blueprint above to deploy both services together.

Offline checks are heuristic, not reputation lookups or ML predictions, and do not guarantee that a URL is safe.

# ShieldCheck URL Protection

ShieldCheck is a mobile-friendly URL analysis demo. Its static frontend can be deployed to GitHub Pages and installed as a progressive web app. After the first online visit, the app shell is cached for offline use and performs basic URL-structure checks on-device. It never opens the submitted URL.

## GitHub Pages

The `Deploy ShieldCheck to GitHub Pages` workflow builds and tests the frontend on pushes to `main`. For this repository, the public site URL is:

`https://subhamoysinha41-cyber.github.io/shieldcheck-url-detector/`

In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions** if it is not already enabled. The workflow publishes only `services/url-detector-web/dist`.

## Local frontend

From `services/url-detector-web`:

```powershell
npm ci
npm test
npm run build
npm run dev
```

Without an API connection, the frontend shows demo samples and uses on-device URL checks when requested. The Azure Functions API and Python model are not hosted by GitHub Pages; configure `VITE_API_BASE_URL` only when deploying the API separately.

Offline checks are heuristic, not reputation lookups or ML predictions, and do not guarantee that a URL is safe.

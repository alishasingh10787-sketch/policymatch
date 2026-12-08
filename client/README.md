# PolicyMatch client

React + Vite frontend for PolicyMatch.

## Live

- **App:** https://policymatch-ten.vercel.app/
- **API:** https://policymatch-7p9x.onrender.com

## Local development

```bash
# from repo root
npm install
npm run dev:client
```

App: http://localhost:5173  

In local dev, Vite proxies `/api` to `http://localhost:3000`. For a remote API, set in `client/.env`:

```env
VITE_API_URL=https://policymatch-7p9x.onrender.com
```

## Vercel

Set `VITE_API_URL=https://policymatch-7p9x.onrender.com` (Production + Preview), then redeploy so the value is baked into the build.

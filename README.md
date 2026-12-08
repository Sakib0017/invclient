# ICT Inventory client

React + Vite + Tailwind front end for the ICT Asset Inventory & Service Desk.
This folder is **its own Vercel project** and talks to the separately deployed
API in `../server`.

## Local development

```bash
npm install
npm run dev        # http://localhost:5173
```

Vite proxies `/api` to `http://localhost:5000`, so run the API at the same time
(from the repository root: `npm run dev`).

## Environment variables

| Name | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Production | Full API base URL including `/api` |
| `VITE_API_PROXY` | No | Local proxy target, defaults to `http://localhost:5000` |

Copy `.env.example` to `.env` only when you want to override the defaults.

## Deploy to Vercel (client project)

1. Import the repository in Vercel.
2. **Root Directory**:
   - If this `client/` folder is its own Git repository (`invclient`): leave it **empty**.
   - If you are deploying the original monorepo: set it to `client`.
3. Framework preset: **Vite**. Build command `npm run build`, output `dist`
   (already defined in `client/vercel.json`).
4. Add `VITE_API_URL` with the deployed API URL, for example
   `https://ict-inventory-api.vercel.app/api`.
5. Deploy. `vercel.json` rewrites every non-file route to `index.html` so the
   React Router pages work on direct visits and refreshes.

The API project must be deployed first so you know its URL.

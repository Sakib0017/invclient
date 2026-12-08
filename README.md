# ICT Inventory client

React + Vite + Tailwind front end for the ICT Asset Inventory & Service Desk.
This folder is **its own Vercel project** (Git repo `Sakib0017/invclient`) and
talks to the separately deployed API in `../Invserver`.

See `../VERCEL_DEPLOY.md` for the complete two-project deployment walkthrough.

## Local development

```bash
npm install
npm run dev        # http://localhost:5173
```

Vite proxies `/api` to `http://localhost:5000`. Start the API too:

```bash
cd ../Invserver
npm install
npm run dev
```

## Environment variables

| Name | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Production | Full API base URL including `/api` |
| `VITE_API_PROXY` | No | Local proxy target, defaults to `http://localhost:5000` |

Copy `.env.example` to `.env` only when you want to override the defaults.
`VITE_API_URL` is embedded at **build time**, so redeploy after changing it.

## Deploy to Vercel

1. Import `Sakib0017/invclient` in Vercel.
2. **Root Directory:** leave it **empty** — the repository root is this folder.
3. Framework preset: **Vite**. Build command `npm run build`, output `dist`
   (already defined in `vercel.json`).
4. Add `VITE_API_URL` with the deployed API URL, for example
   `https://your-api.vercel.app/api`.
5. Deploy.

`vercel.json` rewrites every non-file route to `index.html`, so React Router
pages work on direct visits and refreshes.

The API project must be deployed first so you know its URL.

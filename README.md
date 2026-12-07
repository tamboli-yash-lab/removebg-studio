# RemoveBG Studio

Free, 100% client-side AI background remover with a precision **Keep & Erase Brush**, built with Vite, React, Tailwind CSS, Lucide Icons, and `@imgly/background-removal`. Part of the **Get Your Poster Made** ecosystem.

## Features

- **100% Private Browser AI**: Runs `@imgly/background-removal` locally via WebAssembly/ONNX—images never leave the user's device.
- **Precision Keep & Erase Brush**: Dual-layer HTML5 canvas editor to restore accidentally cut-out objects (`Keep`) or clean up leftover background (`Erase`), with live brush cursor ring, `5px–120px` sizing, 20-step Undo/Redo, Zoom Fit/100%, Hold-to-Compare, and Before/After Split View.
- **Full-Resolution Export**: Zero-watermark PNG export with Transparent, Pure White, Studio Black, Soft Blue (ID/Passport), or custom background colors.
- **Keyboard Accessible**: `Ctrl/Cmd + V` to paste images anywhere, `[` / `]` to resize brush, `Ctrl/Cmd + Z` to undo, and full ARIA/Tab support.
- **Per-IP Daily Limit & Promo Unlock**: Serverless `/api/gate.js` backed by Upstash Redis (5 free downloads/day per IP, or 24-hour unlimited pass via promo code).

## Local Development

```bash
npm install
npm run dev
```

> **Note:** When running `npm run dev` without Vercel CLI (`vercel dev`), `/api/gate` is not served by Vite, so the frontend gracefully falls back to allowing downloads locally. To test `/api/gate.js` locally, run `vercel dev`.

## Environment Variables (Vercel / Production)

Configure these environment variables in your Vercel project settings:

| Variable | Description | Default / Example |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST API endpoint | `https://your-db.upstash.io` |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST API bearer token | `AX...` |
| `PROMO_CODES` | Comma-separated list of valid 24h unlimited pass codes (case-insensitive) | `POSTER24,INSTA50` |

If `UPSTASH_REDIS_REST_URL` is not set, `/api/gate.js` automatically runs in graceful fallback mode so initial deployments work without crashing.

## Deployment

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Add the environment variables above (optional for initial preview).
4. Deploy—`vercel.json` handles SPA routing while preserving `/api/*` routes.

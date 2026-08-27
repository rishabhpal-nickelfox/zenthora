# Deploying to Vercel (no backend)

This build runs entirely in the browser. `MockBackendInterceptor` answers every API call
from a local demo dataset, so you can sign in and click through the whole portal without
the EPS backend running.

## 1. Push the repo to Git

Vercel deploys from GitHub/GitLab/Bitbucket. The repo currently has no git history:

```bash
git init
git add .
git commit -m "Company portal with mock backend for Vercel"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

`.gitignore` already excludes `/FE` (the build output). The local `.tgz` dependencies under
`eps/` and `jsdefender/` are **not** ignored and must be committed — `npm ci` needs them.

## 2. Create the Vercel project

1. vercel.com → **Add New → Project** → import the repo.
2. Framework Preset: **Other** (`vercel.json` supplies the rest).
3. Leave Build Command / Output Directory blank — `vercel.json` sets
   `npm run vercel-build` and `dist/vercel`.
4. Deploy.

Or from the CLI:

```bash
npm i -g vercel
vercel          # preview
vercel --prod   # production
```

## 3. Which portal gets deployed

`build/vercel-build.js` reads the `PORTAL` environment variable:

| PORTAL            | Result                                    |
| ----------------- | ----------------------------------------- |
| unset (default)   | `company-portal` — the admin portal        |
| `customer-portal` | the customer-facing portal                |

To deploy both, create **two Vercel projects** from the same repo and set
`PORTAL=customer-portal` (Settings → Environment Variables) on the second one. They must be
separate projects: both portals serve their routes from `/`, so they cannot share an origin.

## 4. Signing in

Any non-empty username and password is accepted. `demo@zenthora.com` / `demo1234` is the
one shown throughout the demo data.

After signing in you pick a role, and the role decides what the portal shows:

| Role                     | Scope                                                          |
| ------------------------ | -------------------------------------------------------------- |
| System Administrator     | everything — Platforms, Companies, all audit and error screens |
| Company Administrator    | one company — Company Settings, its users, sales, transactions |

## 5. Turning the backend back on

Everything is behind one flag in `projects/common/src/assets/config.json`:

```json
{
  "apiUrls": ["https://api.your-domain.com/api"],
  "recaptchaEnabled": true,
  "usePortalPrefix": false,
  "mockBackend": false
}
```

- `mockBackend: false` — the interceptor passes every request straight through and
  `apiUrls` is resolved normally (the backend must share a root domain with the frontend).
- `recaptchaEnabled` — off for the demo because the reCAPTCHA site key is bound to the
  real domains and would reject `*.vercel.app`.
- `usePortalPrefix` — must stay `false` on a single-origin deploy. When `true` the app
  prefixes links with `/company-portal`, which only works behind the multi-host
  `server.js` router, not on Vercel.

No other file needs to change to point the build at a real backend.

## Notes

- The Vercel build skips `webpack.partial.js`. It adds PreEmptive JSDefender obfuscation,
  which needs a licence server and buys nothing for a demo build. Local
  `npm run build-company-portal` still uses it.
- Writes (save, create, enable/disable) return success but are not persisted — reload and
  the demo dataset is back. The selected role and signed-in email live in `localStorage`.
- Mock data lives in `projects/common/src/lib/mock/mock-backend.data.ts`; the route table
  is in `mock-backend.interceptor.ts`. Add a route there to flesh out any screen.

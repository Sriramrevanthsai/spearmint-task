# AI Product Recommender (Token-Optimized)

A small **Vite + React** app that recommends products using a **token-optimized** pipeline:

- Products are stored locally in `src/data/products.json`
- The app filters locally to find the **topK candidates**
- It calls the model **only once** and **only sends those topK candidates**
- It caches results in `localStorage` so repeated queries don’t hit OpenAI again

---

## Try it

```bash
npm install
npm run dev
```

Then open the URL shown in the terminal.

---

## How token optimization works

### 1) Normalize user intent (local)
File: `src/hooks/useRecommendations.js`

The query is normalized into:
- `category` (Phone / Laptop / Audio)
- `budgetMax`
- `needs` (gaming / camera / battery)
- optional `preferBrand`

### 2) Cache check (localStorage)
File: `src/utils/cache.js`

A cache key is generated from the user query + normalized intent.
If present and not expired → the app returns cached JSON immediately.

### 3) Local filtering + scoring
File: `src/utils/filterProducts.js`

- Filters by category + budget
- Scores candidates based on needs (gaming/camera/battery) + rating
- Keeps only **topK=4** candidates

### 4) Single OpenAI call with ONLY top candidates
File: `src/utils/promptBuilder.js`

The prompt includes a **candidate list of topK products only**.

OpenAI call is made once per uncached user query.

---

## OpenAI API (what’s currently in the repo)

### Current behavior
File: `src/utils/api.js`

The code currently calls OpenAI **directly from the browser**.
That requires `VITE_OPENAI_API_KEY` and it is **NOT safe** for a real production deployment.

### Vercel best practice (recommended)
Move the OpenAI call to a **server-side endpoint** (Vercel Functions / API route). Then:
- React app calls `POST /api/recommend`
- The serverless function reads `OPENAI_API_KEY` (secret)
- The serverless function calls OpenAI and returns JSON

This prevents leaking your API key to users.

---

## What you must set on Vercel

### If you keep current (browser) implementation (demo only)
Set a Vite client env var:
- `VITE_OPENAI_API_KEY`

⚠️ This exposes the key in the browser bundle (not recommended for production).

### Recommended approach
Set a server-only secret:
- `OPENAI_API_KEY`

And add a serverless function `api/recommend`.

---

## Where to change code for the secure approach

1. Update the recommendation hook to call your endpoint:
   - `src/hooks/useRecommendations.js`
   - replace the direct call to `src/utils/api.js`
   - use `fetch('/api/recommend', ...)`

2. Remove/stop using:
   - `src/utils/api.js` (browser-side OpenAI call)

3. Add a Vercel serverless function:
   - `api/recommend.js`
   - it should accept `{ userQuery, normalized, candidates }`
   - it should run the same prompt logic (reuse `src/utils/promptBuilder.js` by copying or duplicating)
   - return the JSON the UI expects

---

## File map (quick reference)

- `src/data/products.json` → local product database
- `src/utils/filterProducts.js` → local topK candidates selection
- `src/utils/promptBuilder.js` → prompt builder (includes ONLY topK)
- `src/utils/cache.js` → localStorage TTL cache
- `src/hooks/useRecommendations.js` → pipeline controller (normalize → cache → local filter → single GPT call)
- `src/components/*` → modern UI (cards, skeleton, voice search, dark mode)

---

## Deployment checklist

1. Run locally: `npm run build` (should succeed)
2. Vercel: ensure correct environment variables are set
3. For production security: implement `/api/recommend` (server-side OpenAI call)


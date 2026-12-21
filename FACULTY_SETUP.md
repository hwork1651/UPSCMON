For v16.0, start with DEPLOYMENT.md. The optional self-hosted gateway is separate from Apps Script search.

# Faculty gateway activation
1. Create a Google Apps Script project at https://script.google.com. Paste backend/Code.gs.
2. In Project Settings > Script properties set MASTER_AI_KEY to your existing Gemini key (never commit it). Set ADMIN_TOKEN to a random secret if using the admin endpoint.
3. Deploy as Web app, execute as Me, access Anyone (if allowed). Copy the /exec URL.
4. Set window.UPSCMON_AI_PROXY in ai-config.js to that URL. Run python refresh_hashes.py and upload the app files together.
5. Test from a normal user on a second device. Google Search grounding depends on model/key availability. Apps Script CORS and live API are untested. The public prototype is unauthenticated and capped at 100 requests/day; add server-side authentication and budget controls before public production. The existing browser key is not automatically transferred. Do not expose it. No guaranteed answer during outages or quota exhaustion.

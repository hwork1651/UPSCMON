For v16.0, start with DEPLOYMENT.md. The optional self-hosted gateway is separate from Apps Script search.

# Google Apps Script setup (no Cloudflare)
1. Open https://script.google.com and create a project. Paste backend/Code.gs.
2. Project Settings > Script properties: add ADMIN_TOKEN with a long random secret.
3. Deploy > New deployment > Web app, execute as Me, access Anyone (if allowed). Copy /exec URL.
4. Paste URL in ai-config.js. Run python refresh_hashes.py before uploading the app files to GitHub in one commit.
5. In Developer Section enter a fresh Master API key, Save & Sync, and enter ADMIN_TOKEN when prompted. Then Test Master AI.
6. Test on a second device. No user key needed.

This prototype has a global 100-generation daily cap, but public generation requests are not authenticated. Do not use for unrestricted public production until server-side user authentication and budget controls are added. Apps Script browser CORS and live Google API access have not been verified. If CORS fails a different hosting architecture is required. Rotate previously exposed keys.

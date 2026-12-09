# UPSCMON v2.3 — deployment and verification

Replace the eight original PWA files together at the existing HTTPS GitHub Pages origin/path. Do not deploy version.json alone. Keep a backup. Build changes intentionally require reauthentication under the existing session policy. A packaged offline APK requires rebuilding its assets; a hosted WebView must use the same HTTPS URL and allow network access.

## Backend contract (backend source was not supplied)
The frontend uses the existing Google Apps Script /exec endpoint. All devices must use the same endpoint and repo scope. Set the developer admin token in Developer Console; never embed it in HTML. Backend must enforce admin authorization for feed_publish, permit public read-only feed_get for published content, and return {ok:true,events:[{msg:"JSON event string"}],now:epochMilliseconds}. Each event must preserve _scope, action, ts, IDs and full patch content. Retain events durably (including deletions), return oldest first, support since:0 or a complete snapshot and pagination if needed. The frontend currently expects the full event list for since:0. Do not expose private user data or credentials in the public feed. Existing legacy ntfy security/session transport is not a secure authoritative authentication system; migrate it to authenticated backend storage before production. The existing client-side developer session checks are UI guards, not server authentication.

PDF files need durable publicly readable or appropriately authenticated download URLs, correct application/pdf responses and CORS for the app origin. Existing Apps Script fetch_pdf fallback expects {ok:true,base64:"..."}; validate allowed URLs server-side. Do not use expiring temporary uploads as permanent newspaper storage. Configure identical endpoint and scope across devices. No native push service was supplied; foreground synchronization is not a guarantee of background OS notifications.

## Verification checklist (not executed on devices)
1. Deploy v2.3 and upgrade an installed v2.2 Android PWA; verify actual changed UI and version, offline reopening and unrelated repo caches intact.
2. Log in as developer, enter main app, return; log out and sign in as aspirant, confirm button absent.
3. Publish notification, delete it, publish paper and delete it; verify fresh Android session and existing session after reconnect. Test backend rejection and retry queue. Test OTA patch publish/rollback on both devices.
4. Open small and large PDFs, switch pages, close during load, test unavailable URL and download fallback.
5. Scan English, Hindi, Bengali, mixed-language and blurry photos; verify transcription against originals.
6. Verify AI Faculty starts silent and no voice selected; explicit voice choice still works.

Static JS syntax checked; no live backend, Android device, APK build or browser end-to-end test was available. Existing unrelated code was retained. Full backend durability, permissions, private storage and native push are not verified or implemented by this frontend-only patch.

# UPSCMON v25.9

For a non-commercial deployment from v25.8, publish the entire voice folder alongside index.html, sw.js, update-recovery.html and version.json. Keep the paths unchanged. The v25.6 Faculty backend works without redeployment. The bundled Code.gs also removes three unused server-side voice profiles if you update the server. No OTP changes.

In Settings select Priya or JARVIS and download the Hindi pack. The first download includes shared files. The second reuses them. Auto and Device only use the downloaded voice for Hindi. English and Bengali retain device and online options. Clear audio removes cached reply clips only. The app asks for persistent storage. Removing site data or changing device, browser or origin can require another download.

See voice/NOTICE.txt before publication. The voice datasets have non-commercial share-alike terms.

# UPSCMON v25.8

From v25.6 or v25.7 publish index.html, sw.js, version.json and update-recovery.html together. Keep the existing v25.6 Faculty backend and settings.

On Android tap the microphone and choose Gemini to record up to 45 seconds. Tap Finish Mic to send audio for transcription, check the text, then tap Search. Discard stops recording without sending. Live Talk sends each turn automatically after a pause or when you tap the orb. Gemini input needs a signed-in session, a model with WAV input support and one extra Faculty request per transcription. Audio is held in memory and excluded from the app’s playback cache. Browser mode uses the existing speech recognition service instead. Change input under AI Faculty Settings. Windows continues to use browser speech recognition.

# UPSCMON v25.6

Replace Code.gs in the existing AI Faculty Apps Script project with backend/Code.gs. Save and use Deploy → Manage deployments → Edit → New version → Deploy. Keep the existing URL, Script Properties, OTP and Study projects. Publish index.html, sw.js, version.json and update-recovery.html together at the GitHub Pages root.

On Android open the HTTPS site in Chrome. Choose Hindi or Hinglish for Hindi speech. Tap the mic and allow access if prompted. Wait for Listening, dictate one question, check the text and tap Search. A blocked permission requires enabling microphone access in Android and site settings. If browser speech recognition is unavailable, use keyboard dictation. Auto playback can use an installed voice if online speech is rejected. For persistent HTTP 400 check the deployed version and optional custom voice IDs.

# UPSCMON v25.5

From v25.4 publish index.html, sw.js, update-recovery.html and version.json together at the site root. The Faculty backend is unchanged from v25.4. For older installations also follow the backend instructions below and publish the current shell files.

Auto uses an installed matching voice first. If online speech is limited, Auto can continue with another installed voice in the same language. Online mode stays online only. With Auto-Speak off, Listen or Preview starts synthesis on demand.

Generated online clips for normal chat playback and previews are cached per account and chat in this browser for up to seven days, with a shared 48 MiB target. Storage is best effort and local to this browser profile. Clear audio removes the current account’s saved clips. Clear before signing out on a shared device. Live Talk clips are excluded from disk storage.

# UPSCMON v25.4 · Upgrade from v25.3

## 1. Update the existing AI Faculty web app

1. Open the **AI Faculty** Apps Script project used by your current Faculty URL. Back up its current Code.gs. Leave the OTP and Study projects unchanged.
2. Replace the contents of **Code.gs** with **backend/Code.gs** from this ZIP and save. Keep the existing Script Properties, including MASTER_AI_KEY. No new key is required if the existing key has text-to-speech access.
3. Choose **Deploy → Manage deployments → Edit → New version → Deploy**. Keep the same web app URL. The updated service identifies the requested profile in each voice response. Update it before publishing the web files.

## 2. Publish the web files

For an unchanged v25.3 installation, extract the ZIP and replace **index.html**, **sw.js**, **version.json** and **update-recovery.html** together in the existing GitHub Pages publishing folder. Keep all existing icons, manifests and ai-config.js in place. Do not publish the backend folder or private keys.

If your hosted ai-config.js, manifests or icons differ from the v25.3 ZIP, copy your deployed versions into the extracted folder first. Run **python refresh_hashes.py** from that folder and publish the resulting version.json with the other files. The worker verifies all eight web assets as one release. If a custom endpoint fails the contract check, retain your current deployment until you resolve that mismatch.

## 3. Check the voices

- Reopen the updated app, sign in if needed and open AI Faculty. Choose Hindi and **Online · Gemini**. Pick **Indian Female · Priya style** and press **Preview**. Repeat with **British Male · JARVIS style**. The online defaults are Leda and Charon. Warm Female uses Aoede, Clear Female uses Kore and Neutral Male uses Puck.
- For quickest startup choose **Auto · Fast**. It starts a matching installed voice directly when the device exposes its language and a recognizable name. Otherwise it prepares the first online phrase in advance. The status line shows which voice is being used. Choose **Online · Gemini** to keep the same cloud profile across devices.
- A preview or an online warm-up can use provider quota. Only the first phrase is preloaded. Completed clips are kept temporarily in memory. First-time cloud synthesis can take time. Device only requires an appropriate installed offline voice.
- During a long answer, try Stop, change the voice and listen again. A failed section can be retried with Listen. Live Talk uses the same profile. The voice style controls delivery. Select Hindi to request an answer in Hindi.
- These are distinct assistant styles. The ZIP includes no actor recordings. Optional Gemini voice IDs from your own account can be configured in the Faculty project's Script Properties as FACULTY_PRIYA_VOICE_ID and FACULTY_BRITISH_VOICE_ID. Leave both unset for the defaults.
- If the application asks to update the Faculty backend, check the deployed version and any Developer URL override. If voice access is rate-limited, use Auto with a compatible installed voice or try again when the quota resets.

---

## Historical notes for earlier releases

The remaining material documents older versions. Follow the v25.4 steps above for this update.

# v19.7 update: web files only. If v19.6 Faculty is working, do not redeploy either Apps Script backend. Preserve current live endpoints and any local Developer overrides. The v19.6 instructions below are historical recovery instructions only.

# v19.6 Faculty authentication repair
1. In the existing OTP/login Apps Script project (the canonical CONTENT endpoint in ai-config.js), update ONLY ControlSessions.gs using backend/ControlSessions.gs. Preserve its other files, properties, existing doPost and OTP handler. Deploy > Manage deployments > Edit > New version > Deploy. Keep the existing /exec URL.
2. In the AI Faculty Apps Script project replace Code.gs with backend/Code.gs. Preserve its other files and properties. Deploy a new version. Keep MASTER_AI_KEY server-side. The Faculty now verifies sessions against the canonical OTP endpoint, not its own signing secret. No secret sharing required.
3. Ensure ai-config.js UPSCMON_AI_PROXY is the actual current Faculty /exec URL (the original ZIP may point to an old deleted deployment). If changed, run python refresh_hashes.py before publishing. Local Developer URL overrides must also point to the current deployment. Do not change CONTENT or STUDY endpoints.
4. Publish the complete web release together. Test as an Aspirant. If no valid token exists, sign out and sign in with OTP once. Developer-only logins are not verified Aspirant sessions and are not granted access by this repair.
5. Ask 'Explain Part XIX of the Indian Constitution'. Verify an answer and inspect logs if needed. Missing/invalid sessions return 401, verifier unavailable 503, provider errors retain their status. 60 successful answers per verified email per IST day remains enforced. Live Gemini availability and quotas are external dependencies.
6. Rotate previously exposed API keys and session signing secrets in their respective projects. Rotating the OTP issuer secret invalidates existing sessions; plan a one-time sign-in. Never publish secrets in GitHub.

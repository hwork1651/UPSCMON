# v26.3

From v26.2 publish index.html, sw.js, update-recovery.html and version.json together. Keep brain-config.json as fallback. Update both sites if hosted separately.

Replace ContentSync.gs in OTP/Control and deploy a new version at its existing URL. Replace Code.gs in the separate Brain project with backend/QuantumBrain.gs. Set BRAIN_ADMIN_KEY in its Script Properties to a unique random secret of 32 or more characters. Deploy the Brain web app running as owner with Anyone access.

In Developer Section open Quantum Brain and use the existing Control admin token to publish the dedicated /exec URL. Check the target belongs to you. Enter the Brain admin key and optional Gemini API key to verify and save the API key on that server. This uses one small Gemini request. Re-enter the Brain admin key for each privileged action. Enable learning and publish. The dedicated Gemini key powers AI settings review only. Global routing overrides the legacy JSON configuration on updated clients. Keep Faculty Code.gs unchanged.

# v26.2

Publish brain-config.json, index.html, sw.js, update-recovery.html and version.json together when upgrading from v26.1. Use the same configuration on both sites if hosting a separate developer copy. The empty endpoint keeps v26.1 Control sync. Preserve your chosen URL across upgrades.

To use a separate Google account, create a new standalone Apps Script project and paste backend/QuantumBrain.gs into Code.gs. In Script Properties set BRAIN_ADMIN_KEY to a unique random secret (32 or more characters). Optional GEMINI_API_KEY enables only the admin AI review of published settings. BRAIN_MODEL is optional. Deploy as a web app running as owner with Anyone access. Paste its public /exec URL into the endpoint field of brain-config.json before upload. Never put credentials in the file. Keep the original OTP and Faculty deployments. Reopen the app, verify the dedicated endpoint in Developer Section, enter the Brain admin key, enable learning and publish. This new backend starts off with a separate revision history. Online visible clients check roughly every minute, retrying more slowly after failures. Local learning stays on each device. Use Refresh to check the latest revision. The panel confirms server publication, not receipt by every device.

# UPSCMON v26.1

Replace ContentSync.gs in the OTP/Control Apps Script project with backend/ContentSync.gs. Save and deploy a new version of the existing web app with the same URL and ADMIN_TOKEN. Keep Faculty Code.gs unchanged. From v26.0 upload index.html, sw.js, update-recovery.html and version.json together.

In Developer Section open Quantum Brain. Enable learning and publish with your saved admin token. Learning starts disabled until published. Updated clients use the last synced policy offline. Reset invalidates old learning on sync and clears stored counters when each profile is next accessed. Test history stays intact. Older clients must update first.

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

# UPSCMON v19.3 | Android full-screen, Back and Exit

## Install the app update (no Apps Script redeploy for this release)
1. Back up your GitHub Pages release. Extract the ZIP and upload exactly these five files together into the existing UPSCMON GitHub Pages publishing root: **index.html**, **sw.js**, **version.json**, **update-recovery.html**, and the new **manifest-android.webmanifest**.
2. Keep the existing **manifest.webmanifest** (non-Android standalone fallback), icons, ai-config.js, credentials and backend scripts unchanged. The release worker verifies all eight shell assets. Wait for GitHub Pages to finish publishing every file before installing v19.3.
3. Update UPSCMON and reopen the installed app on Android. Fullscreen is requested through the Android manifest with standalone fallback. Browser/OS support and installed-manifest refresh policy determine the actual system bars; an existing install may continue using its old launch display mode until Chrome refreshes the manifest. Do not uninstall or clear site data to force the change.
4. No Study Engine, OTP/Admin, AI Faculty or Presence add-on code needs changing for v19.3.

## Android navigation behavior
- Back closes an open overlay/drawer/menu/reader first using its existing close action, then navigates chapter/subview, previous section, and Home. Home holds the app and briefly says "Use Exit to close UPSCMON." Login stays gated (OTP Back returns to email entry), the required permission gate cannot be skipped, and Developer Control Center stays authenticated.
- One reusable same-document history entry avoids building an endless history stack. In a normal Android browser tab or desktop browser, ordinary browser Back remains untouched.
- The Android installed app has English **Exit** controls on Login, permissions, Home, the navigation/focus header and Developer Control Center. Exit releases active mic/camera/audio handles without logging out or deleting storage. Some browsers prohibit window.close() for installed PWAs or user-opened tabs; an explicit exit screen then provides Android Recent apps/Back instructions and Resume. Back is permitted to leave only after explicit Exit has been chosen, as far as the web history handler can control it.
- Android may consume system Back before dispatching a browser popstate (for example before a page interaction or while handling a system UI/keyboard). PWA code cannot guarantee overriding every OS gesture, force-hide system chrome, or stop Android Home/Overview. This release does not include native Android source.

## Optional native WebView / TWA host integration
If a separate Android wrapper exists, retain its current origin/asset links, auth and storage. Configure full-screen/edge-to-edge launch and window insets in that wrapper (not in the website's Apps Script). The web patch exposes **window.__upscmonAndroidBack()** (returns true when the app consumes Back). A trusted WebView host should route hardware/predictive Back to that JS callback on the UI thread and consume it while the app is active, rather than calling Activity.finish() by default; handle browser/keyboard/system UI separately. The optional host object **window.UPSCMONAndroidHost.exitApp()** is called only in the web Exit handler; a host can implement Activity.finish() there without clearing cookies/storage or signing out. No bridge should be exposed to arbitrary web origins or untrusted frames; validate navigation and use a trusted origin. A TWA is browser-managed: native packaging/display settings and behavior must be verified in the actual TWA, and the website cannot command all browser or OS navigation. Native wrapper source/build and device-level verification were not supplied.

## Verification checklist
- Local simulated navigation: Android installed-mode root, OTP Back, mandatory permissions, Developer alert and root, PDF/notification/MCQ close, previous tabs and Home, stable history length, explicit Exit/Resume, native bridge contract, non-Android and normal-browser opt-out, manifest selection.
- Existing local tests: verified release installation and recovery; control-plane contract; deduplicated device rows and banned-device protection; saved question batches and independent attempt history; 30 default chapter questions in EN/HI/BN. Browser layout and hardware/gesture Back on a physical Android device are NOT verified by these tests. The Chromium executable was unavailable in the local environment.
- On the installed Android app: check portrait and landscape login/Developer pages for clipped controls; verify actual full-screen or standalone mode; open AI Faculty, notifications, Daily Paper/PDF and Syllabus practice, and press Back one step at a time; at Home Back should hold; tap Exit, then reopen and confirm session and saved progress. Repeat on Android gestures and hardware navigation, and verify Windows/normal browser behavior. Confirm the four presence counts from real devices and existing newspaper/AI features in deployed app.
- Check version v19.3 in the app after installation. If interrupted, use the existing same-origin recovery flow with v19.3 files fully hosted. Never reset storage or delete a user's login or study progress.

---

# UPSCMON v19.2 | Quota-efficient Study Engine

## Install in this order
1. Back up the **Study Engine** Google Apps Script project. The companion TXT matches the bundled `backend/Code.gs` gateway from v19.1. Replace that matching code only; if your live code is a different customized gateway, merge instead of overwriting it. Keep the existing API key, endpoint, ADMIN_TOKEN and all Script Properties. Do not replace the OTP/Admin or separate AI Faculty project.
2. Save. In the function dropdown, choose `inspectStudyBudget`, then Run. This read-only diagnostic reports local Study gateway policy/usage and its next reset, with no Gemini API call. It does NOT report the actual Google account/project usage. It may initially show zero even if Google's current quota is exhausted. Do not keep running the older grounded Gemini test, which consumes quota.
3. Deploy > Manage deployments > edit the existing web app > New version > Deploy. Preserve its /exec URL and access settings.
4. Extract this ZIP and update exactly `index.html`, `sw.js`, `update-recovery.html`, `version.json` together in the existing GitHub Pages root. Do not change ai-config.js, tokens, or installed user data. Wait for Pages and install v19.2. Never clear browser storage to update.

## Policy and behavior
- Based on the user's screenshot of 50 daily requests and 15 requests/minute for Gemini 3.5 Flash Lite: default protective Study gateway budgets are at most **40 attempted Gemini calls per Pacific day and 12 per rolling minute**, shared across clients of this script. Existing lower STUDY_DAILY_CALL_LIMIT or STUDY_RPM_LIMIT values are respected. These are local caps, not a reading of live provider quota. The existing shared UTC counter is still incremented and protected for compatibility with other gateway handlers.
- At default limits, only 12 Study calls/day may be used for speculative background preparation; the last 8 daily calls and last 3 rolling-minute permits are protected from background work. Manual controls stay available when only the background allowance is exhausted.
- 30 chapter MCQs are processed in three sequential groups of up to 10. A static group uses one generation and one independent answer/topic review call. In the ideal first pass this means 6 total Gemini calls instead of up to 15 cold calls in the previous flow. Invalid slots still need bounded repair calls; fewer calls do not guarantee lower elapsed time. Current-affairs/explicit current and news research continue to use grounding; eligible exact-scope research cache entries are reused for the same date. Static practice is explicitly not live-source verified. No answer or topic quality check was removed.
- Before each actual provider call, the shared budget is checked atomically in Script Properties under a lock. Shared provider 429 cooldown stops further Study calls; Retry-After or RetryInfo is used when supplied. Otherwise a conservative five-minute manual-retry gate is used and the actual Google reset remains unknown. There is no quota bypass or repeated automatic retry storm. Already eligible chapter slots, archived questions and per-batch score history remain intact.
- The gateway budget resets at midnight America/Los_Angeles (13:30 IST in winter, 12:30 IST in daylight-saving time). Other Google limits (including token and Search quotas), separate scripts/projects, and unchanged Faculty/raw gateway calls may consume quota independently. The default budget creates headroom but does not guarantee that 429 will never occur, and a new deployment does not reset Google's quota.
- Bundled chapter and default paper banks from v19.1 are unchanged and reused without Gemini calls. Offline static content has not undergone independent factual review. Per-account fresh batches remain distinct; no uncontrolled cross-user sharing of private generation history.

## Verify after deployment
- Run inspectStudyBudget; check English diagnostic shows dailyLimit 40 and minuteLimit 12 unless lower settings are configured. If the existing Google quota is exhausted, wait for its actual reset; don't deliberately exhaust production quota.
- Open a never-practiced chapter in the app offline: 30 default questions. Open a saved batch: earlier questions and score preserved.
- At a time when the provider has quota, manually generate a new batch. In local mocks, a successful static 30-question batch uses three gateway groups and six provider calls. The generated batch is committed only after all 30 slots are accepted. Inspect the read-only diagnostic afterward to observe actual local usage.
- Tests simulate 429 both at grounding and independent review, shared cooldown, rate limits, background reserve, partial resumption across reload, prior archives and verified updates. Provider account, live Apps Script deployment, and Android/Windows verification remain pending.

---

# UPSCMON v19.1 | Saved question batches and HTTP 429 recovery

## Publish the user app first
1. Back up the current GitHub Pages files. Extract this ZIP; replace only `index.html`, `sw.js`, `update-recovery.html`, and `version.json` together in the existing Pages root. Do not upload the ZIP itself into the publishing root. Do not change `ai-config.js`, credentials, installed user data, or the OTP/Admin project.
2. Wait for GitHub Pages deployment, then update UPSCMON on your devices. Never clear app/site storage or uninstall just to install the update.
3. Open Syllabus > any Prelims chapter > full chapter MCQ practice. The new bundled static bank allows a fresh account to open 30 distinct tasks offline across all 102 chapters. Static foundational exercises use a limited set of chapter concepts and distinct direct/matching tasks; they are not independently fact-reviewed or predicted exam questions. English source questions remain available offline in all workspace languages; online translation is still handled by the existing app.
4. Saved Batches lists all eligible numbered chapter sets. Legacy smaller batches retain their original chronological assignment, rather than being overwritten. Completed sets and individual choices are stored per account in this browser/device (not a cross-device question archive). Browser storage deletion or eviction can remove local records. New sets are saved only as complete 30-question batches. Freshness is enforced by exact, reordered, token/concept checks; semantic paraphrase detection is heuristic.
5. When a rate limit occurs, valid slots stay in a numbered draft; the timer reports a confirmed reset only when the gateway supplies it. After a confirmed cooldown, the still-open foreground generation may resume once, otherwise choose Resume. Unknown provider reset times show a local 60-second manual retry window, not an invented quota reset. Existing cache or static practice remains accessible.

## Study Engine Apps Script (optional compatibility update, required for authoritative daily reset metadata)
Use the companion text file, which is the complete patched **bundled Study gateway** from `backend/Code.gs`. Do not paste this into the OTP/Admin/ContentSync project or replace a different custom AI Faculty project. If your deployed Study gateway code is a different/custom version, back it up and merge the Study-only changes rather than overwriting it blindly; the app also handles older gateways with unknown reset times.
- Preserve the existing endpoint URL, API keys, Script Properties, and current limits. No new properties are required. This does not remove any Google or provider quota.
- In the existing Study Engine project: Save the matching code, then Deploy > Manage deployments > edit the existing deployment > New version > Deploy. Use the same /exec URL.
- The included gateway's daily counter resets at UTC midnight (05:30 IST). The upstream provider may have a different reset; only declared Retry-After/RetryInfo is reported as exact.

## Verify after deployment
- New test account: a full chapter opens 30 questions without a network call. Complete a few MCQs and verify score. Generate Batch #2; revisit Batch #1, refresh, then sign out/in on the same device. Confirm saved questions and each batch's choices/score remain separate. Reset only one selected batch.
- In a safe test environment, simulate HTTP 429 after providing valid slots; confirm partial count survives refresh, no repeated calls within cooldown, and only missing slots are requested after resume. Do not deliberately exhaust your production AI quota.
- Verify prior questions are excluded, all 30 questions save together, and manually requesting more still works. Validate answer facts independently before exam use. Default papers are unrated static practice, not live research.
- Check the existing Developer Control Center and AI Faculty in English/Hindi/Bengali; test OTP, notifications, and live sync separately. Local simulations do not establish live deployment or zero-regression guarantees.

---

# UPSCMON v19.0 | Device presence and history reliability

## Publish this update
1. Back up the existing OTP/Admin Google Apps Script project code and confirm its Script Properties are retained. The complete companion file `UPSCMON_v19.0_Complete_Apps_Script_Code.txt` combines the last supplied integrated OTP handler with the release's backend modules. Replace the existing OTP/Admin code with that file; if add-on .gs files are already present, do not leave duplicate definitions. Do not change the AI Faculty Apps Script project.
2. Select `setupUpscmonBackend` and Run once; existing Admin token, signing key and private storage folder are preserved. In **Deploy > Manage deployments**, edit the existing web app, select New version, then Deploy. Retain the existing /exec URL and Script Properties, with the same access settings. Verify Token and Retry Presence from the Developer Section after the update. The public health action should identify `upscmon-presence-v190`.
3. Extract the ZIP and replace `index.html`, `sw.js`, `update-recovery.html`, and `version.json` together in the existing GitHub Pages publishing folder. No icon, manifest or AI configuration change is needed. Wait for Pages deployment. On devices, install v19.0 using the app's existing verified updater. Do not clear site data or uninstall.
4. Only if an older aspirant client lacks a signed session token, ask that aspirant to sign in once with OTP after updating. Historical legacy entries remain labelled unverified. Missing history cannot be reconstructed from devices that never reported it.

## Verification checklist
- Login from two distinct devices: both unique device IDs should appear once in the unified list; Recently Online Devices should increment. The server uses a 180-second heartbeat lease. A closed or offline client retains its signed-in status; a graceful background/close is reported immediately when reachable, otherwise the lease expires.
- Re-login on one device, including a repeat email: no duplicate old logged-out card for that same account/device. Different devices for one account remain separate.
- Explicit sign-out: row becomes Logged Out. Use Clear Logged-Out: only ended rows disappear; banned and online/offline signed-in rows remain, and verified historical account totals are retained.
- A banned device remains visible by device ID. Confirm Unban All and force sign-out with a disposable test account; no changes to the English-only developer interface or workspace translations.
- Backend snapshot lists verified rows separately from local/legacy fallback via source badges. Unreachable backend uses the last verified snapshot, ages the online badge, and does not present local-only data as global counts.
- Local simulated backend/frontend tests, OTP/authorization/profile regression, question freshness and manual 30-question generation tests passed. Live Google Apps Script/GitHub/Android/Windows cross-device tests must still be run after deployment.

---

# UPSCMON v18.9 | Fresh question and paper batches

## Publish
- Replace the existing GitHub Pages files together: index.html, sw.js, update-recovery.html, version.json. Leave Apps Script, admin token, configuration, and user data unchanged. If you modify any hashed files, run python3 refresh_hashes.py before publishing.
- The original archive is retained. History from earlier releases is included when checking new batches. New entries include normalized stems, concept slugs, canonical summaries and similarity features in the existing IndexedDB archive. The scope is per account on this browser/device and stable chapter/paper ID; difficulty, language, year and topic selection do not reset freshness. This is not a cross-device server history service.
- Cached/shared/bundled first sets are still used when eligible and complete. If the available preset is not distinct, the online generator is used instead. A finite offline pool that cannot provide 30 distinct items is not padded by recycling old questions. Existing explicit Offline button can still offer a smaller genuine bank; the ordinary generator never commits an incomplete batch. Previously published archive records are not deleted.
- Manual generation uses the existing elapsed timer, cancellation, and completed-response repair path. A missing or duplicate slot may be retried at most three attempts total. Background prefetch stays bounded and may repair missing slots within its budget.
- All individual AI paper lengths remain unchanged. Paper aliases for the same Prelims GS I share a history. Previous batches can still be opened for revision; they are not offered as new batches.
- The guard checks exact/reordered text, lexical similarity, substantive option matches, and canonical AI English concept metadata. Semantic matching is conservative but not a mathematical guarantee, especially for older translated items without canonical tags.

## Verify after deployment
1. Open a chapter with a saved set and generate the next batch; verify 30 fresh questions, complete explanations, and the timer. Reopen the app and repeat.
2. Switch chapter topic or language; prior questions should not be served as newly generated ones. Open previously saved batches for revision.
3. Generate a Prelims paper, change difficulty/focus, and check that the new paper is distinct. Confirm that the actual paper count (100/80/20/19/8 according to paper) is retained.
4. Turn off the network: use a validated cached set, or see the English exhaustion/availability message if the existing bank cannot satisfy the full distinct count.
5. Confirm the Developer Section remains English-only and the login and study workspace are unchanged. No backend deployment is required.

---

# UPSCMON v18.8 | Update installation repair

The supplied v18.7 release advertised version 187 in version.json and sw.js but declared 186 in the app and recovery updater. The update verifier correctly refused that inconsistent release. Version 188 and its build signature now agree in every update entry point. A release identity preflight runs before refresh_hashes.py writes the shell hashes.

## Publish and test

1. Extract this ZIP. In the same GitHub Pages repository and publishing folder, replace **index.html**, **sw.js**, **update-recovery.html**, and **version.json** in one commit. The included refresh_hashes.py is the build validation tool for future releases. If you customized any hashed file, run python3 refresh_hashes.py before publishing.
2. Wait for GitHub Pages deployment to finish. Open the normal app, then select Update Available. The displayed installed version should be v18.8. Verify that the existing study progress and login remain intact.
3. If the previous installed worker still prevents the update, open the same-origin update-recovery.html in a browser on that device, and follow its verified installer. Do not uninstall or clear site data.
4. Apps Script backend code, control endpoints, token storage and v18.7 Developer Control features are unchanged. No backend redeployment is required for this update.

---

# UPSCMON v16.6 | AI Faculty conversation

## v16.5 se update

1. ZIP extract karein. Apna existing GitHub Pages repo aur folder use karein. Agar custom `ai-config.js`, manifest ya icons hain toh unki current copies rakhein aur release folder mein `python3 refresh_hashes.py` se hashes update karein.
2. `index.html`, `sw.js` aur `version.json` publish karein. Alag uploads mein `version.json` sabse aakhir mein daalein. Is update ke liye Apps Script mein koi change zaroori nahi hai.
3. App online kholkar **Update Available · v16.6** select karein. Version 166 check karein. Site data clear ya uninstall karne ki zaroorat nahi hai.

## AI Faculty mein kya badla

General aur Mentor mode mein akele likhe gaye “nothing”, “noyhing”, “kuch nahi” aur “kichu na” jaise messages par app chhota jawab deti hai. Iske liye AI request ki zaroorat nahi padti. Pura sawaal, jaise “What does nothing mean?”, study question ki tarah handle hota hai.

Naye sawaal ke saath purani discussion tabhi jaati hai jab app use follow-up samajhti hai. Baat khatam karne ke baad “Why?” jaise adhure message par Faculty topic pooch sakti hai. Recent History mein pehle ke messages waise hi rehte hain. Purane galat jawab apne aap replace nahi honge.

## Device par check

General mode mein “Explain citizenship” ke baad “hello” aur “noyhing” bhejein. Chhota reply milna chahiye. App dobara khol kar Recent History check karein. Phir “Explain RBI monetary policy” aur “Give an example” bhejein. Online AI ka example RBI ke baare mein hona chahiye. Language aur voice ke liye existing controls kaam karte hain.

---

# Pichhle releases ke notes

# UPSCMON v16.5 | English controls, Hindi aur Bengali study content

## v16.4 se update

1. ZIP extract karein. Agar aapne `ai-config.js`, manifest ya icons badle hain toh apni current files rakhein. Aise mein release folder mein `python3 refresh_hashes.py` chala kar hashes update karein.
2. Usi GitHub Pages repo aur folder mein `index.html`, `sw.js` aur `version.json` ek saath publish karein. Alag upload kar rahe hain toh `version.json` sabse aakhir mein daalein. Is update ke liye Apps Script mein koi badlav zaroori nahi hai.
3. App online khol kar **Update Available · v16.5** select karein. Version 165 confirm karein. App uninstall ya site data clear karne ki zaroorat nahi hai.

## Language menu

- English, Hindi aur Bengali mein buttons, navigation, feature titles aur action labels English mein rehte hain. Menu mein **EN**, **HI** ya **BN** selected study language dikhata hai.
- Chapter ke topics, questions, MCQ answer choices, explanations aur Current Affairs ka text selected language mein padh sakte hain. Naye content ke pehle translation ke liye internet ki zaroorat pad sakti hai. Connection wapas aane par Language menu se **Sync** daba sakte hain.
- AI Faculty ke jawaab aur aawaaz ke liye uske language controls use karein. Purani chats automatic page translation se alag rehti hain.

## Phone par check

Hindi select karke **Syllabus** mein ek chapter kholein. **Practice Prelims MCQs (AI)** button English mein aur sawaal aur answer choices Hindi mein check karein. Bengali select karke app dobara kholein. **BN**, **Home**, **Daily CA**, **Planner** aur **Sync** ke labels English mein rehne chahiye. **Daily CA** mein Bengali content check karein.

---

# Pichhle releases ke notes

Purane version ki instructions aur screenshots mein labels alag ho sakte hain. v16.5 mein translation dobara chalane ke liye **Sync** use karein.

# UPSCMON v16.4 | Hindi aur Bengali translation

## v16.3 se update

1. Apna current build aur settings ka backup rakhein. Naya ZIP extract karein. Agar apni `ai-config.js`, manifest ya icons use karte hain toh unki current copies rakhein aur release folder mein `python3 refresh_hashes.py` chala kar hashes update karein.
2. Wahi GitHub Pages repo aur folder use karein. `index.html` aur `sw.js` ke saath `version.json` publish karein. Alag uploads hon toh `version.json` last mein daalein. Is translation update ke liye backend ya Apps Script mein koi change nahi chahiye.
3. App online kholein aur **Update Available · v16.4** select karein. Version 164 confirm karein. App uninstall ya site data clear karne se saved language aur local progress hat sakti hai.

## Language aur offline use

- App ke language menu mein हिन्दी, বাংলা ya English select karein. Wahi browser aur app path use karne par agle startup mein saved language padhi jaati hai. Pehle ke build ki language setting bhi migrate hoti hai.
- Main labels, syllabus aur saved translations device se milte hain. Naye questions, articles aur newspaper ke text ke liye pehli baar internet ki zaroorat pad sakti hai. App active screen ko pehle translate karti hai. Capital letters wale UPSC, GS aur PYQ jaise terms reh sakte hain.
- Connection tootne par original text dikhega. Internet aane par app dobara koshish karti hai. Language menu mein **फिर अनुवाद करें** ya **আবার অনুবাদ করুন** dabakar bhi retry kar sakte hain. Isse saved attempts aur chats delete nahi hote.
- AI Faculty ke English controls, conversations aur pehle se protected text automatic page translation se alag hain. Faculty ke jawaab aur aawaaz ke liye uska language control use karein.

## Phone par check karein

Hindi mein ek syllabus chapter aur ek naya sawaal kholein. Answer ke baad explanation dekhein. Refresh karein, phir Bengali select karein aur app dobara kholein. Language, selected chapter ke labels, numbers aur explanation check karein. Internet band karke pehle dekhe gaye text ko phir kholein. English par wapas jaane par original text dekhein. In checks ke liye current app data banaye rakhein.

---

# Pichhle releases ke notes

Neeche diye gaye version numbers aur setup steps purane releases ke liye hain. v16.4 ka update upar diya hai.

# UPSCMON v16.3 | Chapter aur topic practice

## Update kaise karein

1. Live files aur Study Apps Script ka backup rakhein. ZIP ko extract karein. Is release mein Study project ke liye naya code `backend/Code.gs` mein hai.
2. **Study Apps Script** mein agar v16.2 ka shared gateway hi chal raha hai toh uska code update karein. Agar login, OTP ya doosre custom handlers bhi hain toh sirf `study(q,p,key,e)` function ko merge karein. Apne existing handlers, script properties, API key aur access settings rakhein. Existing deployment mein **Deploy → Manage deployments → Edit → New version → Deploy** karein. Isse purana /exec URL rakh sakte hain. Faculty project alag hai toh usmein koi badlav zaroori nahi hai.
3. Usi GitHub Pages folder mein `index.html`, `sw.js` aur `version.json` ek saath publish karein. Version number 163 hai. Custom config, manifest ya icons use karte hain toh unhein rakhein aur upload se pehle usi folder mein `python3 refresh_hashes.py` se version.json ke hashes refresh karein. Original HTML ko reformat karne se bhi hash badalta hai.
4. App online kholkar **Update Available · v16.3** dabayein. Data clear ya uninstall na karein. Purane Study backend ke saath frontend filters kaam karte hain. Sawaal ka alag se AI topic check naye Study deployment ke baad chalta hai. GitHub par backend file upload karne bhar se Apps Script update nahi hota.

## Practice

- Syllabus mein chapter ka Practice button poora chapter cover karta hai. Chapter expand karke kisi ek topic ka **MCQs** ya **Practice** button use kar sakte hain. Question window mein **Topic** se pehle bhi badal sakte hain. Pehla MCQ attempt karne ke baad topic lock ho jata hai. Score bachane ke liye Close ya Back karein. Reset Score us attempt ko hata deta hai.
- **Generate 30 Questions** ke liye AI se sirf selected syllabus topics maange jaate hain. Galat chapter, topic se sambandh na milne, adhoori explanation ya repeated options par item reject hota hai. App missing slots dobara maangti hai. Agar 30 eligible questions nahi mile toh woh adhoore AI batch ko save nahi karegi.
- **Offline** button tab dikhta hai jab us scope mein unused local questions hon. Number available MCQs batata hai. Bank mein 173 English practice questions hain jo 102 Prelims chapters mein bante hain. Har subtopic mein offline questions nahi hain. Online generation Hindi, Bengali ya English mein app ki selected language leti hai. Mains model answers ke liye online Study service chahiye.
- Answer se pehle explanation chhupi rehti hai. Attempt ke baad selected option, key, reasoning, har option ki explanation aur UPSC trap dekhein. Mains mein written attempt ke baad model answer aur likhne ka approach milta hai.
- Purani saved batches delete nahi ki jaati hain. Exact local question aur options milne par purane record ke saath updated analysis dikhta hai. Jahan mapping ya analysis kaafi nahi hai, purane questions hide hote hain. Full chapter aur selected topic ki saved batches alag rehti hain.
- Naya backend independent check ko chapter aur assigned topic deta hai. Reviewer ko MCQ ki proposed answer key nahi bheji jaati. Reviewer ke answers aur topic match dono check hote hain. AI verification mein bhi galti ho sakti hai. Important facts ko references se milayein. MCQ chapter ke 30 questions ke liye bina retries ke 5 groups aur aam taur par 15 model calls lag sakti hain. Mains ke 8 groups ki lagat 24 tak ho sakti hai. Service quota ya timeout par generation ruk sakti hai.

## Publish ke baad smoke test

- Economy → Monetary Policy → Quantitative Tools ko kholein. Available offline CRR question attempt karein aur verify karein ki chaaron options samjhaaye gaye hain. Back par personal notification dekhein. Iske baad kisi alag topic mein uski history nahi dikhni chahiye.
- Online mode mein ek Hindi aur ek Bengali 30-question batch check karein. AI topic check ka label naye backend ke response par dikhega. Ek Mains answer submit karke uska structure dekhein.
- History delete, saved login, Reset Score aur normal update bhi apne phone par verify karein.

General references for checking practice explanations include the [Constitution of India, Legislative Department](https://www.legislative.gov.in/static/uploads/2025/07/ca7ce5c746fa7480804bbdeb6cb704f0.pdf), [Article 394 on commencement](https://www.constitutionofindia.net/articles/394-commencement/) and [UK Parliament's history of Company rule](https://www.parliament.uk/about/living-heritage/evolutionofparliament/legislativescrutiny/parliament-and-empire/parliament-and-the-american-colonies-before-1765/east-india-company-and-raj-1785-1858/). The offline bank contains original practice material. It is not an official UPSC answer key.

---

Neeche purane versions ka setup reference hai. v16.3 ke liye upar diye gaye update steps use karein.


# UPSCMON v16.2 | Chapter results aur Recent History

## v16.1 se update

1. Apna backup rakhein. ZIP extract karke GitHub Pages ke **usi folder** mein `index.html`, `sw.js` aur `version.json` ek hi commit mein replace karein. Agar aapki `ai-config.js`, icons ya manifest custom hain, toh unhein rakhein aur upload se pehle `python3 refresh_hashes.py` chalakar `version.json` refresh karein.
2. Publish hone par usi device aur browser profile mein **Update Available · v16.2** dabayein. App data clear ya uninstall karne ki zarurat nahi hai. Is release mein Apps Script aur AI endpoint settings unchanged hain.
3. Agar aap v15.8 se seedha update kar rahe hain toh neeche diye v16.0 AI setup steps bhi dekhein.

## Syllabus → Chapter → MCQ

- Ek ya zyada answers select karke Back, Close ya × dabayein. Har attempted batch ka result bell ke andar aayega. Browser Back, Escape aur modal ke bahar tap bhi practice close karte hain. Bina answer wale batch ka result nahi banega. **Reset Score** current attempt ko clear karta hai.
- GS mein sahi answer ke 2 marks milte hain. Galat answer par 2/3 mark kat-ta hai. Final total do decimal places tak round hota hai. Skipped questions par zero penalty hai. Accuracy attempted questions par nikalti hai. 30 questions mein 21 sahi aur 9 galat hone par 36/60 marks aur 70% accuracy hogi.
- Result mein revision topics aur question numbers dikhenge. Galat answer hua ho toh **Review a mistake** kholkar ek example mein apna option, answer key aur explanation dekhein.
- Score aur revision list device par turant bante hain. Online AI Faculty se har attempted batch ke liye ek review maanga jaata hai. Existing Faculty service ko chapter, exam year, topic-wise counts aur adhiktam 6 galat answers ke question, options aur explanation ke chhote excerpts bheje jaate hain. Review mein email, device ID ya chat history shamil nahi hoti. Isse existing AI quota use hota hai.
- AI ka jawab milne par usi card mein advice judti hai. Internet, quota ya model response mein problem ho toh local review milta hai. Marks question bank ki answer key se nikalte hain. AI unhein change nahi karti. Ye practice results hain.
- Personal results usi profile aur device ke in-app Notifications mein 24 ghante tak dikhte hain, maximum 50. **Mark all read** aur **Clear all** in par bhi kaam karte hain. Ye results developer announcements ya lock-screen messages ke roop mein broadcast nahi hote.

## AI Faculty → Recent History

Chat ka title dabakar usko kholein. Right side ka **×** sirf woh chat is browser ki saved history se turant hata deta hai. Is action ka Undo nahi hai. Current chat delete karne par bachi hui chat khulti hai. Aakhri chat delete karne par khaali chat milti hai. Agar reply ban raha hai toh us chat ko delete karne se pehle reply complete hone dein. **Done** list band karta hai. **New Chat** pehle ki chats rakhta hai.


# UPSCMON v16.1 | Startup aur saved login

1. Agar v16.0 pehle se live hai, ZIP extract karke usi GitHub Pages folder mein `index.html`, `sw.js` aur `version.json` ek hi commit mein replace karein. Baaki files v16.0 jaisi hi hain. Agar aapne config customize kiya hai, use rakhein aur `python3 refresh_hashes.py` chalaakar updated `version.json` saath publish karein. Is repair ke liye Apps Script mein koi change nahi hai.
2. Publish complete hone par usi device aur browser profile mein app kholein. Login screen par bhi **Update Available · v16.1** dabayein. Purana build dikhe to sabhi UPSCMON windows band karke online dobara kholein. App uninstall ya site data clear karne se saved session aur local study data hat sakta hai.
3. Valid login par wahi account, exam year aur optional subject check karein. Agar session pehle hi khatam ho gaya ya storage clear ho chuka hai, email aur OTP se login karein. Logout, admin sign-out aur account block ke rules pehle jaise hain.

Pehli baar v15.8 se upgrade kar rahe hain to neeche diye gaye AI setup ke steps bhi dekhein.

# UPSCMON v16.0 | AI upgrade

## Existing deployment ko update karna

1. Original files aur Apps Script versions ka backup rakhein. ZIP mein v15.8 ke Faculty aur Study URLs hi rakhe gaye hain. User se nayi API key nahin maangi jaati.
2. Existing **Study** Apps Script project mein `backend/Code.gs` ka naya code merge karein. Agar project sirf isi gateway ke liye hai, uski purani gateway file replace kar sakte hain. Agar usmein login, PDF ya sync ka custom code bhi hai, un handlers ko preserve karein. Same changes **Faculty** project mein bhi apply karein. Ek hi project ho to ek baar karein.
3. Script Properties mein `MASTER_AI_KEY` pehle se set ho to use wahin rehne dein. Key ko GitHub ya HTML mein kabhi na daalein. `STUDY_MODEL` optional Gemini model ID hai. Default `gemini-3.5-flash-lite` hai. Model, Search aur quota ki availability project par depend karegi.
4. Har changed project mein Deploy → Manage deployments → Edit → New version → Deploy use karein. Existing /exec URL same rahe to `ai-config.js` ka koi change zaroori nahin hai. URL badalne par Developer Section ke overrides bhi check karein, config file update karein aur `python3 refresh_hashes.py` chalayen.
5. GitHub Pages par existing path mein `index.html`, `sw.js`, `version.json`, `ai-config.js`, `manifest.webmanifest` aur chaar PNG icons ek hi commit mein publish karein. HTML file ko edit ya reformat karne par hashes dobara banayein. Backend ko GitHub par upload karne bhar se Apps Script update nahin hota.
6. Pehle test user ke saath 2027 aur 2029 set karke Planner aur Faculty mein “Prelims PYQ trend” check karein. Chapter mein 30 questions try karein. Paper ko attempt karne ke baad reference kholkar claim aur correct answer milaayein. Daily CA mein Read Source aur date check karein. Android update ke baad offline relaunch, session history, notifications aur PDF viewer bhi test karein.

## What changes

- The local plan uses a rolling seven-day view, saved hours, completed chapters, unfinished targets, optional subject, and scheduled reviews of practice errors. A wrong answer is due the next day. Correct answers move that topic to 3, 7, 14 and then 30 days. Review suggestions are local to the profile and exam year. A new answer updates the interval.
- Prelims and Mains for 2027 use 23 May and 20 August from the [UPSC annual calendar](https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf). Recheck for revisions. Other years use planning estimates. Exam days show a reminder. The next day after Prelims starts a Mains study plan without assuming the candidate qualified.
- The offline trend view uses the latest ten calendar years ending before the target year and capped by the 2026 bundled bank. It separates GS, CSAT, Essay and GS I–IV, deduplicates stems and weights annual shares by 0.87 per year of age. The online mock blueprint mixes 80% of these weights with 20% uniform coverage. These are design choices. The historical labels, answer keys and coverage in the bundled dataset have not been independently validated. Counts are descriptive. No future question is guaranteed.
- For the research-enabled gateway, topic batches request web evidence. Reference links come from search metadata matched to model-selected evidence IDs. They require human review. The Current Affairs Heavy option for non-CSAT papers requires linked evidence. Other modes can use stable concepts without web links and disclose that limitation. New objective practice batches use a second call to the same model without the proposed key. A mismatch drops the question and the client requests replacements. This does not establish factual accuracy. CA has a separate format and source check.
- General conversations, follow-ups and study questions use the selected language and context. Basic arithmetic, percentage calculations, trend summaries and the routine can work locally. Longer generative answers require a functioning backend. Earlier archives without a year remain accessible. Generated sets are stored only after the requested count is available.
- The prototype gateway has a shared limit of 100 model-call units per project per UTC day, including reserved checks. A 100-question GS mock normally reserves 30 units before any retries. Search may incur provider charges. A 429 response can mean a busy service or exhausted budget. Add authenticated access and per-user limits before opening the existing public gateway to unrestricted use.

The following notes relate to earlier versions. Follow the v16.0 deployment steps above for this build.


# UPSCMON v2.3 — deployment and verification

Replace the eight original PWA files together at the existing HTTPS GitHub Pages origin/path. Do not deploy version.json alone. Keep a backup. A packaged offline APK requires rebuilding its assets; a hosted WebView must use the same HTTPS URL and allow network access.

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


## v2.5 deployment
Deploy index.html, sw.js and version.json together. Hosted version.json is authoritative for binary/web build updates; developer cloud patch revisions remain separate. Existing build-bound authentication requires re-login on new builds. Presence is a foreground installed-context signal every 45 seconds, expires after 180 seconds, and uses existing session feed without retry queue. Browser tabs and unsupported WebViews are excluded. This is not cryptographic installation verification; production needs authenticated server-side heartbeat leases, server timestamps, revocation checks and native attestation where applicable. Existing backend and Android runtime not tested.

## v2.6 live command integration (backend REQUIRED, not included)
Deploy all PWA files together. Foreground feed polling is 5 seconds, full vault reconciliation 12 seconds, with focus/reconnect checks. Actual latency depends on backend and browser. Feed must retain ordered events, including deletion tombstones, and return complete batches (pagination is not implemented). Do not reuse deleted newspaper IDs. Deleted PDFs are blocked in the app and open readers closed; stored binary bytes and external downloads are not physically erased.

New command endpoints on the existing HTTPS Apps Script service:
- `live_publish`: require server-verified adminToken, scope, kind (refresh, sync_content, check_update), target (all or session ID). Generate unique command ID and expiry, snapshot eligible online aspirant targets, persist durably; return `{ok:true}` only after commit.
- `live_checkin`: validate server-issued sessionToken, scope, sessionId, deviceId against authenticated nonrevoked session. Return `{ok:true,commands:[{id,kind,target,expiresAt}],status:[]}`. Only deliver commands assigned to that session; status for verified developer only, including last seen and receipt state. Expiry is epoch milliseconds. For all targets return target `all` or exact session ID. Never trust client role claims.
- `live_ack`: validate same sessionToken and command assignment; idempotently store state by command and session. States started, reload_requested, sync_requested, check_requested, failed describe requests, not verified application success. A reload receipt is persisted before navigation. Do not deliver expired commands.
- Existing OTP backend must issue and revoke a scoped session credential and integrate its issuance into the frontend login flow (not supplied); command client expects `upscmon_live_session_token` in localStorage. Do not manually share credentials or embed them in GitHub. Prefer secure authenticated cookie transport in production. Without this integration commands remain unavailable. Existing legacy public event transport is not suitable for sensitive or privileged commands; migrate to authenticated server-side storage. Existing raw script patches are blocked for aspirants in this build; use reviewed hosted releases or the three predefined commands. No arbitrary remote script execution is added.

Test on two devices: publish/delete notification and newspaper, delete while viewer open, reconnect, force refresh once and repeat same command ID, verify expired commands ignored, verify unauthorized publishing rejected, test login/logout and vault retention. No physical Android or live backend tests were performed.


## v2.7 — live sync, enforcement and in-app updates
Deploy `index.html`, `sw.js` and `version.json` together (version.json last, once the other two are live). `versionNum` in version.json must equal `APP_RUNNING_VERSION_NUM` in index.html and `buildSig` must equal `CURRENT_APP_BUILD_SIG`; a mismatch makes installed apps report "The server is still publishing this update". Existing build-bound re-login still applies to every new build.

Changes: feed poll 5s → 3s; full reconcile also runs immediately on focus / visible / reconnect; failed publishes retry every 15s; ban and sign-out enforcement is re-checked every 2s and before the next tap or keypress; a new login now carries presence immediately (previously invisible in the Developer Section until the next heartbeat); presence heartbeat 45s → 20s and live window 180s → 75s; Developer telemetry re-renders within 2s of a registry change; update checks every 30s and on focus/visibility/reconnect; updates apply inside the app (download → verify → refresh caches → restart) with visible states (Checking / Downloading / Applying / Restarting / Completed / Error + Retry). Tap the version pill in the Developer Section to check on demand.

Limits: real delivery speed still depends on the Apps Script/ntfy backend (not supplied). Devices still on v2.6 update with their old updater (no completion toast on that one hop); v2.7 onwards shows the full status flow. Not tested on a physical Android device or live backend.


## v2.8 — Smooth PDF Viewer
New full-screen viewer (`UpscPdfViewer`, inline in index.html): continuous scroll, lazy page rendering, pinch / ctrl+wheel / +/- zoom, double-tap zoom, fit width / fit page, page jump, night mode, resume last page, download, Android Back closes it, Esc/arrow/PgUp/PgDn/Home/End keys on Windows. Open it with the new "📖 Smooth View" button in the NCERT reader and the newspaper reader (existing scan / translate / audio features are unchanged; the viewer reuses the already loaded PDF).
Memory protection: per-page canvas pixel cap (4M px Android, 12M px desktop), only ~3-6 pages kept rendered, 1 (Android) / 2 (desktop) renders at once. At very high zoom on phones the page is rendered at lower sharpness rather than risking a crash.
Needs pdf.js from the CDN (cached by the service worker after first online use). Deploy index.html, sw.js, version.json together (version.json last). Not verified with real PDFs on a physical Android phone / Windows PC; tested in Chromium with a simulated pdf.js.


## v2.9 — cloud uploads up to 1 GB
**What "5120 KB" is:** the browser's LocalStorage cap (~5 MB). It is a hard browser limit and cannot be raised from app code, so the app no longer presents it as storage capacity. Large data lives in IndexedDB (PDFs/papers; real quota is shown in diagnostics, usually GBs) and in Google Drive.
**Cloud (Google Drive) files:** limit raised from 22 MB to **1 GB per file** using Drive resumable uploads in 4 MB chunks, automatic retry, resume after network loss/app restart (same file → continues where it stopped), progress pill, and a Drive used/total meter in the cloud file lists. Files ≤20 MB keep the old direct path. Files >20 MB are no longer duplicated into phone storage before upload (copied locally only if the upload fails).
**REQUIRED backend step for >20 MB:** your live Apps Script backend source was not supplied, so it was NOT modified. Paste `backend/DriveChunkUpload.gs` (also shown in Developer → Section C) into the existing project as a new file, add `var _dc = handleDriveChunkAction_(d); if (_dc) return _dc;` in `doPost` right after the request body is parsed, then Deploy → New version. Until then big uploads show "add-on install karna hoga" and the file is kept in device storage. Add-on guards: only Google upload URLs accepted, 1 GB cap, 30 upload sessions/hour per owner. It does not add authentication; the existing drive_upload_file endpoint is equally open.
**Other:** JSON backup restore limit 5 MB → 100 MB (a bigger JSON string can crash phone memory). Google Drive/Apps Script daily quotas still apply (not tested live). Tested: add-on logic with stubs, client chunk/retry/resume logic against a simulated Drive in Chromium; NOT tested against real Drive, a real phone, or 1 GB real files.

## v4.9 safe updates
Publish index.html, sw.js and version.json together. Visible online apps check every 30 seconds and on reconnect. Signed-out idle apps auto-apply after 60 seconds without input; signed-in apps show Update & Reload Now to avoid interrupting work. Closed apps update on next launch, subject to browser caching. Existing build-bound login policy remains. No personal storage is cleared by the updater.

## v6.1
Removed virtual character, its UI, styles and scripts. Existing app icons and other features retained. Deploy all files together.

## v6.5 updater
Publish all files in one commit. Regenerate version.json shellHashes whenever shell files change. Increment worker cache and BUILD with every release. Previous caches are retained; automatic runtime rollback is not implemented. Test upgrade from v6.4 on a real device.

## v8.5 live updates
Foreground clients poll every 3 seconds after deployment. Background timers may be throttled; reopening triggers a check. Publish all release files together. No site data clearing required.

## v16.7 Faculty attachments and smart query recovery
- The + menu accepts images or up to four documents (30 MB total; PDF, DOCX, common Word 97–2003 DOC, TXT/RTF/Markdown/CSV/TSV). Image recognition retains the existing flow. Microphone and search are icon buttons with accessible names.
- Documents are locally extracted and then readable text is sent through the existing configured Faculty AI gateway in bounded requests, with file/page references, progress, coverage, and an explicit scanned/unsupported/partial-result message. Limits per request: 160 PDF pages, 360,000 characters. Searchable PDF is required for direct extraction; scanned-only PDFs require OCR first. Document bytes are not persisted by the app. The resulting chat/attachment names use existing local history.
- Known spelling variants and conservative technical-term edits are corrected before AI retrieval, with visible interpretation. Unknown/ambiguous terms are handled by the model with clarification when needed.
- Update the complete package on the same origin; no new server URL, key or backend deployment is required if the existing Faculty gateway is working. PDF extraction uses the existing PDF.js dependency. Validate actual service responses, live microphone, Android install/update and device-specific rendering before production publication.

## v16.8 — Verified routine and on-demand device access
- Two local, deterministic review passes inspect the proposed routine before the corrected schedule is shown. They rebalance the remaining timer-minute budget for the configured exam stage, syllabus coverage, practice errors, PYQ evidence and available study durations. Long sessions are split into <=50-minute focus bouts with ten-minute breaks, accounted for in the time windows. This does not require an external AI call or guarantee exam marks.
- The Exam dates editor stores Prelims and Mains dates per account and exam year; defaults preserve the prior calendar/estimate logic. Verify user-configured dates and estimates against UPSC's official calendar. Custom hours remain saved; the audit may redistribute time or adjust starts, with the reason displayed. The routine uses the timer balance and a separate daily baseline; it never deletes existing timer minutes. The first legacy balance is treated as today's balance.
- Camera and microphone are not requested in the login/startup permission gate; the existing required location/storage flow remains separate. Web/PWA media permission is checked after a deliberate action, with Retry and device/browser settings instructions. Live Lens capture and SpeechRecognition use the existing OCR/transcript flow. Capture streams are released or aborted on cancel, feature exit, tab hide or page exit, including late permission results. Older browsers may use an explicit native camera file picker or their own SpeechRecognition permission process. Actual runtime permission UI in native APK wrappers depends on the host WebView configuration.
- Publish the whole package on the existing origin. No new backend deployment required. Validate native camera/mic prompts, speech recognition, browser settings recovery and actual device update before production distribution.

## v16.9 — Text-first Faculty and automatic language recovery
- PDF text extraction uses four bounded parallel page readers, without page rendering for embedded text. OCR uses up to two dedicated fast workers, only for pages without substantive selectable text. Maximum eight scanned pages and two gated visual fallback checks per analysis request, within the existing 160 PDF page / 360,000 character / 30 MB / four-file limits. Specify "pages 2–5" to limit processing; the coverage report identifies unreadable, skipped or limited pages and OCR counts. OCR language follows the answer-language setting. Scanned-page OCR requires the existing Tesseract dependency and language packs; if unavailable the app reports the gap.
- Filter high-confidence advertisements, commercial calls-to-action, mastheads, repeated footer/header lines, and related noise before AI calls. Focused queries use matching pages plus adjacent context when local terminology matches; broad summaries retain substantive content. Ambiguous ad content is left for the AI relevance instruction rather than over-deleting substantive articles. A one-section document uses one request; multi-section analysis uses up to two parallel requests and synthesis with coverage reporting.
- Image checks use a small thumbnail and a lightweight relevance-only model call; clearly unrelated and uncertain photos are skipped with an explicit Analyze anyway override. Relevant text images use one OCR pass and text analysis when legible; relevant visual content/low-confidence text may use one full vision call. Local OCR-based relevance is a fallback if thumbnail classification is unavailable. Remote classification and OCR can misclassify or misread; the override and coverage messages preserve user control. The shared gateway's request limit is respected by compressing a separate visual copy.
- Language switching preserves the original source strings, stable English navigation/button names, privacy exclusions and saved preference. Known labels and cached text apply immediately; unmatched visible content retries automatically with increasing backoff while online/visible; resumes on reconnect/visibility change and discards stale responses after switching. Inactive views translate on visit. If providers remain unavailable, untranslated text stays readable in its original language until service recovers. Status is an auto-dismissing, keyboard/dismiss-button accessible inline row beneath navigation, never a floating overlay.
- Existing Faculty conversation language selection remains separate from the app chrome; private chats, file names and auth/sensitive controls are not sent through the general UI translation service. Publish the complete package on the same origin, with its updated version and service-worker hashes. Real provider availability, camera/mobile behavior and OCR accuracy still require production device testing.

## v17.0 — Shared Admin → User content sync (setup required)

### Deploy once, in this order
1. Open the **existing Apps Script project** used by the Developer email/OTP gateway (the default public-content URL is the app's existing DEFAULT_APPS_SCRIPT_OTP_URL). Do not replace or delete its OTP, login, notification, or legacy feed handlers.
2. Add a new script file **ContentSync.gs** and copy the contents of `backend/ContentSync.gs`. In the existing `doPost(e)`, immediately after its JSON request body is parsed (example variable `q`), insert:

       var shared = handleUpscmonContent_(q);
       if (shared) return shared;

   Replace `q` with the actual parsed object variable in that project. This returns null for unrelated actions, so OTP, existing feed and AI behavior continue. The included optional `backend/Code.gs` AI gateway also supports this dispatch when ContentSync.gs is installed in that project.
3. In Apps Script Project Settings → Script Properties, ensure `ADMIN_TOKEN` matches the private Admin token saved inside Developer Section. Never put this token in ai-config.js, GitHub, or in the shared catalog. Deploy → Manage deployments → Edit → New version → Deploy with the same /exec URL. If using a separate deployment, set **UPSCMON_CONTENT_ENDPOINT** in `ai-config.js` to that HTTPS /exec URL in BOTH builds. Do not use a different URL per device. Existing OTP endpoint and keys remain untouched.
4. Publish the complete ZIP's app files to the User repository (index.html, sw.js, ai-config.js, manifest, icons, version.json together). Keep the same URL/origin. If using the separate Developer repository, update its corresponding Admin client to the same content protocol and endpoint; this ZIP is the main app with its existing Developer Section, not a separate standalone console distribution. The User release URL is set automatically for the known UPSCMON-DEVLOPER repo; configure UPSCMON_USER_APP_URL if hosted elsewhere. If changing ai-config.js run refresh_hashes.py before deployment.
5. In Developer Section → Daily Newspaper, use **Refresh shared content**. The shared status should say synced, not unsupported/backend unavailable. Use **Publish saved older editions** once if moving old accessible editions into the catalog. Old local-only or inaccessible file editions must be re-uploaded. The ordinary local/legacy library remains visible and is not erased.
6. Upload a small, permitted newspaper PDF, or enter a publicly accessible HTTPS link or highlights. On another device with the upgraded User build, open Daily Paper. Confirm edition metadata, actual PDF, page selection and download. Delete it and verify it disappears without signing out. Publish a shared syllabus addition and confirm chapter-specific practice still works; delete the addition and confirm all personal progress remains. Publish App Update verifies the already hosted manifest and HTML hash, then publishes release information; it does not invent a new build number or upload executable code.

### Behavior and boundaries
- Server-side public catalog uses canonical scope `upscmon`, schema 1, sanitized metadata, immutable record IDs, monotonic revisions, authenticated Admin writes, deletion tombstones, and a script lock. It stores metadata in Script Properties (not a public ntfy message history), separate from user data. Read-only access is public by design, so publish only material that may be shared with all aspirants. Legacy auth/security/session channels remain separate; this change is not a complete backend security migration.
- Connected foreground clients check every 5 seconds when healthy, fetch only revision changes, and retry on focus/reconnect or manual refresh. A same-origin BroadcastChannel requests refresh across repo tabs; storage events hydrate the verified shared cache in same-repo tabs. Offline/cached reads keep existing data. Browser background suspension, slow networks and Apps Script quotas may delay receipt; closed apps refresh on reopening. No guaranteed native OS push.
- Existing file hosting remains external; a selected PDF/image must pass a remote file-header check before metadata publication (the existing server PDF proxy may be used for known file hosts if direct CORS fails). This is a reachability/header test, not an exhaustive PDF page integrity audit. A link-only edition is clearly treated as a source link, not a verified downloaded file; a highlights-only edition is readable text. Temporary links can expire; use a durable public HTTPS object URL with CORS for reliable files. No Google Drive integration added. Deletion removes the listing and closes an active reader; separately downloaded copies or already uploaded third-party bytes are not physically erased.
- If the backend rejects a write or the network is unavailable, metadata publication is queued locally in the Admin browser and retried when authorized/online. Upload failures retain the selected form/file; queued metadata can be cancelled through the Admin shared controls. Do not interpret a queue entry as a published edition. For old/local-only files the import action skips inaccessible entries. App display still uses actual running build version; logged-in update requires explicit confirmation and the existing hash-verified installer.
- Shared syllabus changes are additive and attach to existing Prelims/Mains subject groups using stable IDs. Personal custom chapters, marks, routine, timer, completion and all other personal records remain independent. Removing shared chapters does not delete their personal saved progress. Existing full syllabus changes and executable feature upgrades still require a reviewed hosted release.
- Catalog limits: up to 60 active papers and 60 shared chapters; 250 total records including durable tombstones; 8.5 KB per record; refuses new writes near script storage capacity (420 KB including other Script Properties). No silent evictions. For larger installations migrate this catalog to a scalable authenticated database and push/subscription service; Apps Script quotas may limit large numbers of foreground clients. Newspaper metadata includes bounded notes (750 characters) and extracted text preview (1,000 characters); the remote file URL supplies the full edition.
- Tested using an in-memory Apps Script service simulator, independent Admin/User client contexts and a browser with mocked network. Actual deployed backend, third-party host accessibility/expiry, Android PWA/WebView and separate physical device end-to-end tests remain pending. Do not treat a simulated result as verified production synchronization.

## v17.1 — AI Faculty creator / origin attribution
- The Admin-specified attribution is fixed in the local AI Faculty text-chat response path, before spell correction, research, or any external AI request. Direct app/AI Faculty creator, developer, founder, admin, and creation-method questions receive the same two factual statements supplied by the project owner, with natural English, Hindi, Hinglish, Bengali or Banglish wording. Names and the 1,000–1,500 prompt range are preserved; the existing explicit answer-language selector takes precedence over auto-detection.
- The matcher uses narrow whole-question patterns (including common spelling variants) for UPSCMON / AI Faculty itself. It excludes unrelated study topics, other products/model creators, model training/provider identity, source quotations, mixed requests with unrelated clauses, and OCR/document/MCQ origin text. Ambiguous or unsupported wording follows the existing AI path rather than incorrectly injecting attribution. Pure creator questions work offline without an API key. No backend update is needed for this change; v17.0 shared-content setup remains required for the separate Admin/User sync feature.
- The normal Faculty bubble, speech buttons, chat session storage, and all other app sections remain intact. Verified with deterministic intent/response fixtures and a browser using mocked/offline network and a speech stub; real device audio and production deployment are not tested.

## v17.2 — Download / installation recovery (Android and Windows)
- Upload the **complete ZIP contents** to the existing User app repository in one commit/deployment. Keep the original GitHub Pages origin and path. Do not change the session, profile or study-progress storage keys. Do not uninstall, clear cookies/site data, or manually unregister the worker. No new Apps Script deployment or new API keys are needed for this updater.
- One hosted-version check now drives the header and recovery panel. An update checks the exact hosted release, asks for confirmation, waits for the matching service worker to finish installing, activates only that worker, and checks its build before reopening. The worker checks SHA-256 for all seven release files, and reports download/verification progress. A missing/mismatched file, failed network request, stuck worker, or failed restart returns a readable Retry state; the previous verified cache is retained if a release fails. The app never clears localStorage, IndexedDB, cookies, user records or your browser's unrelated caches as an update step. A legitimate expired or revoked login still needs normal authentication.
- If an **older installed build** is already stuck, first deploy v17.2. Once GitHub Pages has finished publishing all files, open `https://hwork1651.github.io/UPSCMON/update-recovery.html?_u=172` on the affected device using the same browser/profile and existing app origin. Tap Install. If the browser's offline installer cannot activate, the explicit **Open latest online** recovery verifies all seven shell files and bypasses the stale worker for the first navigation; it does not claim offline installation until the matching worker is confirmed. If offline setup cannot be confirmed, use Retry. Opening in a different browser/profile does not transfer that browser's local progress or login. Never clear site data to recover the update.
- Release verification: `version.json` and `sw.js` must match the HTML version/build and the SHA-256 values. If editing the shell, regenerate hashes with `python refresh_hashes.py`, and bump version/build consistently before publishing. Never edit a published build in place.
- Simulated checks cover single-flight installation, stale waiting worker, rejected network requests, timeout, corrupt release rejection, verified online fallback, no current-version reload loop, post-restart worker confirmation, and scoped cache retention. Physical Android/Windows PWA/WebView and production GitHub Pages deployment are not yet verified.

## v17.3 — Fast question generation
- Syllabus chapter/topic practice and Expected practice (30 questions) now launch five objective or six descriptive slot groups concurrently. Each group retains the existing question-format, topic, distinctness, explanation, option-reason and answer-key checks. A failed slot is retried once when time remains; eligible slots from an incomplete request are held in RAM for up to five minutes (same account, language, exam year, exact plan and history only). Partial sets are **not** displayed or saved to the question archive. A subsequent explicit retry requests only missing slots when the plan has not changed.
- Online generation uses an approximately 28-second client deadline for up to 30 questions (target: roughly 30 seconds including display/save), and up to 55 seconds for larger full papers (80/100 MCQs). Accepted-question counts and elapsed time are shown. These are bounded wait budgets, not guaranteed production generation times. Browser suspension, slow rendering/storage, API latency, quotas and available eligible questions can affect the result. When a service is slow, the app reports the failure and permits retry or uses the existing, clearly labelled complete eligible offline set where available. The explicit chapter Offline button still permits its smaller local bank. The original paper counts, scope, marks, source rules, exam-year context, answer analysis and history remain.
- **Deploy both parts for the backend optimization:** upload this complete release to GitHub Pages and update the existing Study Apps Script deployment (the URL already configured as `UPSCMON_STUDY_ENDPOINT` in `ai-config.js`) with this ZIP's `backend/Code.gs`, retaining the existing Script Properties, `ContentSync.gs`, keys and other project files. Edit the existing deployment to a new version; do not change its URL. The frontend parallel scheduler remains compatible with the old gateway, but the new backend alone provides scoped short-lived research-evidence caching, reduced redundant search work and deadline checks between model calls. Cache reuses only supporting records from the same topic/scope/model/date/exam/year/focus; current focus TTL is five minutes, auto 15 minutes and static 30 minutes. Generated questions and independently checked keys are not cached. Already-running remote fetches cannot necessarily be cancelled server-side.
- Simulated concurrency, full-set count, invalid/duplicate rejection, missing-slot retry, expiry, cancellation, account/language change, source gating and backend cache tests do not establish a live AI latency benchmark. Verify a 30-question chapter and Expected batch on the actual deployed backend and both devices before marking the speed bug fully resolved. Existing v17.2 recovery and updater remain intact.

## v17.4 — User & Developer reliability repair
- Upgrade from v17.3 without changing the repository origin/path or uninstalling. Publish the complete release together. If installation is stuck, open `update-recovery.html?_u=174` on the existing app origin in the existing browser profile. The release manifest and service worker agree on v17.4 and the exact shell hashes.
- The login flow distinguishes acknowledged OTP delivery from opaque requests, binds server-side OTP challenges to email and role, prevents local placeholder verification, and refuses legacy fallback after server OTP support has been confirmed. Existing legacy email gateways are still supported when server OTP support has not been detected. A legacy local OTP/vault is not a substitute for production-grade server authorization. Do not replace an existing OTP backend with the Study gateway file.
- Study progress snapshots and IDB restores are account-aware; the current user's existing study data remains in the original installation. This is forward isolation, not a reconstruction of data that might already have been mixed in older builds.
- Scoped storage events refresh changed authentication and publication data without heartbeat-triggered navigation. Logout does not erase another app's transient storage or an in-progress verified update. Invalid registry shapes and storage failures are handled defensively. Developer live presence requires an installed-context signal.
- Older WebView compatibility: Developer audit/session lists, saved-paper history and practice controls no longer depend on unsupported DOM replaceChildren.
- AI URL changes are loaded from the correct repository-scoped storage key on startup. Only a valid Developer session can save/export/reset the settings and save the Admin token. General requests no longer automatically receive the Admin token; authenticated feed/live publications include it explicitly. Rotate any Admin token previously intentionally used with an untrusted gateway.
- Newspaper PDF chunk writes preserve the previously committed file until the replacement is stored, detect incomplete/corrupt lengths, and settle failed/blocked IndexedDB operations. Shared publication queues discard permanent validation failures and keep transient failures pending; the next valid entry can publish.
- The Study Apps Script gateway rejects malformed/empty/out-of-topic model rows safely and avoids unnecessary verification calls when all rows fail validation. Redeploy this ZIP's `backend/Code.gs` to the existing **Study** endpoint (not the separate OTP service) to activate that backend change. Both User and separate Developer installs require the complete v17.4 client. Shared content requires the existing `backend/ContentSync.gs` deployment, identical endpoint configuration, and Admin token.
- Local automated tests cover guest, Aspirant, Developer, update, login, OTP, storage, newspaper, shared catalog, question generation, history, translation, notifications and media-permission flows. These are tests with controlled fixtures; production Apps Script, real mail delivery, physical Android/Windows installation, actual voice output and live AI response latency still require acceptance testing. Do not claim a zero-bug production release.

## v17.5 — Persistent control plane and prepared question sets

### Deploy to the existing installations
1. Back up the existing repositories and server projects, including Script Properties. Publish this complete client release to the existing User and Developer GitHub Pages paths; retain the existing origin/path, API configuration, browser profile and local storage. Do not uninstall or clear user data. If needed, use the same-origin `update-recovery.html?_u=175`.
2. In the **existing canonical OTP/control-plane Apps Script deployment** (the endpoint already used by the app), update `backend/ContentSync.gs`, add `backend/Preparation.gs` and `backend/ControlSessions.gs`. Keep the existing OTP, mail, authorization, PDF and other application handlers. Ensure its existing JSON doPost dispatcher calls `var shared = handleUpscmonContent_(q); if (shared) return shared;` before other routes, where q is the parsed request. Do not replace the OTP server with the Study gateway. Preserve the existing ADMIN_TOKEN and canonical endpoint; do not place the Admin token or server secrets in public client files.
3. Run `setupUpscmonPreparationStorage()` and `setupUpscmonControlSessions()` once in that server project as the deployment owner. The former makes a private server-owned question library folder (requires server owner Drive authorization; no end-user Drive account/permission or client Drive integration). The latter provisions the existing server's signing secret only if absent. Keep these properties and files across upgrades. Deploy a new version of the **existing** Apps Script deployment, not a second disconnected URL.
4. For server-authenticated installed-device monitoring and targeted commands, integrate the existing OTP success handler: only after a real server-verified Aspirant identity and role, include `response.controlSessionToken = issueUpscmonControlSession_(verifiedEmail, 'Aspirant', verifiedDeviceId)` (the device ID is supplied in the OTP verification request; validate it and bind it to the verified session). Revoke the verified session through `revokeUpscmonControlSession_(verifiedSessionId)` on the server's confirmed logout/ban path. Never expose either helper as an unauthenticated action. Existing users retain their login; they obtain a control credential on their next genuine supported OTP login. The existing OTP project's source is not included in this release; these integration steps and server-side role enforcement must be completed and verified at deployment. The older local-only session/ban/intruder/feedback controls are retained, not represented as fully migrated server features.
5. Separately update the **existing Study gateway** with this release's `backend/Code.gs`, retaining existing keys and configuration. `STUDY_DAILY_CALL_LIMIT` is configurable in its server Script Properties (default 100, maximum 10,000); choose only a limit appropriate to the actual AI service quotas/costs. Keep its endpoint unchanged.
6. Optional real-time invalidation: set a high-entropy random `UPSCMON_INVALIDATION_TOPIC` in the canonical control-plane Script Properties. The public ntfy topic must carry only revision/type hints, never content, identities, tokens or targeting data; the client fetches authoritative data from the canonical endpoint after receiving a hint. This optional external service needs outbound connectivity. If missing/unavailable, foreground revision polling (normally approximately 5 seconds), focus/reconnect refresh, and same-origin broadcast/storage refresh continue. Device/network suspension, quota, offline states and closed apps can delay updates. Test with two separate signed-in devices, not merely two tabs.

### Control plane behavior and protection
- Shared notifications, deletion/clear, newspapers, shared syllabus metadata, releases and safe public commands use the same persistent catalog, revision and scope; stale legacy publication data cannot resurrect a tombstone. Personal score notifications and progress remain separate. Legacy clients receive the compatible content projection. A publication is confirmed only after server acknowledgement. File hosting still must provide a durable reachable file.
- Authenticated monitoring/targeted actions require the OTP integration above. The installed/online status is a time-limited server lease, not a claim that an offline/uninstalled device can be contacted immediately. Public/targeted commands acknowledge refresh/sync/update-check requests; they do not execute arbitrary JavaScript from the network. A reload request is presented without discarding unsaved work. Remote bug fixes go through the existing verified hosted release mechanism; existing local developer patch tools are retained. The older local-only controls have not all been migrated.
- The contract file and release verifier protect the stable endpoint, schema, collection/property names and compatibility projection against accidental release drift. Always run `python refresh_hashes.py` before packaging; it invokes `verify_control_contract.py` and regenerates shell hashes. This is a release guard, not an unchangeable server or guarantee against deliberate modifications. Intentional endpoint/storage migrations need a reviewed data migration and compatibility tests, not a mere config reset.
- The Apps Script implementation is bounded and quota-sensitive; usage beyond current property storage/throughput limits requires a scalable persistent database with authenticated subscriptions. It refuses writes rather than silently deleting data to make room.

### Default set preparation
- For each selected target year and language, the built-in syllabus enumerates 187 chapters and 160 paper/difficulty/focus combinations (8 paper choices x 4 difficulties x 5 focus settings). This release bundles two complete 30-question Polity chapter seeds. It provides the generation, validation, durable storage, coverage/prepare/resume/stop controls, not the other 345 already researched sets. The actual AI service and server credentials are necessary for that work; no fabricated questions or completion counts are included.
- In Developer Section > Default question preparation, select the target exam year and language, Check coverage, then Prepare all first sets. Keep the Admin app open/online; the resumable queue skips exact ready records and stops safely on failure/quota. Repeat per supported exam year/language. Current-affairs focused paper defaults use a weekly date identity and need refreshed preparation. Added/changed chapter configurations are checked by their fingerprint. Only complete validated exact sets are accepted; user-specific history is not published as a shared default.
- A ready cached default loads without generation. A missing default can still be generated on demand, so first network access or missing data is not guaranteed zero wait. After the first chapter answer, the app prepares the next distinct 30-question batch in the background while open/online; manual Generate More reuses it when ready. Existing manual generation and explicit offline controls remain. Single-flight requests join equivalent active work; no automatic 30-second generation retrigger. Progress counts accepted question groups, with cancellation and one bounded wait (up to 90 seconds for chapter generation, 150 seconds for larger paper generation). Explicit retry may resume validated missing slots; existing complete sets remain intact.

### Release qualification
- Local automated fixtures and a browser smoke test cover generation, prepared-set reuse/prefetch, update, login, language, notifications, canonical revisions, authorization and monitoring/commands. Production OTP integration, real hosted backend and file links, physical Android/Windows cross-user delivery, actual AI research quality/latency, and bulk preparation are not live verified. Verify those before treating this as a complete production acceptance. No absolute 100% uptime, permanent immutability, instant offline delivery, or zero-regression claim is warranted.

## v17.6 — ntfy outage protection and durable sync

### Deployment
- Publish the entire v17.6 ZIP (both User/Developer clients on their existing origins), keeping user login, data, endpoints and existing configuration. If needed open `update-recovery.html?_u=176` on the same origin and in the existing browser profile. Do not clear localStorage or uninstall the application.
- In the **existing canonical OTP/control-plane Apps Script project**, replace `backend/ContentSync.gs` and add `backend/CloudRelay.gs`. Retain existing OTP, feed, PDF and authorization routes, ADMIN_TOKEN, Preparation.gs and ControlSessions.gs. Keep the same deployment URL, and update the existing deployment to a new version. The current JSON dispatcher must call `handleUpscmonContent_(q)` as described in v17.5. Do not replace this project with the separate Study gateway.
- The new private snapshot relay uses the server-owned private folder already initialized by `setupUpscmonPreparationStorage()`. Run that setup only if the property is not configured and authorize Drive access as the server owner, not as an app user. Keep this folder private. No end-user Drive integration has been added. Existing deployment configuration and Admin token are required. The relay retains the newest snapshot per verified Admin device (up to 16 devices, 256 KB per snapshot), strips vault/password hashes, OTPs, tokens and other credential fields, and refuses oversize/capacity writes rather than deleting stored snapshots. It has no public read endpoint.
- The current canonical shared catalog remains primary for public notifications, newspaper metadata and release announcements; legacy Admin publications can use the existing authenticated feed if the shared catalog is unavailable. Canonical permanent validation errors are retained for correction rather than bypassed. This depends on the existing server acknowledging the write. The private snapshot uses the new relay, never a public ntfy write. Older snapshots can still be read by the Admin for migration when the legacy transport is reachable. Existing legacy non-catalog events retain their bounded ntfy route and local outbox; if ntfy remains blocked, those events remain pending. Newspaper binary file hosting is independent of sync metadata and must be reachable.

### Behavior and recovery
- The overlapping snapshot retry wrapper and the rapid 450/1100 ms nested retry sequence were removed. Failed or intentionally skipped snapshots do not trigger additional timer chains. Concurrent sends share a single route gate; the outbox drains at most six eligible entries per pass. Exponential delay with jitter starts around five seconds and increases to a roughly five-minute ceiling, with a minimum two-minute circuit pause after three consecutive transport failures and a 15-minute per-entry pause after six failed attempts. Valid Retry-After delays are respected (up to 24 hours). A successful probe resets the circuit. Pending events remain available for future recovery; no endless immediate retry loop.
- All ntfy metadata requests in this sync path, health probes, and native SSE reconnect attempts respect the common persisted cooldown. The native SSE is explicitly closed on error; the authenticated backend feed poll remains alive, and optional invalidation hints also reconnect only after cooldown. General browser network diagnostics can still show each actual failed request, but repeated app diagnostics are deduplicated for five minutes and do not generate another runtime alert.
- The durable queue is saved before sending, mirrors to IndexedDB, restores persisted entries, and removes only confirmed event IDs (not a stale full-queue copy captured before the network request). The previous silent last-40 truncation was removed. Matching session heartbeat/snapshot requests coalesce; independent publications do not. Where supported, Web Locks coordinate cross-tab drains and short queue mutations. If both storage mechanisms fail, the UI warns to keep the app open and retry; an in-memory copy is not guaranteed durable. Delivery is at least once; backend IDs and timestamps protect against duplicate writes when supported. Existing queue entries previously truncated by an older app cannot be reconstructed.
- Manual Cloud Sync and Repair remain; they do not override a real rate-limit or reset an active queue lock. Visible Offline/Pending/cooldown statuses are not confirmations of publication. Network restoration, app focus and the bounded foreground scheduler retry eligible work. A blocked/closed/suspended browser cannot guarantee instant delivery.
- Text-only ntfy POSTs use a string body with no new custom headers; byte size (UTF-8 rather than JS character count) is checked. Oversize unsupported legacy events remain queued with a reason. The original fetch rejection alone cannot distinguish CORS, network filtering, ISP/adblocker, DNS/TLS issues, or provider failure. Inspect the user's browser network panel on the real affected device to establish that cause.

### Qualification
- Controlled automated checks cover failed concurrent sends, persisted cooldown, rate limits, reconnect, independent backend fallback, storage recovery, concurrent enqueue, snapshot authorization/privacy, native SSE teardown, diagnostics de-duplication, shared content, existing question generation and updater regression. Production ntfy reachability and actual Apps Script deployment/physical Android and Windows devices remain unverified. The local GUI smoke run was unavailable in this execution environment; this release is qualified by simulated browser/client tests, not live GUI/device tests.

## v17.7 — Admin token save/verification repair
- Publish this complete release to the existing User and/or Developer GitHub Pages installation paths. Do not clear site data or uninstall. Use the same browser profile; the original repository-scoped `upscmon_admin_token` storage key and current Admin token are preserved. If needed, open the existing origin's `update-recovery.html?_u=177`.
- In Developer Section, paste the existing Apps Script ADMIN_TOKEN and press Save once. The original input is cleared only after an exact storage read-back. Blank Save, double-click, and pressing Enter during verification cannot erase a saved token. If a storage write fails or cannot be read back, the typed input remains and the controller attempts to preserve the previously confirmed local token. Browser quota, blocked storage, site-data deletion or private browsing still may prevent durable storage; the app reports this instead of claiming success. The token remains repository/browser-profile local, as in the earlier version.
- **Saved locally** means precisely local read-back succeeded, not that the server has accepted it. **Saved & verified** requires an authenticated response from the canonical Apps Script endpoint. The Verify Token control can recheck without re-entering the secret. A rejected credential, missing ADMIN_TOKEN server property, missing backend add-on and network failure have different status messages. No token value is put into status messages or logs.
- The new non-mutating `admin_token_check_v1` action in `backend/ContentSync.gs` authenticates against the existing ADMIN_TOKEN Script Property, with the same canonical `upscmon` scope and schema. It returns only a verification acknowledgement rather than private records. Older compatible v17.5/v17.6 servers can verify via their already authenticated `control_status_v1` route; an unrecognized deployment is not represented as verified.
- For the dedicated verification route, update ContentSync.gs in the **existing canonical OTP/control-plane Apps Script** (not the Study gateway) and deploy a new version using the existing URL. Preserve all existing properties, OTP/feed handlers and CloudRelay.gs/Preparation.gs/ControlSessions.gs. If the earlier screen reports “Content sync add-on is not deployed,” complete the v17.5/v17.6 backend integration steps as well. No new Admin token is required unless the existing one is incorrect/compromised.
- Tests exercise actual scoped-storage wrappers, normal and duplicate-click saves, blank input, silent/exception storage failures, read-back mismatch/rollback, reload, offline and old-backend compatibility, authorization, and backend verification response semantics using controlled fixtures. Actual installed-device storage behavior and live Apps Script token acceptance must still be checked on the user's deployment. The exact cause of the reported device failure cannot be established remotely from the status alone.

## v17.8 — Cloud fallback, protected language, presence ledger, and math

Publish all extracted release files together at the same GitHub Pages path. Keep the
existing ai-config.js control endpoint and all current Apps Script properties, Admin
token, authentication secret, existing question library folder and catalog intact.
Do not clear local storage, uninstall the app or reset user learning history.

**Backend upgrade is required for new verified presence and private legacy-event
fallback.** In the existing Google Apps Script project used by the app, update
ContentSync.gs, ControlSessions.gs and CloudRelay.gs to the included versions
(also retain Preparation.gs and your OTP handler). Preserve the existing
handleUpscmonContent_(q) routing from doPost, and the successful server OTP
verification integration that returns the signed control session token from
issueUpscmonControlSession_(verifiedEmail, 'Aspirant', verifiedDeviceId).
If not already set up, run setupUpscmonControlSessions and
setupUpscmonPreparationStorage once as the backend owner. Never regenerate an
existing session signing secret or delete the existing folder/property values.
Deploy a **new version of the existing Web App deployment** so its /exec URL is
unchanged. Use the same Admin token. An older session without a server-signed
control token must complete its next genuine OTP sign-in before being counted
as verified, without resetting its study data.

- Login, foreground workspace entry, navigation, focus, online recovery and heartbeat
  report private verified session/activity state; pagehide and visibility changes
  report close/background best-effort. Logout receipts retry from a scoped local
  outbox. The private ledger is separate from the legacy active-session list and
  survives Clear Logged-Out. Present/Past counts are distinct accounts, not device
  rows. Past means ever recorded by this ledger, including current accounts.
  Present authenticated means last known signed in with an unexpired server
  credential; Present Active means last known inside workspace; Online is a
  recent foreground heartbeat (75-second lease), Offline/Background is last-known.
  A disconnected, force-killed or sleeping device cannot publish instant telemetry;
  the lease/cached timestamp communicates uncertainty. The Admin view checks the
  shared backend every five seconds while open/online. History before this
  release cannot be reconstructed as verified from unsigned local records.
- Confirm Cloud Sync by checking the shared catalog and acknowledged Admin snapshot
  with the queue empty. When ntfy is unavailable, supported legacy private registry
  events use the new Admin-only journal. A blocked ntfy route stays in cooldown;
  unsupported, unverified or oversized items remain in the durable queue, never
  falsely marked delivered. A full private ledger/journal returns a capacity error
  rather than deleting existing data. Owner-side storage monitoring is necessary.
- The login, entry/permissions and Developer screens retain fixed English UI; the
  saved study language is applied only inside the authenticated Aspirant workspace.
  User-entered names, feedback, file titles and source material are not translated
  merely because they happen to appear in Admin. Normal and uploaded-file replies
  share escaped structured Markdown and the same reply card/sanitizer.
- KaTeX is embedded in the app shell; no additional CDN needed. Native MathML is
  rendered in supported browsers after text rendering. Malformed formulas are
  isolated with readable fallback, and raw source remains available to chat history
  and speech. The parser cannot repair a model's incorrect arithmetic.

**Deployment checks:** In Developer, use Check Backend & OTP and Cloud Sync. On a
second device sign in as an Aspirant with a genuine OTP, pass the entry screen,
open a section, background/restore it and sign out. Observe the four counters,
online/offline badge, and timestamp. Upload a test newspaper/notification and
check the User UI on another device. Switch EN/HI/BN in User, revisit login and
Developer to verify English-only controls. Attach a representative PDF and test
headings, citations, readable body, voice and history. Solve a CSAT item with
fractions/inline math and a malformed equation. Validate actual Windows and
Android installations before broad rollout.

## v17.9 — Manual generation timer

Manual Syllabus chapter, Expected Questions and AI Paper generation use the actual
elapsed time from the user's click. The old Expected Questions 35-second forced abort
is removed. The foreground job has no fixed total generation deadline and does not
re-submit in-flight requests on a periodic timer. A foreground click can join/promote
the same background preparation job; the background-only budget remains unchanged.

A completed provider response that leaves missing/invalid slots can request just those
slots again within the same manual job (maximum three attempts per slot). Only a complete
validated set is published. Provider quota/auth/network errors and nonresponsive requests
remain real errors, rather than endless spinners. A single foreground gateway request
has a defensive 150-second transport timeout; the existing backend may have a shorter
server-side limit. Cancellation remains available. Previously completed archives and
prepared Batch #1 remain intact. No backend/configuration or storage-key change is
needed for this update; publish the entire verified release on the same path.

Test: manually generate Expected and chapter questions with a slow service, allow the
timer to pass 30, 35 and 90 seconds, check it keeps increasing and the generation button
remains disabled, verify only 30 validated items appear, and test Cancel plus actual
quota/network errors. The update does not promise that a broken or unavailable AI
provider can produce questions.

## v18.0 — Shared presence and independent delivery queue

### Required deployment (same existing URL and data)
1. Extract all release files and publish to the same GitHub Pages path. Do not clear site data.
2. Open the **existing OTP/control Apps Script project**, not the separate AI proxy.
   Replace its `ContentSync.gs`, `ControlSessions.gs`, and `CloudRelay.gs` with the
   included files; retain `Preparation.gs` (or install the included version if missing).
   Add `ControlGateway.gs`. If your existing `doPost(e)` already dispatches content and
   calls `issueUpscmonControlSession_` only after genuine server OTP verification, you may
   continue using it; for automatic registration at verification, use the gateway wrapper.
   Rename the existing `doPost(e)` to `upscmonExistingDoPost_(e)`, then add exactly one:
   ```javascript
   function doPost(e) {
     return upscmonCanonicalDoPost_(e, upscmonExistingDoPost_);
   }
   ```
   **Do not replace the existing OTP handler with the AI proxy Code.gs.** The wrapper
   delegates all unrelated actions and does not change existing OTP validation. It adds a
   monitoring credential only when the existing trusted server OTP handler reports
   `otpServer:true, valid:true` for the verified Aspirant email/role/device. A legacy
   client-generated/email-only OTP gateway does not establish server-authenticated presence;
   upgrade its OTP verification before using verified counts. Do not issue tokens from
   client-supplied email alone. Keep Admin tokens and signing secrets private.
3. Run `setupUpscmonControlSessions` and `setupUpscmonPreparationStorage` once if not already
   configured. Existing secrets/folder IDs are retained. Deploy a new version of the **same**
   Web App deployment so the /exec URL and all storage keys remain unchanged.
4. In the Developer Section, verify the already-saved Admin token and select **Retry Presence**.
   Confirm "Shared backend · verified" and server timestamp. Sign in through real OTP on
   a separate browser/device and enter the user workspace. Compare counters on the Admin
   device after the next heartbeat/presence fetch (normally ~5 seconds plus network time).
   Existing signed-in users with valid signed session tokens restore automatically. Old
   email-only sessions without a signed token need genuine server OTP sign-in at their
   next login; they cannot safely be counted from local records or silently authenticated.
5. Open **Pending cloud events (separate from presence)** and select **Repair Cloud** or
   **Cloud Sync**. Eligible pending writes retry through the authenticated catalog, private
   snapshot/event relay, verified presence, and existing feed. Only a positive server
   acknowledgement removes an item. If anything remains, inspect the per-action English
   status; unsupported/unauthenticated or oversized legacy events need their original
   backend, valid authentication or a migration. Never clear pending events merely to make
   the count zero. A failed ntfy connection does not invalidate successful presence reads.

### Semantics and limits
The four counters are distinct verified aspirant email accounts, not browser records.
Recently Online Devices counts distinct verified devices (including ordinary browser clients),
not local admin activity or just installed browsers. Online/Offline is from the shared
ledger at server timestamp; foreground heartbeat leases expire after 75 seconds, and an
offline/backgrounded workspace is last-known, not evidence of real-time offline activity.
Current authenticated sessions expire with the server-issued credential; history is retained.
Clear Logged-Out retains its legacy cleanup behavior and does not destroy verified historical
account counts. Sign Out ALL, individual sign-out and ban/unban events also update the
authenticated ledger; the existing feed remains for older clients and pending delivery is
reported separately. Local legacy device-control records remain clearly labeled, while
verified remote user/device records are available in their own list. Server snapshots are
cached by Admin identity/endpoint; unreachable/unconfigured backend shows the previous
verified numbers as stale or an unavailable state (never local counts as global counts).
Presence polling is single-flight and independent of the ntfy circuit breaker.

Apps Script property and request quotas still apply. Closed/suspended or disconnected clients
cannot send live heartbeats. The actual installed Admin device's queue cannot be inspected
from this release package, and the 12 pending items in the reported screenshot cannot be
claimed cleared without acknowledgements on that device. The deployed backend, physical
Android/Windows clients, and external transport acceptance require production verification.

## v18.1 — Owner-confirmed Apps Script endpoint correction

The owner supplied the existing deployed OTP/control Web App URL after v18.0 showed
"Saved locally · backend not deployed". v18.0's hardcoded default differed from
that supplied endpoint.

- The default OTP backend and explicit shared-control endpoint now use the owner's
  supplied /exec deployment. Server OTP, private feed requests and shared presence
  all target this canonical URL; known prior built-in webhook URLs in saved settings
  migrate automatically. Other optional email settings and the separate AI and Study
  gateways remain unchanged. The active endpoint is displayed under Live developer
  commands for comparison. There is no replacement of the deployed Apps Script
  code or Admin token required merely to install this frontend URL correction.
- The existing UPSCMON_v18.0_Complete_Apps_Script_Code.txt must already have been
  installed and setupUpscmonBackend executed and redeployed on the supplied URL.
  If no verified server response is obtained, inspect the existing deployment's
  version and execution log rather than generating a new token.
- Previous local catalog snapshots are preserved until the first successful full
  catalog response from the approved backend, and any nonempty mismatched catalog
  is archived locally before changing the revision sequence. Do not automatically
  rerun commands or release metadata from a prior deployment. Admin can explicitly
  use Publish saved older editions to republish accessible archived newspaper
  metadata. Other archived catalog content is not automatically transferred between
  independent server databases; existing study progress and local outboxes remain.
  Newly issued presence credentials carry issuer endpoint metadata. Old valid
  sessions may continue, but aspirant accounts without a verified token from this
  backend need a genuine OTP sign-in before appearing in verified global counts.
- Publish the complete ZIP at the same existing GitHub Pages repository path; use
  the same build for any separate Developer installation if applicable. Check
  the version and then Verify Token / Retry Presence / Repair Cloud; do not reset
  local storage or uninstall. Frontend compatibility and update hashes are verified
  locally, but live Google Apps Script deployment and actual pending queue
  acknowledgements still require verification on the installed user device.

## v18.2 — Hindi Faculty and shared presence diagnostic

Deploy the app files as usual to the existing UPSCMON GitHub Pages repository. The control endpoint, storage schema, question batching, and user data keys are unchanged.

**Existing OTP Apps Script project:** use the separately delivered complete v18.2 Code.gs text file. Back up the current Code.gs first. Replace its contents with the complete integrated code; do not add the separate backend modules again. Keep the existing Script Properties (especially ADMIN_TOKEN, session signing secret, and private folder ID). Run `setupUpscmonBackend` in the editor, then **Deploy → Manage deployments → Edit → New version → Deploy**. Keep the web-app URL and access settings already used by the app.

Open the exact existing /exec URL with `?action=upscmon_health_v2`. Expected JSON: `backendBuild: "upscmon-presence-v182"`, `presenceReady: true`, `privateRelayReady: true`. If the response is only otp-v2, the updated deployment has not been confirmed. In the Developer Section click **Verify Token**, then **Retry Presence**, then **Repair Cloud**. Keep all pending events until acknowledged. The legacy feed is not implemented in this integrated OTP backend; canonical shared content and verified control receipts are authoritative for updated clients.

Current/past counts include only server-verified OTP sessions recorded by this backend. Older known session metadata from the original SESSIONS registry is shown separately, explicitly unverified. Users with an old unsigned login may need one fresh OTP login; never force logout simply for migration. Unrecorded past activity cannot be reconstructed. The queue is not manually cleared; unsupported actions stay pending with an error, and verified control delivery no longer depends on ntfy or the unsupported legacy feed. Test with two independent aspirant accounts/devices (login, enter workspace, background, logout, search, show all devices) before considering production verification complete.

## v18.3 — Authenticated private aspirant-profile queue repair

The pending `upsert_aspirant_profile` events now migrate through `cloud_profile_put_v1` (not the public ntfy topic). Old ntfy retry timestamps are reset once; existing queue data is retained until a matching private durable receipt. The green cloud read indicator no longer masks unresolved writes. Verified profile reads are scoped to the signed OTP account; authenticated Admin may import legacy local pending records. Old writes preserve existing newer profile metadata and missing cumulative study records. No session history or storage keys are reset.

Replace the existing OTP project Code.gs with the separately delivered complete v18.3 script. Since v18.2 setup was successful, existing Script Properties and the existing private folder are reused; no new setup, token, or URL is needed. Save and deploy a **New version** of the existing deployment. The existing /exec?action=upscmon_health_v2 now reports `backendBuild: "upscmon-presence-v183"`, `privateProfileReady: true`, and the unchanged presence/private relay readiness flags. Upload the v18.3 app files as usual. In Developer Section use Verify Token and Repair Cloud; expand Pending cloud events to check any remaining error. Never manually clear the outbox or browser storage. Once the profile backend is updated, the same signed app session and current credentials continue to work.

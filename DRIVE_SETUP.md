Google Drive is mandatory for aspirants. Before publishing, create a Google OAuth web application client in Google Cloud, enable Drive API, configure consent screen and authorized JavaScript origin https://hwork1651.github.io, and replace the empty window.UPSCMON_DRIVE_CLIENT_ID in ai-config.js with the public client ID. Add test users if consent screen is in testing. Run python refresh_hashes.py after editing. Without configuration aspirants cannot enter. Access tokens are in memory and authorization is required after reload/expiry. Drive backup is not implemented by this change. Developer login is unaffected.

Version 7.2: Google account selection uses the login email hint; verified email must match the current login and session ID. A new attempt clears previous authorization. A valid public OAuth client ID remains mandatory. No backup or cross-device storage is added.

Version 7.3: supplied public OAuth client ID configured. Verify authorized origin, Drive API, consent audience and test users in Google Cloud. Live authorization not tested. Backup and restore not implemented.

Version 7.4: Admin can check Client ID format and export ai-config.js. Publish it to GitHub and run refresh_hashes.py on the release before committing both files. Existing online clients fetch published configuration on load, focus and reconnect. This is not direct server-side publishing. No OAuth secret is needed. Actual authorization and backup remain unverified.

Version 7.5: supplied Client ID is also embedded as a fallback in index.html; published ai-config.js takes precedence. Service worker release signature aligned with version manifest. Live OAuth and backup remain untested; backup is not implemented.

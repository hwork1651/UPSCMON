# Global Master AI v6.7
1. Rotate the previously shared Google key. Install Wrangler and run `npx wrangler login` in backend/.
2. Run `npx wrangler kv namespace create AI_CONFIG` and replace the placeholder namespace ID in wrangler.toml.
3. Run `npx wrangler secret put ADMIN_TOKEN` and enter a long random private token. Deploy with `npx wrangler deploy`.
4. Set the HTTPS worker URL in ai-config.js. Run `python refresh_hashes.py` in the app folder before publishing all app files in one GitHub commit.
5. In Developer Section enter the new Google key and click Save & Sync All Users. Enter the administrator token when prompted. The worker tests the key before storing it in private KV. Allow up to 60 seconds for propagation. Test on two devices.
Never publish the key or administrator token. KV is access-controlled but not a dedicated secrets vault. Gateway has per-IP limits and origin filtering, not end-user authentication; add verified user authentication and global budget controls before public use. Provider model availability varies. Live deployment and AI calls are unverified.

All Google AI requests are routed through the configured gateway, including image AI. Image and voice model support depends on the Google provider and account. No user key is required.

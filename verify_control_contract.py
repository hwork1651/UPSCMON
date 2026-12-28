"""Fail release preparation on accidental canonical control-plane contract drift.
For an intentional endpoint/namespace migration, preserve deployed server data first.
This guard is not a security boundary against someone who can rewrite the repository.
"""
import pathlib,re,json
root=pathlib.Path(__file__).resolve().parent
c=json.loads((root/'CONTROL_PLANE_CONTRACT.json').read_text())
html=(root/'index.html').read_text()+(root/'upsc-app-309.js').read_text();config=(root/'ai-config.js').read_text();server=(root/'backend/ContentSync.gs').read_text()
checks=[
 (f"const DEFAULT_APPS_SCRIPT_OTP_URL = \"{c['defaultControlEndpoint']}\"" in html,"Default control endpoint changed"),
 (re.search(r'window\.UPSCMON_CONTENT_ENDPOINT\s*=\s*["\']([^"\']*)["\']',config).group(1)==c["explicitContentEndpoint"],"Explicit control endpoint changed"),
 (f"SCOPE='{c['scope']}', schema={c['catalogSchema']}" in html,"Client scope/schema changed"),
 (f"q.scope !== '{c['scope']}' || q.schema !== {c['catalogSchema']}" in server,"Backend scope/schema changed"),
 (c['publicStoragePrefix'] in server and c['publicRevisionKey'] in server,"Backend persistent namespace changed"),
 (c['clientSnapshot'] in html and c['legacySnapshot'] in html and c['outbox'] in html,"Client durable keys changed"),
 (c['questionStorageFolderKey'] in (root/'backend/Preparation.gs').read_text(),"Server question folder key changed"),
 (c['sessionSecretProperty'] in (root/'backend/ControlSessions.gs').read_text(),"Server session secret key changed"),
 ('catalogProtocol:2' in html and 'q.catalogProtocol===2' in server,"Legacy projection contract changed")]
errors=[msg for ok,msg in checks if not ok]
if errors:raise SystemExit("Control contract guard failed: "+"; ".join(errors))
print("Control plane contract verified (stable data namespace, endpoints, compatibility projection).")

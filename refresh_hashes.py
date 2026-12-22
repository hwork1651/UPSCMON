import json, hashlib, pathlib
p=pathlib.Path(__file__).resolve().parent
import runpy
if (p/"verify_control_contract.py").exists():runpy.run_path(str(p/"verify_control_contract.py"),run_name="__main__")
f=p/'version.json'; j=json.loads(f.read_text())
for k in j['shellHashes']: j['shellHashes'][k]=hashlib.sha256((p/k.split('?')[0]).read_bytes()).hexdigest()
f.write_text(json.dumps(j,indent=2))

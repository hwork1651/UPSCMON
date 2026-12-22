import json, hashlib, pathlib
p=pathlib.Path(__file__).resolve().parent
f=p/'version.json'; j=json.loads(f.read_text())
for k in j['shellHashes']: j['shellHashes'][k]=hashlib.sha256((p/k.split('?')[0]).read_bytes()).hexdigest()
f.write_text(json.dumps(j,indent=2))

"""Validate release identity and refresh hashes before publishing."""
import json, hashlib, pathlib, re, runpy
p=pathlib.Path(__file__).resolve().parent
if (p/"verify_control_contract.py").exists():
    runpy.run_path(str(p/"verify_control_contract.py"),run_name="__main__")
f=p/'version.json'
j=json.loads(f.read_text())
n=j["versionNum"]
sig=j["buildSig"]
def exact(name, pattern, expected):
    values=re.findall(pattern,(p/name).read_text(),re.MULTILINE)
    if values != [expected]:
        raise SystemExit(f"Release identity mismatch in {name}: {values!r}; expected {expected!r}. No hashes written.")
if type(n) is not int or n<1 or j["versionLabel"]!=f"v{n//10}.{n%10}":
    raise SystemExit("Invalid release version or label.")
if not re.fullmatch(r"[-A-Za-z0-9_.]{1,120}",sig):
    raise SystemExit("Invalid release build signature.")
exact("index.html",r'const APP_RUNNING_VERSION_NUM\s*=\s*(\d+)\s*;',str(n))
exact("index.html",r'^\s*const CURRENT_APP_BUILD_SIG\s*=\s*"([^"]+)"',sig)
exact("index.html",r'const APP_RUNNING_BUILD_SIG[^;]*:\s*"([^"]+)"\s*;',sig)
for name in ("index.html","update-recovery.html"):
    exact(name,r"""const version=recovery\?0:(\d+), build=recovery\?'':"([^"]+)""" + '"',(str(n),sig))
exact("sw.js",r"const BUILD = '([^']+)'",sig)
exact("sw.js",r"const V = 'upscmon-v(\d+)-release-'",str(n))
exact("sw.js",r"manifest\.versionNum!==(\d+)",str(n))
# Prevent a release from accepting mismatched entry points or damaged speaker files.
import base64
html=(p/'index.html').read_text()
for name in [f'whiteboard-{n}.js',f'upsc-app-{n}.js','ai-config.js']:
    sri=base64.b64encode(hashlib.sha256((p/name).read_bytes()).digest()).decode()
    if f'src="./{name}" integrity="sha256-{sri}"' not in html:
        raise SystemExit(f"Check HTML integrity attribute for {name} before publishing.")
samples=json.loads(re.search(r'const sampleData=(\{.*?\});', (p/f'whiteboard-{n}.js').read_text())[1])
if len(samples)!=6 or any(hashlib.sha256(base64.b64decode(data.split(',')[1])).hexdigest() not in html for data in samples.values()):
    raise SystemExit('Six-profile voice sample mismatch')
for name in ['index.html','update-recovery.html']:
    files=re.search(r"const files=(\['.*?\]);",(p/name).read_text())[1]
    if json.loads(files.replace("'",'"'))!=json.loads(re.search(r'const SHELL = (.*?);',(p/'sw.js').read_text())[1].replace("'",'"')):
        raise SystemExit("Inconsistent recovery shell")
if f'edition:{n},' not in (p/f'whiteboard-{n}.js').read_text():
    raise SystemExit('Classroom edition mismatch')
if set(re.findall(r'edition[!=]+(\d+)',(p/f'upsc-app-{n}.js').read_text()))!={str(n)}:
    raise SystemExit('Classroom loader mismatch')
for k in j['shellHashes']:
    j['shellHashes'][k]=hashlib.sha256((p/k.split('?')[0]).read_bytes()).hexdigest()
f.write_text(json.dumps(j,indent=2)+'\n')
print(f"Release {j['versionLabel']} verified: HTML, recovery, worker, manifest and hashes agree.")

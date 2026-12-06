"""Static repository checks. Does not simulate or send WhatsApp messages."""
from pathlib import Path
import json
import re
import struct
import subprocess
import shutil

ROOT = Path(__file__).resolve().parents[1]
manifest = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))
assert manifest['manifest_version'] == 3
assert re.fullmatch(r'\d+(?:\.\d+){0,3}', manifest['version'])
assert set(manifest['permissions']) == {'activeTab', 'scripting'}
assert manifest['host_permissions'] == ['https://web.whatsapp.com/*']
paths = [manifest['background']['service_worker'], *manifest['icons'].values(),
         *manifest['action']['default_icon'].values()]
for entry in manifest['web_accessible_resources']:
    paths.extend(entry['resources'])
for path in paths:
    assert (ROOT / path).is_file(), f'Missing manifest resource: {path}'
for size, name in manifest['icons'].items():
    data = (ROOT / name).read_bytes()
    assert data[:8] == b'\x89PNG\r\n\x1a\n'
    assert struct.unpack('>II', data[16:24]) == (int(size), int(size)), name
html = (ROOT / 'studio.html').read_text(encoding='utf-8')
for path in re.findall(r'(?:src|href)="([^"]+)"', html):
    if not path.startswith(('https://', 'http://', '#')):
        assert (ROOT / path).is_file(), f'Missing HTML resource: {path}'
assert f'v{manifest["version"]}' in html
node = shutil.which('node')
if not node:
    raise SystemExit('Node.js is required for JavaScript syntax checks.')
for path in sorted(ROOT.glob('*.js')):
    subprocess.run([node, '--input-type=module', '--check'], input=path.read_bytes(), check=True)
    print(f'PASS JS syntax: {path.name}')
print('PASS manifest, declared resources, icons, HTML references and version')
print('Static checks only: no live browser, WhatsApp delivery or security audit.')

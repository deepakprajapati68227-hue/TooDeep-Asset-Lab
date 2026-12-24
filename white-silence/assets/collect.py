import json, pathlib, urllib.request
root=pathlib.Path(__file__).resolve().parent
manifest=json.loads((root/'manifest.json').read_text())
for a in manifest['assets']:
 data=json.load(urllib.request.urlopen(a['api'],timeout=60))
 dest=root/'downloaded'/a['id'];dest.mkdir(parents=True,exist_ok=True)
 for key in (['hdr'] if a['use']=='lighting' else ['diff','nor_gl','rough']):
  formats=data.get(key,{}).get(a['resolution'],{})
  entry=next((formats[f] for f in ['hdr','jpg','png','exr'] if f in formats),None)
  if not entry: raise RuntimeError(f"Missing {a['id']} {key}")
  url=entry['url'];out=dest/url.split('/')[-1]
  urllib.request.urlretrieve(url,out)
  print(out,out.stat().st_size)

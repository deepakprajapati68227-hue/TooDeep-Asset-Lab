import json, pathlib, urllib.request
root=pathlib.Path(__file__).resolve().parent
manifest=json.loads((root/'manifest.json').read_text())
def get(url):
 return urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'TooDeep-WhiteSilence/1.0 (game asset collection)'}),timeout=60)
errors=[]
for a in manifest['assets']:
 try:
  with get(a['api']) as response: data=json.load(response)
  dest=root/'downloaded'/a['id'];dest.mkdir(parents=True,exist_ok=True)
  for key in (['hdr'] if a['use']=='lighting' else ['diff','nor_gl','rough']):
   formats=data.get(key,{}).get(a['resolution'],{})
   entry=next((formats[f] for f in ['hdr','jpg','png','exr'] if f in formats),None)
   if not entry: raise RuntimeError(f"Missing {a['id']} {key}")
   url=entry['url'];out=dest/url.split('/')[-1]
   with get(url) as response: out.write_bytes(response.read())
   print(out,out.stat().st_size)
 except Exception as e:
  errors.append(f"{a['id']}: {e}")
  print(errors[-1])
if errors: raise SystemExit(1)

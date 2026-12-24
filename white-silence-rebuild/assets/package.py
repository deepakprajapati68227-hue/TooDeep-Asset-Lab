import hashlib, json, pathlib, shutil, sys, zipfile
root=pathlib.Path(__file__).resolve().parent
source=root/'downloaded'
target=pathlib.Path(sys.argv[1]).resolve()
assets=target/'assets'
assets.mkdir(parents=True,exist_ok=True)
required=['winter-soldier','infantry-soldier','military-barracks-building','military-checkpoint','concrete-bunker','underground-bunker-room']
for name in required:
    p=source/(name+'.glb')
    if not p.is_file() or p.read_bytes()[:4]!=b'glTF':
        raise SystemExit('Missing or invalid required asset: '+name)
files=[]
for p in sorted(source.iterdir()):
    if p.is_file() and p.suffix.lower() in {'.glb','.jpg','.jpeg','.png','.hdr','.exr','.webp'}:
        shutil.copy2(p,assets/p.name)
        files.append({'name':p.name,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size})
(assets/'files.json').write_text(json.dumps([f['name'] for f in files]))
(assets/'checksums.json').write_text(json.dumps(files,indent=2))
shutil.copy2(root.parent/'mission'/'index.html',target/'index.html')
shutil.copy2(root/'manifest.json',target/'asset-sources.json')
print('Packaged',len(files),'assets')

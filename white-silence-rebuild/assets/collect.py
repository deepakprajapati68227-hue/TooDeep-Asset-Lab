import json, pathlib, urllib.request, struct
root=pathlib.Path(__file__).parent
out=root/'downloaded'
out.mkdir(exist_ok=True)
def fetch(url):
    req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
    with urllib.request.urlopen(req,timeout=40) as r: return r.read()
for name in ['snow_02','snow_05','factory_wall','concrete_floor_painted','painted_concrete','snow_field_2']:
    try:
        meta=json.loads(fetch('https://api.polyhaven.com/files/'+name))
        print(name,'available channels',list(meta))
        meta={k.lower():v for k,v in meta.items()}
        for channel in ['diff','diffuse','albedo','basecolor','nor_gl','rough','roughness','arm','ao','hdri']:
            options=meta.get(channel,{}).get('1k',{})
            for fmt in ['jpg','jpeg','png','hdr','exr','webp']:
                if fmt in options:
                    data=fetch(options[fmt]['url'])
                    (out/(name+'_'+channel+'.'+fmt)).write_bytes(data)
                    print(name,channel,len(data))
                    break
    except Exception as e: print(name,repr(e))
# Discover public model links from the publisher's own pages.
import re, html, urllib.parse
for page in ['https://vinish.dev/free-3d-models/soldiers','https://vinish.dev/free-3d-models/military-game-worlds/army-base-compound']:
    try:
        source=html.unescape(fetch(page).decode()).replace('\\/','/')
        urls=set(re.findall(r'https://models\.vinish\.dev/[^"\s<>\\]+?\.glb',source))
        print('Model links',page,sorted(urls))
        for url in sorted(urls):
            name=urllib.parse.urlparse(url).path.split('/')[-1]
            if any(k in name.lower() for k in ['winter','infantry','checkpoint','barracks','motor-pool']):
                data=fetch(url)
                if data[:4]!=b'glTF': raise ValueError('Not GLB '+url)
                (out/name).write_bytes(data)
                print('Downloaded model',name,len(data))
    except Exception as e: print('Model collection',repr(e))

for name in ['winter-soldier','infantry-soldier']:
    try:
        url='https://vinish-models.pages.dev/soldiers/'+name+'.glb'
        data=fetch(url)
        assert data[:4]==b'glTF'
        (out/(name+'.glb')).write_bytes(data)
        print('Downloaded model',name,len(data))
    except Exception as e: print('Model download failed',name,repr(e))

# Candidate URLs follow the working publisher CDN layout; validate before accepting.
for name in ['army-gate-checkpoint','army-barracks','army-watchtower']:
    for folder in ['military-game-worlds','army-base-compound','military-game-worlds/army-base-compound']:
        try:
            url='https://vinish-models.pages.dev/'+folder+'/'+name+'.glb'
            data=fetch(url)
            assert data[:4]==b'glTF'
            (out/(name+'.glb')).write_bytes(data)
            print('Downloaded building',name,url,len(data))
            break
        except Exception as e: print('Building candidate failed',url,repr(e))

# Inspect public Mint listing for model URLs; do not accept unverified licenses.
try:
    page='https://mint.gg/free-3d-models/collection/military-bases-and-bunkers/realistic'
    source=html.unescape(fetch(page).decode()).replace('\\/','/')
    links=sorted(set(re.findall(r'https?://[^"\s<>\\]+?\.glb(?:\?[^"\s<>\\]*)?',source)))
    print('Mint public GLB candidates',links[:30])
    print('Mint listing paths',sorted(set(re.findall(r'href="([^"]*free-3d-models[^"]*)"',source)))[:50])
except Exception as e: print('Mint discovery failed',repr(e))

for slug in ['military-barracks-building','military-checkpoint','concrete-bunker','underground-bunker-room']:
    try:
        page='https://mint.gg/free-3d-models/'+slug
        source=html.unescape(fetch(page).decode()).replace('\\/','/')
        print('Mint detail',slug,'CC0',bool(re.search(r'CC0|Creative Commons Zero',source,re.I)))
        links=sorted(set(re.findall(r'https?://[^"\s<>\\]+?\.glb(?:\?[^"\s<>\\]*)?',source)))
        print('Mint detail GLBs',slug,links[:10])
        for m in list(re.finditer(r'\.glb|downloadUrl|download_url',source,re.I))[:12]:
            print('Mint link context',source[max(0,m.start()-100):m.end()+120])
        if re.search(r'CC0|Creative Commons Zero',source,re.I) and len(links)==1:
            data=fetch(links[0])
            assert data[:4]==b'glTF'
            (out/(slug+'.glb')).write_bytes(data)
            print('Mint downloaded',slug,len(data))
    except Exception as e: print('Mint detail error',slug,repr(e))

for p in out.rglob('*.glb'):
    data=p.read_bytes()
    magic,version,length=struct.unpack_from('<4sII',data)
    assert magic==b'glTF' and version==2 and length==len(data),p
    size,kind=struct.unpack_from('<II',data,12)
    assert kind==0x4e4f534a
    model=json.loads(data[20:20+size])
    print(p, 'meshes',len(model.get('meshes',[])), 'animations',len(model.get('animations',[])))

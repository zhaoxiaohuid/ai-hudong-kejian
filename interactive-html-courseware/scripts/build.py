"""Package a reviewed course.json as standalone HTML. Requires Python 3.9+."""
import argparse
import base64
import json
import re
from pathlib import Path

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
TYPES = dict(png='image/png',jpg='image/jpeg',jpeg='image/jpeg',webp='image/webp',
             gif='image/gif',svg='image/svg+xml',mp3='audio/mpeg',wav='audio/wav',
             mp4='video/mp4',webm='video/webm',ogg='audio/ogg',m4a='audio/mp4',
             glb='model/gltf-binary',woff2='font/woff2',ipynb='application/json',csv='text/csv')

def must(ok,msg):
    if not ok:
        raise ValueError(msg)

def as_js(obj):
    return json.dumps(obj,ensure_ascii=False,allow_nan=False,separators=(',',':')).replace('<',r'\u003c')

def nonempty(x):
    return isinstance(x,str) and bool(x.strip())

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('course',type=Path)
    ap.add_argument('output',type=Path)
    ap.add_argument('--first',type=int)
    ap.add_argument('--last',type=int)
    args=ap.parse_args()
    root=args.course.resolve().parent
    def local(file):
        p=(root/file).resolve()
        must(p.is_relative_to(root) and p.is_file(),f'Missing or nonlocal file: {file}')
        return p
    course=json.loads(args.course.read_text(encoding='utf-8-sig'))
    pages=course['pages']
    must(nonempty(course['title']) and pages,'Empty course')
    nums=[p['no'] for p in pages]
    must(all(type(n)==int and n>0 for n in nums) and nums==sorted(set(nums)),
         'Source numbers must be positive, unique and in order')
    first=args.first if args.first is not None else nums[0]
    last=args.last if args.last is not None else nums[-1]
    pages=[p for p in pages if first<=p['no']<=last]
    must(pages and [p['no'] for p in pages]==list(range(first,last+1)),
         'Range must be complete and contiguous')
    media={}
    scripts=[]
    for p in pages:
        n=p['no']
        steps=p.get('steps')
        must(nonempty(p.get('title')) and isinstance(steps,list) and steps,f'Page {n}: title or steps missing')
        names=set(p.get('media',[]))
        for s in steps:
            must(nonempty(s.get('label')),f'Page {n}: empty label')
            if s.get('image'):
                names.add(s['image'])
                must(nonempty(s.get('alt')),f'Page {n}: image needs alt text')
            must(p.get('script') or p.get('quiz') or any(s.get(k) for k in ('body','image','code')),
                 f'Page {n}: empty step')
        if 'quiz' in p:
            q=p['quiz']
            must(len(steps)==2 and len(q['choices'])>=2 and all(map(nonempty,q['choices']))
                 and type(q['answer'])==int and 0<=q['answer']<len(q['choices'])
                 and nonempty(q['why']) and not p.get('script'),f'Page {n}: invalid quiz')
        for name in sorted(names):
            if name in media:
                continue
            f=local(course.get('media',{})[name])
            ext=f.suffix[1:].lower()
            must(ext in TYPES,f'Unsupported media {f.name}')
            media[name]='data:'+TYPES[ext]+';base64,'+base64.b64encode(f.read_bytes()).decode()
        if p.get('script'):
            code=local(p['script']).read_text(encoding='utf-8-sig')
            must(not re.search(r'</script\b',code,re.I),f'Page {n}: escape closing script tag')
            scripts.append(f'views[{n}]=function(ctx){{\n'+code+'\n};')
    css=local(course['style']).read_text(encoding='utf-8-sig') if course.get('style') else ''
    must(not re.search(r'</style\b',css,re.I),'Escape closing style tag')
    chunks={'COURSE':as_js(dict(title=course['title'],unit=course.get('unit',''),pages=pages)),
            'MEDIA':as_js(media),'VIEWS':'\n'.join(scripts),'STYLE':css}
    html=re.sub(r'@@(COURSE|MEDIA|VIEWS|STYLE)@@',lambda m:chunks[m[1]],
                (ASSETS/'player.html').read_text(encoding='utf-8'))
    must(args.output.suffix.lower()=='.html','Use an .html output filename')
    args.output.parent.mkdir(exist_ok=True,parents=True)
    with args.output.open('x',encoding='utf-8') as f:
        f.write(html)
    print(f'{first}-{last} / {len(pages)} pages / {sum(len(p["steps"]) for p in pages)} steps / {len(media)} assets')

if __name__=='__main__':
    main()

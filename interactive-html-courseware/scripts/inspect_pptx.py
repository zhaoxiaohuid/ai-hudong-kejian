"""Read slide order, content and relationships without starting Office."""
import argparse
import json
import posixpath as posix
from pathlib import Path
from urllib.parse import unquote
from xml.etree import ElementTree as ET
from zipfile import ZipFile

def tag(e):
    return e.tag.rsplit('}', 1)[-1]

def rels(z, part):
    folder, name = posix.split(part)
    rp = posix.join(folder, '_rels', name + '.rels')
    if rp not in z.namelist():
        return {}
    links = {}
    for el in ET.fromstring(z.read(rp)):
        dest = el.get('Target', '')
        external = el.get('TargetMode') == 'External' or '://' in dest
        if not external:
            dest = posix.normpath(posix.join(folder, unquote(dest))).lstrip('/')
        links[el.get('Id')] = dict(type=el.get('Type').split('/')[-1],
                                   target=dest, external=external)
    return links

def paragraphs(root):
    return [t for p in root.iter() if tag(p) == 'p'
            if (t := ''.join('\n' if tag(a) == 'br' else (a.text or '')
                             for a in p.iter() if tag(a) in ('t', 'br')).strip())]

def describe(z, part):
    root = ET.fromstring(z.read(part))
    links = rels(z, part)
    d = dict(part=part, hidden=root.get('show') in ('0', 'false'),
             text=paragraphs(root), tables=[], notes=[], diagrams=[], charts=[],
             timingTargets=[e.get('spid') for e in root.iter() if tag(e)=='spTgt'],
             links=links)
    for table in root.iter():
        if tag(table)=='tbl':
            d['tables'].append([['\n'.join(paragraphs(c)) for c in row if tag(c)=='tc']
                                for row in table if tag(row)=='tr'])
    for link in links.values():
        kind, target = link['type'], link['target']
        if link['external']:
            continue
        if target not in z.namelist():
            link['missing'] = True
        elif kind in ('notesSlide','diagramData','chart'):
            item = ET.fromstring(z.read(target))
            if kind == 'notesSlide':
                d['notes'].extend(paragraphs(item))
            elif kind == 'diagramData':
                d['diagrams'].append(paragraphs(item))
            else:
                d['charts'].append([e.text for e in item.iter() if tag(e) in ('t','v') and e.text])
    return d

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('source', type=Path)
    ap.add_argument('output', type=Path, help='New output directory')
    ap.add_argument('--first', type=int, default=1)
    ap.add_argument('--last', type=int)
    ap.add_argument('--media', action='store_true', help='Copy local picture and AV files only')
    a=ap.parse_args()
    with ZipFile(a.source) as z:
        p='ppt/presentation.xml'
        rel=rels(z,p)
        ids=ET.fromstring(z.read(p)).find('{*}sldIdLst')
        parts=[rel[next(v for k,v in el.attrib.items() if k.endswith('}id'))]['target'] for el in ids]
        end=len(parts) if a.last is None else a.last
        if not 1 <= a.first <= end <= len(parts):
            ap.error(f'Range must be within 1..{len(parts)}')
        a.output.mkdir(parents=True,exist_ok=False)
        index=dict(source=a.source.name,total=len(parts),first=a.first,last=end,pages=[])
        saved={}
        for no in range(max(1,a.first-1), min(len(parts),end+1)+1):
            d=describe(z,parts[no-1])
            d.update(no=no,contextOnly=not a.first<=no<=end)
            index['pages'].append(d)
            if not a.media or d['contextOnly']:
                continue
            for link in d['links'].values():
                t=link['target']
                if link['external'] or link.get('missing') or not t.startswith('ppt/media/'):
                    continue
                ext=posix.splitext(t)[1].lower()
                if ext not in ('.jpg','.jpeg','.png','.webp','.gif','.bmp','.emf','.wmf','.svg',
                               '.wav','.mp3','.m4a','.ogg','.mp4','.mov','.webm','.avi','.tif','.tiff'):
                    continue
                if t not in saved:
                    out=a.output/f'media-{len(saved)+1:03}{ext}'
                    out.write_bytes(z.read(t))
                    saved[t]=out.name
                link['local']=saved[t]
        (a.output/'inventory.json').write_text(json.dumps(index,ensure_ascii=False,indent=2),encoding='utf-8')
        print(f'{len(parts)} slides, requested {a.first}-{end}, {len(saved)} local media files')

if __name__ == '__main__':
    main()

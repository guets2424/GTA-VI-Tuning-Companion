"""Narrow import of NotHGM's own hash research. Never creates shop offers.
Usage: python data-pipeline/scripts/import_technical.py /path/to/16/source-or-prefiltered-shards
Files may be named hashes_0.tsv or 0.tsv. The first header is optional.
"""
import json, pathlib, re, sys
SOURCE="https://github.com/NotHGM/gta6-hash-database/tree/35ce734666acf316bfef1e82190b55a6ce314ad4/data/community"
ROOT=pathlib.Path(__file__).resolve().parents[2]
def joaat(s):
    h=0
    for b in s.lower().encode():
        h=(h+b)&0xffffffff
        h=(h+(h<<10))&0xffffffff
        h^=h>>6
    h=(h+(h<<3))&0xffffffff
    h^=h>>11
    return (h+(h<<15))&0xffffffff
def import_index(folder, out):
    counts={'items':0,'slots':0,'skipped_candidates':0}
    out.mkdir(parents=True,exist_ok=True)
    for shard in '0123456789abcdef':
        source=folder/f'hashes_{shard}.tsv'
        if not source.exists(): source=folder/f'{shard}.tsv'
        rows={}
        with source.open() as f:
            for line in f:
                fields=line.rstrip('\r\n').split('\t')
                if len(fields)!=3:continue
                h,n,s=fields
                if not n.startswith(('vehiclemod_','slotid_vmod_')):continue
                if s!='game-files' or not re.fullmatch(r'[a-z0-9_]+',n) or not re.fullmatch(shard+r'[0-9a-f]{7}',h) or joaat(n)!=int(h,16):
                    counts['skipped_candidates']+=1;continue
                if h in rows and rows[h]!=n:raise ValueError(f'collision {h}')
                rows[h]=n
        for n in rows.values():counts['slots' if n.startswith('slotid_') else 'items']+=1
        (out/f'{shard}.json').write_text(json.dumps(sorted(rows.items()),separators=(',',':'))+'\n')
    (out/'manifest.json').write_text(json.dumps({**counts,'source':SOURCE,'license':'MIT (own research only)','game_version':'Xbox Series 1.0.2.1','commercial_compatibility':None,'price':None,'effects':None,'image_url':None,'needs_review':True},indent=2)+'\n')
    return counts
if __name__=='__main__':print(import_index(pathlib.Path(sys.argv[1]),ROOT/'public/data/technical'))

# Build answer keys from the flattened prompt doc.  usage: parse.py doc.txt hand_data.js out.js
import re,sys,json,unicodedata
raw=re.sub(r'\b(Dr|Mr|Mrs|Ms|St|Jr|Sr|[A-Z])\.(?= [A-Z])',r'\1',open(sys.argv[1]).read()).split('\n');txt=[]
for L in raw:
    if ' ¦ ' in L and L.split(' ¦ ')[0].startswith(('Name ','Prompt')): txt+=L.split(' ¦ ')
    else: txt.append(L)
hand=open(sys.argv[2]).read()
HAND_Q=["Name an LA private school","Name an LA high school","Name a school you went to before high school","Name a Persian last name"]
def norm(s):
    s=unicodedata.normalize('NFD',s); s=''.join(c for c in s if unicodedata.category(c)!='Mn').lower()
    s=s.replace('&',' and '); s=re.sub(r"['’.]",'',s); s=re.sub(r'[^a-z0-9]+',' ',s).strip()
    return re.sub(r'^the ','',s)
# alias overlay from hand data: any name/alias -> full alias group
HG={}  # hand prompt question -> alias groups
for blk in re.finditer(r'q:"([^"]+)"(.*?)\]\}',hand,re.S):
    g={}
    for m in re.finditer(r'"([^"]+)"',blk.group(2)):
        parts=m.group(1).split('=')
        if len(parts)>1:
            for x in parts: g.setdefault(norm(x),parts)
    HG[blk.group(1)]=g
def groups_for(q):
    w=set(norm(q).split())-{'name','an','a','la','the','in','of','or'}
    best,bs=None,0
    for hq in HG:
        hw=set(norm(hq).split())-{'name','an','a','la','the','in','of','or'}
        s=len(w&hw)/max(1,len(w|hw))
        if s>bs:best,bs=hq,s
    return HG[best] if bs>=0.5 else {}
DROPW=re.compile(r'^with |not found|online yet|\b(unconfirmed|check|list|about|only|score|can.t|couldn.t|sources?|whole city|also a|rotate|honorary|see)\b',re.I)
def split_top(s,sep=','):
    out,depth,cur=[],0,''
    for ch in s:
        if ch=='(':depth+=1
        if ch==')':depth=max(0,depth-1)
        if ch==sep and depth==0: out.append(cur);cur=''
        else: cur+=ch
    out.append(cur);return [x.strip() for x in out if x.strip()]
def items(seg,trap=False):
    res=[]
    for it in [y for x in split_top(seg) for y in split_top(x,';')]:
        # cut trailing commentary sentence
        m=re.search(r'\.\s+(?=[A-Z])',it)
        if m and len(it[m.end():].split())>=2:
            rest=it[m.end():]
            it=it[:m.start()]
            mm=re.match(r'(?:Also|Plus)\s+(.+)$',rest)
            if mm and len(mm.group(1).split())<=4 and ':' not in mm.group(1): res+=items(mm.group(1),trap)
        if ':' in it: it=it.split(':',1)[1].strip()
        it=re.sub(r'^.*?\bcollabs? drinks?\s+','',it,flags=re.I);it=re.sub(r'^and\s+','',it)
        if trap:
            it=re.sub(r'\([^()]*\)','',it)
            for piece in re.split(r',| and ',it):
                mm=re.match(r"\s*((?:[A-Z][\w'&.-]*\s?)+)",piece)
                if mm: res.append((mm.group(1).strip(),[]))
            continue
        als=[]
        for p in re.findall(r'\(([^()]*)\)',it):
            for acc in re.findall(r'also accept ([^;)]+)',p,re.I): als+=[x.strip() for x in re.split(r'[/,]| or ',acc) if x.strip() and len(x.split())<=5]
            if re.search(r'also accept',p,re.I) or re.fullmatch(r'\s*(vegan|seasonal|limited|limited edition|new|dairy[- ]free|collab)\s*',p,re.I): continue
            if ',' in p or DROPW.search(p) or len(p.split())>4: continue
            als.append('~'+p)
        name=re.sub(r'\s*\([^()]*\)','',it).strip().strip('.').strip()
        if len(name.split())>4 and ' and ' in name:
            parts=[x.strip() for x in name.split(' and ')]
            if all(len(x.split())>=2 and x[:1].isupper() for x in parts):
                for j,x in enumerate(parts): res.append((x,als if j==len(parts)-1 else []))
                continue
        if not name or name.lower().startswith('plus ') or '?' in name or re.search(r'\b(is|are|was|were)\b',name) or len(name.split())>6 or DROPW.search(name): continue
        for n in name.split(' / '): res.append((n.strip(),als))
    return res
LABEL=re.compile(r"(?:^|(?<=\.\s))([A-Z][\w'’ ()&/,-]{0,80}?):\s")
def tier_of(label,default):
    l=label.lower()
    if 'bonus' in l or l.startswith(('note','house rule')): return 'skip'
    if 'trap' in l: return 'z'
    if 'la niche' in l or 'million' in l: return 'o'
    if 'niche' in l or 'sweat' in l or 'deep cut' in l: return 'x'
    if 'outskirts' in l or 'middle' in l: return 'l'
    if 'local' in l or l.startswith('rare'): return 'r'
    if 'try-hard' in l or 'try hard' in l or 'tryhard' in l: return 'h'
    if 'larper' in l: return 't'
    if l.startswith('your'): return 't'
    return default
prompts=[];cat=None;i=0
while i<len(txt):
    L=txt[i]
    if L.startswith('## '): cat=L[3:].strip()
    if L.startswith('Name ') and len(L)<90 and ':' not in L and '¦' not in L:
        q=L.strip();i+=1;body=[]
        while i<len(txt) and not (txt[i].startswith('Name ') and '¦' not in txt[i]) and not txt[i].startswith('#') and not txt[i].startswith('Leora menu ('):
            body.append(txt[i]);i+=1
        if q in HAND_Q: continue
        p={'c':cat,'q':q,'t':[],'h':[],'l':[],'r':[],'x':[],'o':[],'d':[],'z':[]}
        rows=[b.split(' ¦ ') for b in body if ' ¦ ' in b]
        body=[b for b in body if ' ¦ ' not in b and not b.strip().endswith(':')]
        mode=None
        for r in rows:
            r=[c.strip() for c in r]
            if r[0] in('Name','Creator','School'): mode=r;continue
            if not r[0] or r[0].startswith('@'):
                if len(r)>1 and r[1].startswith('@'): p['d'].append((r[1],[]))
                continue
            als=['~'+r[1],'~'+r[1][1:]] if len(r)>1 and r[1].startswith('@') else []
            p['d'].append((r[0],als))
        if True:
            n_unl=0
            for b in body:
                b=b.strip()
                if b.startswith(('Daily rotation','Every day picks')): continue
                if not b or b.startswith('Sources') or b in('Prompt','Larper answers','Deeper cuts') or b=='(your key)': continue
                if b.startswith('Full '):
                    b=b.split('. ',1)[1] if '. ' in b else ''
                    if not b: continue
                cuts=[(m.start(),m.end(),m.group(1)) for m in LABEL.finditer(b)]
                if not cuts:
                    key='t' if n_unl==0 else 'd'; n_unl+=1
                    p[key]+=items(b);continue
                if cuts[0][0]>0: p['t' if n_unl==0 else 'd']+=items(b[:cuts[0][0]])
                n_unl+=1
                for k,(s,e,lab) in enumerate(cuts):
                    seg=b[e:cuts[k+1][0] if k+1<len(cuts) else len(b)]
                    key=tier_of(lab,'d')
                    if key!='skip': p[key]+=items(seg,trap=key=='z')
        prompts.append(p);continue
    if L.startswith('Leora menu ('):
        i+=1;menu=[]
        while i<len(txt) and not txt[i].startswith('#') and not txt[i].startswith('Name '):
            b=txt[i].strip()
            if b.startswith('- ') and ':' in b and not b.startswith('- Kosher'):
                menu+=items(b.split(':',1)[1])
            i+=1
        for p in prompts:
            if 'Leora menu' in p['q']: p['d']+=menu
        continue
    i+=1
# traps that land under the wrong prompt because of doc layout
MOVE={'Alix Earle':'Name an LA TikToker','Mikayla Nogueira':'Name an LA TikToker'}
for p in prompts:
    for it in list(p['z']):
        if it[0] in MOVE and MOVE[it[0]]!=p['q']:
            p['z'].remove(it)
            for p2 in prompts:
                if p2['q']==MOVE[it[0]]: p2['z'].append(it)
# inline tier tags like "Kind Grounds (LA Niche)" move the answer to that tier
TAGS={'larper':'t','try-hard':'h','outskirts':'l','local':'r','sweat':'x','la niche':'o','trap':'z'}
for p in prompts:
    for k in list('thlrxodz'):
        keep=[]
        for name,als in p[k]:
            tag=[a for a in als if a.lstrip('~').strip().lower() in TAGS]
            if tag:
                t=TAGS[tag[0].lstrip('~').strip().lower()];als=[a for a in als if a not in tag]
                if t!=k: p[t].append((name,als));continue
                keep.append((name,als));continue
            keep.append((name,als))
        p[k]=keep
out=[]
for p in prompts:
    groups=groups_for(p['q'])
    seen=set();o={'c':p['c'],'q':p['q']}
    for k in 'thlrxodz':
        arr=[]
        for name,als in p[k]:
            if norm(name) in seen or not norm(name): continue
            seen.add(norm(name))
            if re.fullmatch(r'[\d ]+',name): als=[]
            grp=groups.get(norm(name))
            if grp: name,al=grp[0],als+[name]+grp[1:]
            else: al=als
            al=[a for a in dict.fromkeys(al) if norm(a)!=norm(name) and not (a.startswith('~') and norm(a[1:]) in [norm(b) for b in al if not b.startswith('~')])]
            arr.append('='.join([name]+al))
        if arr:o[k]=arr
    if sum(len(o.get(k,[])) for k in 'thlrxd')>=5: out.append(o)
# unlabeled answer keys: an answer that is Larper in another prompt stays Larper here
LARP={a.split('=')[0].lower() for o in out for a in o.get('t',[])}
for o in out:
    if any(k in o for k in 'hlrxo'): continue
    keep=[a for a in o.get('d',[]) if a.split('=')[0].lower() not in LARP]
    moved=[a for a in o.get('d',[]) if a.split('=')[0].lower() in LARP]
    if moved: o['t']=o.get('t',[])+moved; o['d']=keep
# hand-built school / Persian prompts
blocks=[]
for q in HAND_Q:
    m=re.search(r'\{c:"[^"]*",q:"'+re.escape(q)+r'".*?\]\}(?=,?\n)',hand,re.S)
    blocks.append(m.group(0))
open(sys.argv[3],'w').write('// Generated from the KrilLAion prompt doc by tools/parse.py, plus hand-built school and Persian keys (src/hand.js).\nconst PROMPTS='+json.dumps(out,ensure_ascii=False,indent=0)+';\nPROMPTS.push(\n'+',\n'.join(blocks)+');\n')
print(len(out),'doc prompts')
for o in out: print(' ',o['q'],{k:len(o.get(k,[])) for k in 'thlrxodz'})

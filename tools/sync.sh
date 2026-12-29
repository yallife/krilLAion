#!/bin/bash
# Usage: tools/sync.sh <docs-read-output-file> "<commit message>"
set -e
cd /root/work
# Pull the repo first and merge any edits other threads made to src/ into our copy,
# so a sync never overwrites someone else's change (base = what we last synced).
( cd /home/user/krillaion && git pull -q --ff-only origin main )
for f in engine.js extras.js hand.js page.html; do
  R=/home/user/krillaion/src/$f; B=/root/work/.synced/$f; O=/root/work/src/$f
  if [ -f "$B" ] && ! cmp -s "$R" "$B"; then
    git merge-file -q "$O" "$B" "$R" || { echo "MERGE CONFLICT in src/$f: fix it by hand, then re-run"; exit 1; }
    echo "merged repo changes into src/$f"
  fi
done
python3 -c "
import json,sys;s=open(sys.argv[1]).read()
try:
  a=json.loads(s)
  if isinstance(a,list): s=[x['text'] for x in a if x['text'].lstrip().startswith('{')][0]
except Exception: pass
open('doc_latest.json','w').write(s)" "$1"
[ -f /home/user/krillaion/index.html ] && timeout 60 node tools/pin_days.js /home/user/krillaion/index.html
python3 -I tools/flat.py doc_latest.json doc_latest.txt
python3 -I tools/parse.py doc_latest.txt src/hand.js src/data.js | head -1
python3 - <<'PY'
s=open('/root/work/src/page.html').read()
q=s.replace('/*DATA*/',open('/root/work/src/data.js').read()).replace('/*EXTRAS*/',open('/root/work'+'/src/extras.js').read()).replace('/*ENGINE*/',open('/root/work/src/engine.js').read().replace('if(typeof module!="undefined")module.exports={norm,dl,build,match,TIERS};',''))
open('/root/work/index.html','w').write(q)
PY
timeout 100 node pw.js | tail -1
python3 tools/build_site.py . >/dev/null
timeout 100 node pw.js site/index.html 2>&1 | grep score
cp index.html src/data.js src/engine.js src/extras.js src/hand.js /mnt/project-files/krillaion/ && cp src/page.html /mnt/project-files/krillaion/page.html && cp -r site /mnt/project-files/krillaion/
cd /home/user/krillaion && cp /root/work/site/index.html /root/work/site/version.txt . && cp /root/work/src/{data.js,engine.js,extras.js,page.html,hand.js} src/ && cp /root/work/tools/*.py /root/work/tools/pin_days.js /root/work/tools/sync.sh tools/
for f in data.js engine.js extras.js hand.js page.html; do cp /root/work/src/$f /root/work/.synced/$f; done
git add -A && git -c user.name="yallife" -c user.email="yallife@users.noreply.github.com" commit -qm "$2

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FoDRAW31zAAqi1BdN8bJLx" && { [ "$PUSH" = 1 ] && git -c push.negotiate=true push 2>&1 | grep main || echo "committed, not pushed (set PUSH=1)"; }

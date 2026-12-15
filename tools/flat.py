import json,re,html,sys
x=json.load(open(sys.argv[1]))['data']['xml']
def strip(s): return html.unescape(re.sub(r'<[^>]+>','',s)).strip()
def row(m):
    cells=re.findall(r'<cell[^>]*>(.*?)</cell>',m.group(0),re.S)
    return '\n'+' ¦ '.join(strip(re.sub(r'</paragraph>',' ',c)) for c in cells)+'\n'
x=re.sub(r'<row[^>]*>.*?</row>',row,x,flags=re.S)
x=re.sub(r'</(paragraph|listItem)>','\n',x)
x=re.sub(r"<paragraph[^>]*heading='(\d)'[^>]*>",lambda m:'#'*int(m.group(1))+' ',x)
x=re.sub(r'<listItem[^>]*>','- ',x)
x=re.sub(r'<[^>]+>','',x);x=html.unescape(x);x=re.sub(r'\n- \n','\n- ',x);x=re.sub(r'\n{2,}','\n',x)
open(sys.argv[2],'w').write(x)

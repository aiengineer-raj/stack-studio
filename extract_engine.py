import re,sys
s=open(sys.argv[1] if len(sys.argv)>1 else 'stack-studio.html').read()
b=re.findall(r'<script>(.*?)</script>',s,re.S)
open('_blk1.js','w').write(b[0]); print('engine extracted', len(b[0]))

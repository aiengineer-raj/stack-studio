import re,sys
src=open('stack-studio.v262.html').read()
bl=list(re.finditer(r'(<script[^>]*>)(.*?)(</script>)', src, re.S))
b1=open('_blk1.js').read(); b3=open('desktop/solidworks/mfg/accessories.js').read()+'\n'+open('_blk3.js').read()   # accessories shared with the drawing / SOLIDWORKS
out=[];last=0
for k,b in enumerate(bl):
    out.append(src[last:b.start(2)]); out.append(b1 if k==1 else b3 if k==3 else b.group(2)); last=b.end(2)
out.append(src[last:])
open('stack-studio.html','w').write(''.join(out)); print('assembled')

// 0 black, 1 espresso, 2 chestnut, 3 honey. Apply only to the hair images.
function tintHair(ctx,color,style){
const {width:w,height:h}=ctx.canvas,img=ctx.getImageData(0,0,w,h),a=img.data
const table=[[[25,21,31],[52,47,56],[143,134,140]],[[47,24,21],[90,55,43],[179,124,96]],[[77,33,24],[156,76,45],[247,174,118]],[[121,64,30],[221,152,65],[255,235,162]]][color]
for(let k=0;k<a.length;k+=4){
if(!a[k+3])continue
const x=(k/4%w)*256/w,y=Math.floor(k/4/w)*512/h
if(style==1&&y>173&&(x<86||x>166)&&y<212&&a[k+1]-a[k+2]>60||style==2&&Math.hypot(x-191,y-115)<18&&a[k]>197)continue
let v=Math.min(1.99,Math.max(0,((a[k]*.45+a[k+1]*.45+a[k+2]*.1)-45)/76)),i=Math.floor(v)
for(let j=0;j<3;j++)a[k+j]=table[i][j]*(1-v+i)+table[i+1][j]*(v-i)
}
ctx.putImageData(img,0,0)
}

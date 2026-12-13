'use strict';
const $=id=>document.getElementById(id), q=(s,el=document)=>[...el.querySelectorAll(s)], on=(id,fn)=>$(id).onclick=fn;
const icons={undo:"M4 10l5-5M4 10l5 5M5 10h9a6 6 0 0 1 6 6v2",redo:"M20 10l-5-5m5 5-5 5m4-5h-9a6 6 0 0 0-6 6v2",up:"M12 15V3m-5 5 5-5 5 5M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5",download:"M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3",expand:"M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5",close:"M5 5l14 14M5 19 19 5",settings:"M3 7h8m4 0h6M3 17h3m4 0h11M11 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0",plus:"M5 12h14M12 5v14",minus:"M5 12h14",shuffle:"M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-3.5M14 9c1-2 2-3 4-3h3m-3-3 3 3-3 3",swap:"M3 8h17l-4-4M21 16H4l4 4",trash:"M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7",grid:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",lock:"M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2",focus:"M3 7h14v14M7 3v14h14",replace:"M4 11V4h7M4 4l6 6m10 3v7h-7m7 0-6-6",images:"M3 4h18v16H3zM4 17l5-5 4 4 3-3 5 5M14 9a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0",share:"M8 8l4-4 4 4m-4-4v12M7 11H4v10h16V11h-3",pen:"M4 20l4.5-1L20 7.5 16.5 4 5 15.5zM14 6.5l3.5 3.5"}
function icon(k,n=18){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
q('[data-i]').forEach(b=>{b.insertAdjacentHTML('afterbegin',icon(b.dataset.i,({pickEmpty:32,add:25,all:15,clear:15,undo:19,redo:19})[b.id]|| (b.closest('.stageFoot')||b.classList.contains('privacy')?15:18)));if(b.title)b.setAttribute('aria-label',b.title)})
q('[data-dismiss]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
const ratios=[[16,9],[4,3],[1,1],[3,4],[9,16]],pals=[['#fb7197','#ffdf51','落日'],['#78e6ee','#5588ff','海蓝'],['#ce9aff','#ff829d','花火'],['#bdf8ae','#43c9b5','青柠'],['#ffffff','#ffffff','纯白']];

const initial={year:2026,ratio:0,pal:0,colors:['#fe758e','#ffdf51'],gap:2,seed:93,demo:false,pics:[],rects:[],digits:[]};
let s={...initial},sel=-1,past=[],future=[],busy=false,abort=false,replacing=false,msgTimer,downloadURL,tempFile;
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max)), tick=()=>new Promise(r=>setTimeout(r,0))
function notice(m){clearTimeout(msgTimer);$('msg').textContent=m;$('msg').hidden=false;msgTimer=setTimeout(()=>$('msg').hidden=true,3400)}
function dim(long=1920){let [x,y]=ratios[s.ratio],f=long/Math.max(x,y);return [Math.round(x*f),Math.round(y*f)]}
function rnd(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
/* Rectilinear digits. Partition both the strokes and the open spaces into disjoint boxes. */
const masks=['111101101101111','110010010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001001001','111101111101111','111101111001111'];
function carve(){
 const [W,H]=dim(),rows=H>W?2:1, cols=4/rows,w=W*(rows===2?.315:.154),h=w*1.46,side=W*(rows===2?.093:.04),middle=(W-2*side-cols*w)/(cols-1),vGap=.105*W;
 const margin=(H-rows*h-(rows-1)*vGap)/2,digits=[],open=[];
 for(let r=0;r<rows;r++){
  const Y=margin+r*(h+vGap)
  open.push([0,Y,side,h],[W-side,Y,side,h]);
  if(r)open.push([0,Y-vGap,W,vGap])
  for(let c=0;c<cols;c++){
   let X=side+c*(w+middle),mask=masks[String(s.year)[r*cols+c]],t=.268*w,xx=[0,t,w-t,w],yy=[0,t,(h-t)/2,(h+t)/2,h-t,h];
   if(c)open.push([X-middle,Y,middle,h])
   let used=[];
   for(let j=0;j<5;j++)for(let i=0;i<3;i++){
    let k=j*3+i;if(used[k])continue
    let x=i+1,y=j+1;while(x<3&&!used[j*3+x]&&mask[j*3+x]===mask[k])x++
    next:while(y<5){for(let kx=i;kx<x;kx++)if(used[y*3+kx]||mask[y*3+kx]!==mask[k])break next;y++}
    for(let a=j;a<y;a++)for(let b=i;b<x;b++)used[a*3+b]=1;
    (mask[k]==='1'?digits:open).push([X+xx[i],Y+yy[j],xx[x]-xx[i],yy[y]-yy[j]])
   }
  }
 }
 open.push([0,0,W,margin],[0,H-margin,W,margin]);return {digits,open}
}
function plan(){
 let {digits,open}=carve();s.digits=digits;
 let n=s.pics.length;if(!n){s.rects=[];return}
 const [W,H]=dim(),R=rnd(s.seed),block=n>=open.length+5,base=block?open:[[0,0,W,H]];
 const sorted=s.pics.map((p,i)=>({ar:p.ar,i,px:p.px})).sort((a,b)=>a.ar-b.ar);
 let winner=Infinity,best;
 const ratio=b=>b[2]/b[3],area=b=>b[2]*b[3],median=sorted[Math.floor(n/2)].ar;
 // Try different slicing trees, then pair each crop with a photo of similar aspect.
 for(let trial=0;trial<(n>400?4:15);trial++){
  let boxes=base.map(b=>b.slice());
  function weigh(b){return Math.pow(area(b),.86)*(1+Math.abs(Math.log(ratio(b)/median))**1.7)*(.63+R()*.94)}
  let featured=0
  if(block&&W/H>1.48&&n>=41&&n<=175&&sorted[Math.floor(n*.12)].ar<.95){
   // Leave two or three full-height spaces for portrait photographs.
   const count=n<=100?3:2,band=boxes.splice(boxes.findIndex(b=>!b[0]&&!b[1]),1)[0]
   const big=band[3]*.66667,remaining=W-big*count
   let weights=Array.from({length:count+1},()=>.72+R()*.67),sum=weights.reduce((a,b)=>a+b),x=0;
   for(let i=0;i<=count;i++){
    let span=remaining*weights[i]/sum
    boxes.push([x,0,span,band[3]]);x+=span;
    if(i<count){boxes.unshift([x,0,big,band[3]]);x+=big;featured++}
   }
  }
  let weights=boxes.map((b,i)=>i<featured?-1:weigh(b))
  while(boxes.length<n){
   let i=0;for(let j=1;j<boxes.length;j++)if(weights[j]>weights[i])i=j;
   let b=boxes[i],a=b.slice(),d=b.slice(),dir=ratio(b)>(.85+R()*.34)*median?0:1;
   let size=b[2+dir],cut=size*(R()<.46?.5:.33+R()*.34);
   a[dir+2]=cut;d[dir]+=cut;d[dir+2]=size-cut;
   boxes[i]=a;boxes.push(d);weights[i]=weigh(a);weights.push(weigh(d))
  }
  boxes.sort((a,b)=>ratio(a)-ratio(b))
  let cost=0
  for(let j=0;j<n;j++){
   let b=boxes[j],dif=Math.abs(Math.log(ratio(b)/sorted[j].ar))
   cost+=dif**1.6+Math.max(0,Math.log(area(b)*1.8/sorted[j].px))*.11
   if(!block&&n>1){
    let center=[b[0]+b[2]/2,b[1]+b[3]/2];
    if(digits.some(g=>inside(g,...center)))cost+=.76
    let covered=0
    for(let [x,y,w,h] of digits)covered+=Math.max(0,Math.min(x+w,b[0]+b[2])-Math.max(x,b[0]))*Math.max(0,Math.min(y+h,b[1]+b[3])-Math.max(y,b[1]))
    cost+=Math.pow(covered/area(b),4)*32
   }
  }
  if(cost<winner){best=boxes;winner=cost}
 }
 const indices=sorted.slice()
 for(let i=0;i<n;){
  let end=i+1;while(end<n&&indices[end].ar/indices[i].ar<1.17)end++;
  for(let j=end-1;j>i;j--){let k=i+Math.floor(R()*(j-i+1));[indices[j],indices[k]]=[indices[k],indices[j]]}
  i=end;
 }
 s.rects=[];indices.forEach((p,i)=>s.rects[p.i]=best[i])
}
function box(b,F,pad=0){
 let [x,y,w,h]=b,L=Math.round((x+pad)*F),T=Math.round((y+pad)*F)
 return [L,T,Math.max(1,Math.round((x+w-pad)*F)-L),Math.max(1,Math.round((y+h-pad)*F)-T)]
}
function paint(ctx,img,rec,p){
 let [x,y,w,h]=rec,iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
 let z=Math.max(w/iw,h/ih)*(p.z||1),sw=w/z,sh=h/z
 ctx.drawImage(img,(iw-sw)*(p.fx??.5),(ih-sh)*(p.fy??.5),sw,sh,x,y,w,h)
}
function begin(ctx,W,H){ctx.fillStyle='#101014';ctx.fillRect(0,0,W,H);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'}
function yearArt(ctx,f){
 let g=ctx.createLinearGradient(0,Math.round(Math.min(...s.digits.map(d=>d[1]))*f),0,Math.round(Math.max(...s.digits.map(d=>d[1]+d[3]))*f))
 let col=pals[s.pal]||s.colors;g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);ctx.fillStyle=g;
 for(let d of s.digits)ctx.fillRect(...box(d,f))
}
function draw(rects=s.rects){
 const c=$('art'),[w,h]=dim(1920)
 if(c.width!==w)c.width=w
 if(c.height!==h)c.height=h
 const ctx=c.getContext('2d');begin(ctx,w,h)
 rects.forEach((r,i)=>paint(ctx,s.pics[i].img,box(r,1,s.gap/2),s.pics[i]));yearArt(ctx,1);
}
function fit(){
 let [w,h]=dim(),el=$('space');
 $('stage').style.setProperty('--preview','calc((100vw - 26px) * '+h/w+')')
 let f=Math.min(el.clientWidth/w,el.clientHeight/h)
 $('frame').style.width=w*f+'px';$('frame').style.height=h*f+'px';positionEdges(resize?.preview)
}
function mark(id,i,rects=s.rects){
 const r=rects[i],el=$(id);el.hidden=!r;if(!r)return;
 let [w,h]=dim();let [x,y,a,b]=r;
 Object.assign(el.style,{left:x/w*100+'%',top:y/h*100+'%',width:a/w*100+'%',height:b/h*100+'%'})
}
const directions=[
 {axis:0,end:false,label:'左边缘'},
 {axis:0,end:true,label:'右边缘'},
 {axis:1,end:false,label:'上边缘'},
 {axis:1,end:true,label:'下边缘'}
]
let resize=null
const edges=directions.map(d=>{
 const button=document.createElement('button')
 button.type='button'
 button.className='edge '+(d.axis===0?'x':'y')
 button.setAttribute('aria-label','拖动'+d.label+'调整画幅，也可使用方向键')
 $('edges').append(button)
 return {...d,button,seam:null}
})

// Follow adjoining segments at T-junctions so both sides of the cut stay covered.
function getSeam(index,{axis,end}){
 const cross=1-axis, rect=s.rects[index], coord=rect[axis]+(end?rect[axis+2]:0)
 const epsilon=1e-6
 let lower=rect[cross],upper=lower+rect[cross+2]
 const candidates=[]
 for(const [i,b] of s.rects.entries()){
  const near=Math.abs(b[axis]-coord)<epsilon
  const far=Math.abs(b[axis]+b[axis+2]-coord)<epsilon
  if(near||far)candidates.push({index:i,end:far,low:b[cross],high:b[cross]+b[cross+2],size:b[axis+2]})
 }
 const seam=[]
 let expanded
 do{
  expanded=false
  for(const tile of candidates){
   if(tile.used||tile.low>=upper-epsilon||tile.high<=lower+epsilon)continue
   seam.push(tile)
   tile.used=true
   lower=Math.min(lower,tile.low)
   upper=Math.max(upper,tile.high)
   expanded=true
  }
 }while(expanded)
 let before=0,after=0,min=-Infinity,max=Infinity
 for(const tile of seam){
  const slack=Math.max(0,tile.size-Math.max(24,s.gap+12))
  if(tile.end){
   before+=tile.high-tile.low
   min=Math.max(min,-slack)
  }else{
   after+=tile.high-tile.low
   max=Math.min(max,slack)
  }
 }
 const span=upper-lower
 if(Math.abs(before-span)>epsilon||Math.abs(after-span)>epsilon||max-min<1)return null
 return {axis,tiles:seam,min,max}
}

function positionEdges(rects=s.rects){
 mark('outline',sel,rects)
 const rect=rects[sel]
 $('edges').hidden=!rect
 if(!rect)return
 const [w,h]=dim()
 for(const {axis,end,button} of edges){
  const point=[rect[0]+rect[2]/2,rect[1]+rect[3]/2]
  point[axis]=rect[axis]+(end?rect[axis+2]:0)
  button.style.left=point[0]/w*100+'%'
  button.style.top=point[1]/h*100+'%'
  if(axis===0)button.style.height=Math.min(38,rect[3]/h*$('frame').clientHeight*.58)+'px'
  else button.style.width=Math.min(38,rect[2]/w*$('frame').clientWidth*.58)+'px'
 }
}

function updateEdges(){
 for(const edge of edges){
  edge.seam=sel<0?null:getSeam(sel,edge)
  edge.button.hidden=!edge.seam
 }
 positionEdges()
}

function resizeRects({axis,tiles},offset){
 const rects=s.rects.slice()
 for(const tile of tiles){
  const b=rects[tile.index].slice()
  if(tile.end)b[axis+2]+=offset
  else{
   b[axis]+=offset
   b[axis+2]-=offset
  }
  rects[tile.index]=b
 }
 return rects
}

function commitResize(rects){
 remember()
 s={...s,rects}
 updateEdges()
 draw()
 $('undo').disabled=false
 $('redo').disabled=true
}

function finishResize(commit){
 if(!resize)return
 const {preview,button,pointerId}=resize
 resize=null
 if(button.hasPointerCapture(pointerId))button.releasePointerCapture(pointerId)
 if(commit&&preview)commitResize(preview)
 else{
  positionEdges()
  draw()
 }
}

for(const edge of edges){
 const {button,axis}=edge
 const position=e=>axis===0?e.clientX:e.clientY
 button.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||!edge.seam)return
  const bounds=$('art').getBoundingClientRect()
  resize={button,pointerId:e.pointerId,start:position(e),seam:edge.seam,
          scale:dim()[axis]/(axis===0?bounds.width:bounds.height)}
  button.setPointerCapture(e.pointerId)
 }
 button.onpointermove=e=>{
  if(resize?.pointerId!==e.pointerId||resize.button!==button)return
  const {seam,start,scale}=resize
  const offset=clamp(Math.round((position(e)-start)*scale),seam.min,seam.max)
  resize.preview=offset?resizeRects(seam,offset):null
  draw(resize.preview??s.rects)
  positionEdges(resize.preview)
 }
 button.onpointerup=e=>{if(resize?.pointerId===e.pointerId)finishResize(true)}
 button.onlostpointercapture=e=>{if(resize?.pointerId===e.pointerId)finishResize(false)}
 button.onpointercancel=e=>{if(resize?.pointerId===e.pointerId)finishResize(false)}
 button.onkeydown=e=>{
  const keys=axis===0?['ArrowLeft','ArrowRight']:['ArrowUp','ArrowDown']
  const move=keys.indexOf(e.key)
  if(move<0||!edge.seam)return
  e.preventDefault()
  const {seam}=edge
  const offset=clamp((move===0?-1:1)*(e.shiftKey?36:12),seam.min,seam.max)
  if(offset)commitResize(resizeRects(seam,offset))
 }
}
function inside(b,x,y){return b[0]<=x&&x<b[0]+b[2]&&b[1]<=y&&y<b[1]+b[3]}
function hit(e){
 let B=$('art').getBoundingClientRect(),[w,h]=dim(),x=(e.clientX-B.left)*w/B.width,y=(e.clientY-B.top)*h/B.height;
 return s.digits.some(b=>inside(b,x,y))?-1:s.rects.findIndex(b=>inside(b,x,y))
}
function buttons(id,items,fn){$(id).replaceChildren(...items.map((p,i)=>{let b=document.createElement('button');b.onclick=()=>fn(i);return b}))}
buttons('ratios',ratios,i=>change({ratio:i},true))
q('button',$('ratios')).forEach((el,i)=>{let [a,b]=ratios[i],k=20/Math.max(a,b);el.innerHTML='<b style="width:'+a*k+'px;height:'+b*k+'px"></b>'+a+':'+b})
buttons('colors',[...pals,0],i=>change({pal:i}))
q('button',$('colors')).forEach((el,i)=>{let p=pals[i];el.title=p?p[2]:'自定义颜色';el.setAttribute('aria-label',el.title);el.style.setProperty('--bg',p?'linear-gradient('+p[0]+','+p[1]+')':'conic-gradient(#fc817c,#fed783,#8bdd93,#65c1f5,#b987f3,#fc817c)');if(!p)el.innerHTML=icon('pen',16)})
function select(i,scroll=false){
 sel=i;updateEdges();mark('over',-1);
 $('hint').hidden=i!==-1||!s.pics.length;$('actions').hidden=i===-1;
 $('chosen').textContent='已选 '+(i+1);
 for(let el of [$('strip'),$('tiles')]){
  let prev=el.querySelector('[aria-pressed=true]');if(prev)prev.setAttribute('aria-pressed','false')
  let btn=el.children[i];if(btn){btn.setAttribute('aria-pressed','true');if(scroll&&el.id==='strip')el.scrollLeft=btn.offsetLeft-el.firstElementChild.offsetLeft-el.clientWidth/2+btn.offsetWidth/2}
 }
 $('galHint').textContent=i===-1?'点选一张照片，再选另一张交换位置':'已选第 '+(i+1)+' 张，再点一张交换位置'
}
function track(el){el.style.setProperty('--pct',(el.value-el.min)/(el.max-el.min)*100+'%')}
function refresh(){
 let n=s.pics.length;
 $('year').value=s.year;$('minus').disabled=s.year<=1000;$('plus').disabled=s.year>=9999;
 $('demo').hidden=!s.demo||!n;
 $('count').textContent=$('total').textContent=n;
 $('info').textContent=ratios[s.ratio].join(':')+'   /   '+dim(3840).join(' × ')+' px';
 $('frame').hidden=!n;$('empty').hidden=!!n;
 $('gap').value=s.gap;$('gapVal').textContent=s.gap+' px';track($('gap'))
 for(let [id,v] of [['ratios',s.ratio],['colors',s.pal]])q('button',$(id)).forEach((b,i)=>b.setAttribute('aria-pressed',i===v))
 $('custom').hidden=s.pal!==5;$('from').value=s.colors[0];$('to').value=s.colors[1];
 $('undo').disabled=!past.length;$('redo').disabled=!future.length;
 for(let id of ['export','clear','all','expand'])$(id).disabled=!n;
 $('shuffle').disabled=n<2;
 for(let id of ['strip','tiles']){
  buttons(id,s.pics,i=>choose(i,true))
  q('button',$(id)).forEach((b,i)=>{
   let p=s.pics[i],image=new Image();image.src=p.img.src;image.alt='照片 '+(i+1);image.draggable=false;b.title=p.name;b.setAttribute('aria-label','照片 '+(i+1));b.dataset.iPic=i;b.append(image)
   b.setAttribute('aria-pressed','false')
  })
 }
 select(-1);if(n)draw();fit();
}
function remember(){
 past.push(s);if(past.length>18)past.shift();future=[]
}
function change(diff,replan=false){finishResize(false);release();remember();s={...s,...diff};if(replan)plan();refresh()}
function undo(back){
 finishResize(false);release()
 let src=back?past:future,dst=back?future:past;if(!src.length)return;
 dst.push(s);s=src.pop();refresh()
}
on('undo',()=>undo(true));on('redo',()=>undo(false))
function setYear(y){if(y>=1000&&y<=9999&&y!==s.year)change({year:y},true);else $('year').value=s.year}
on('minus',()=>setYear(s.year-1));on('plus',()=>setYear(s.year+1))
$('year').onfocus=e=>e.target.select()
$('year').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'');if(e.target.value.length===4&&+e.target.value>=1000)setYear(+e.target.value)}
$('year').onblur=()=>setYear(+$('year').value)
$('year').onkeydown=e=>{if(e.key==='Enter')e.target.blur();if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();setYear(s.year+(e.key==='ArrowUp'?1:-1))}}
function live(id,diff){
 let first=true;$(id).oninput=()=>{if(first){remember();first=false}
  s={...s,...diff()};draw();track($('gap'));$('gapVal').textContent=s.gap+' px';$('undo').disabled=false;$('redo').disabled=true
 };$(id).onchange=()=>{first=true}
}
live('gap',()=>({gap:+$('gap').value}));for(let id of ['from','to'])live(id,()=>({colors:[$('from').value,$('to').value]}))
on('shuffle',()=>change({seed:Math.random()*4294967296>>>0},true))
function expand(){
 let active=$('stage').classList.toggle('zoomed'),el=$('expand');el.innerHTML=icon(active?'close':'expand');el.title=active?'退出预览':'放大预览';el.setAttribute('aria-label',el.title);fit()
}
on('expand',expand);on('cancel',()=>select(-1));on('all',()=>$('gallery').showModal())
function choose(i,scroll=false){
 if(i<0||i===sel){select(-1);return}
 if(sel===-1){select(i,scroll);return}
 swap(sel,i)
}
function swap(i,j){
 let pics=s.pics.slice();[pics[i],pics[j]]=[pics[j],pics[i]];change({pics})
 if($('gallery').open)$('gallery').close();notice('已交换两张照片')
}
let pointer;
const art=$('art')
art.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary)return;
 if(resize)return
 let i=hit(e);pointer={i,x:e.clientX,y:e.clientY};art.setPointerCapture(e.pointerId)
}
art.onpointermove=e=>{
 if(!e.isPrimary)return;let j=hit(e);art.style.cursor=j<0?'default':'grab';
 if(!pointer||pointer.i<0)return;
 if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>7)pointer.drag=true;
 if(!pointer.drag)return;
 let el=$('ghost');if(el.hidden){el.src=s.pics[pointer.i].img.src;el.hidden=false}
 el.style.left=e.clientX+'px';el.style.top=(e.clientY-9)+'px';mark('over',j);
}
function release(){pointer=null;$('ghost').hidden=true;mark('over',-1)}
art.onpointercancel=release;art.onlostpointercapture=release;
art.onpointerup=e=>{
 if(!pointer||!e.isPrimary)return;let {i,drag}=pointer,j=hit(e);release()
 if(drag){if(j!==i&&j>=0)swap(i,j)}else choose(i,true)
}
on('remove',()=>{if(s.pics.length===1&&$('stage').classList.contains('zoomed'))expand();change({pics:s.pics.filter((p,i)=>i!==sel),demo:s.demo&&s.pics.length>1},true)})
on('clear',()=>$('confirmBox').showModal());on('clearOK',()=>{$('confirmBox').close();change({pics:[],demo:false},true)})

document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.target.tagName==='INPUT')return;
 if(e.key==='Escape'){if(resize)finishResize(false);else if(sel!==-1)select(-1);else if($('stage').classList.contains('zoomed'))expand()}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo(!e.shiftKey)}
})
let crop,anchor
function cropDraw(){
 let c=$('cropper'),ctx=c.getContext('2d');begin(ctx,c.width,c.height);paint(ctx,crop.img,[0,0,c.width,c.height],crop)
 track($('zoom'))
}
function initCrop(){
 let c=$('cropper'),area=$('cropArea'),[,,w,h]=s.rects[sel],f=Math.min(area.clientWidth/w,area.clientHeight/h)
 c.width=Math.round(w*f*2);c.height=Math.round(h*f*2);c.style.width=c.width/2+'px';c.style.height=c.height/2+'px';cropDraw()
}
on('crop',()=>{crop={...s.pics[sel]};$('zoom').value=crop.z;$('cropBox').showModal();initCrop()})
$('zoom').oninput=()=>{crop.z=+$('zoom').value;cropDraw()}
on('resetCrop',()=>{crop.z=1;crop.fx=crop.fy=.5;$('zoom').value=1;cropDraw()})
on('saveCrop',()=>{let pics=s.pics.slice();pics[sel]=crop;$('cropBox').close();change({pics})})
const cp=$('cropper')
cp.onpointerdown=e=>{cp.setPointerCapture(e.pointerId);anchor={x:e.clientX,y:e.clientY,fx:crop.fx,fy:crop.fy}}
cp.onpointermove=e=>{if(!anchor)return;let w=cp.clientWidth,h=cp.clientHeight,f=Math.max(w/crop.ar,h)*crop.z;
 crop.fx=clamp(anchor.fx-(e.clientX-anchor.x)/Math.max(f*crop.ar-w,1),0,1);crop.fy=clamp(anchor.fy-(e.clientY-anchor.y)/Math.max(f-h,1),0,1);cropDraw()}
cp.onlostpointercapture=()=>anchor=null
function loadImage(url){
 return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('无法解码图片'));im.src=url})
}
async function withSource(file,fn){
 const url=URL.createObjectURL(file);let im
 try{im=await loadImage(url);return await fn(im)}
 finally{if(im)im.removeAttribute('src');URL.revokeObjectURL(url)}
}
function photo(img,name,file=null,w=img.naturalWidth,h=img.naturalHeight){
 return {img,ar:w/h,px:w*h,file,name,z:1,fx:.5,fy:.5}
}
async function read(file,limit){
 if(!file.size||file.type==='image/svg+xml'||/\.svgz?$/i.test(file.name))throw Error('格式不支持')
 return withSource(file,async im=>{
  let w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,limit/Math.max(w,h))
  if(!w||!h)throw Error('无效尺寸')
  let mini=document.createElement('canvas');mini.width=Math.max(1,Math.round(w*k));mini.height=Math.max(1,Math.round(h*k))
  const ctx=mini.getContext('2d');begin(ctx,mini.width,mini.height);ctx.drawImage(im,0,0,mini.width,mini.height)
  let url=mini.toDataURL('image/jpeg',.91);mini.width=mini.height=1
  return photo(await loadImage(url),file.name,file,w,h)
 })
}
function picker(single){replacing=single;$('files').multiple=!single;$('files').value='';$('files').click()}
for(let id of ['add','upload','pickEmpty'])on(id,()=>picker(false))
on('replace',()=>picker(true))
$('files').onchange=e=>importFiles([...e.target.files],replacing)
function progress(title,total){
 busy=true;abort=false;$('status').textContent=title;$('prog').max=total;$('prog').value=0;$('busy').showModal()
}
function done(){busy=false;$('busy').close()}
on('stop',()=>{abort=true;$('status').textContent='正在取消…'})
$('busy').oncancel=e=>{e.preventDefault();abort=true}
async function importFiles(files,replace=false){
 if(!files.length||busy)return
 if(replace)files=files.slice(0,1)
 let base=s.demo?[]:s.pics,limit=base.length+files.length<=12?1280:base.length+files.length<=80?650:420
 if(files.length+base.length>500&&!replace){notice('单张拼图最多可放 500 张照片，请减少选择');return}
 progress('正在读取照片',files.length);let accepted=[],failed=0;
 for(let f of files){
  if(abort)break
  try{accepted.push(await read(f,limit))}catch{failed++}
  $('prog').value++;$('status').textContent='读取照片 '+$('prog').value+' / '+files.length
  if($('prog').value%3===0)await tick()
 }
 done();if(abort)return
 if(!accepted.length){notice('未能读取照片，请尝试 JPG、PNG 或 WebP 格式');return}
 if(replace&&sel>=0){let pics=s.pics.slice();pics[sel]=accepted[0];change({pics,demo:false})}
 else change({pics:base.concat(accepted),demo:false},true)
 notice((replace?'已替换照片':'已导入 '+accepted.length+' 张照片')+(failed?'，跳过 '+failed+' 张无法读取的照片':''))
}
let dragDepth=0
document.addEventListener('dragenter',e=>{if(e.dataTransfer.types.includes('Files')&&!document.querySelector('dialog[open]')){e.preventDefault();dragDepth++;$('dragTip').hidden=false}})
document.addEventListener('dragleave',()=>{if(--dragDepth<=0){dragDepth=0;$('dragTip').hidden=true}})
document.addEventListener('dragover',e=>e.preventDefault())
document.addEventListener('drop',e=>{e.preventDefault();dragDepth=0;$('dragTip').hidden=true;if(!document.querySelector('dialog[open]'))importFiles([...e.dataTransfer.files])})
function mobileExport(){
 return matchMedia('(max-width: 850px), (pointer: coarse)').matches || /Android|iPad|iPhone|iPod|Mobile/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)
}
function exportSettings(reset=false){
 const png=$('format').value==='png', old=+$('size').value
 const lengths=png?[1920,2560,3840,6144,7680]:[1920,2560,3840]
 $('size').replaceChildren(...lengths.map(x=>new Option(dim(x).join(' × ')+' px'+(x===7680?' · 8K':x===6144?' · 6K':x===3840?' · 4K':''),x)))
 const long=reset||!lengths.includes(old)?3840:old
 $('size').value=long;$('result').hidden=true;$('save').hidden=false
 const demo=s.pics.some(p=>!p.file)
 const up=s.pics.filter((p,i)=>{
   const [,,w,h]=box(s.rects[i],long/1920,s.gap/2)
   return Math.max(w/Math.sqrt(p.px*p.ar),h/Math.sqrt(p.px/p.ar))*p.z>1.001
 }).length
 const note=[png?'无损保存拼图像素。':'JPG 文件更小，会损失部分细节。']
 if(demo)note.push('示例使用缩略图，建议导入原图。')
 else note.push('按当前裁切从原图合成。')
 if(up)note.push(up+' 张照片需放大，可能偏软。')
 if(long>3840)note.push('大尺寸占用较多内存，建议在电脑上导出。')
 $('note').textContent=note.join('')
}
on('export',()=>{
 $('save').lastChild.textContent=mobileExport()?'生成图片':'保存图片'
 exportSettings(true)
 $('exportBox').showModal()
})
$('exportBox').onclose=()=>{if(downloadURL){URL.revokeObjectURL(downloadURL);downloadURL=null}$('saved').removeAttribute('src');tempFile=null}
for(let id of ['size','format'])$(id).onchange=()=>exportSettings()
async function generate(long,format){
 let [w,h]=dim(long),c=document.createElement('canvas');c.width=w;c.height=h;
 try{
  let ctx=c.getContext('2d');begin(ctx,w,h)
  for(let i=0;i<s.pics.length;i++){
   if(abort)return;
   let p=s.pics[i],r=box(s.rects[i],long/1920,s.gap/2)
   let draw=im=>paint(ctx,im,r,p)
   if(p.file)await withSource(p.file,draw);else draw(p.img)
   $('prog').value=i+1;if(i%5===0)await tick()
  }
  if(abort)return;yearArt(ctx,long/1920)
  $('status').textContent='正在生成图片…';await tick()
  return await new Promise((resolve,reject)=>{
   const finish=b=>b&&b.type==='image/'+format?resolve(b):reject(Error('编码失败'))
   if(format==='png')c.toBlob(finish,'image/png')
   else c.toBlob(finish,'image/jpeg',.96)
  })
 }finally{c.width=1;c.height=1}
}
on('save',async()=>{
 let kind=$('format').value,long=+$('size').value
 progress('正在合成照片…',s.pics.length)
 try{
  let blob=await generate(long,kind);done();if(abort||!blob)return;
  if(downloadURL)URL.revokeObjectURL(downloadURL)
  let a=$('dl');downloadURL=URL.createObjectURL(blob);a.href=downloadURL;a.download='年映-'+s.year+'-'+dim(long).join('x')+'.'+(kind==='png'?'png':'jpg');
  $('saved').src=downloadURL;
  $('result').hidden=false;$('save').hidden=true;
  $('note').textContent='已生成 '+dim(long).join(' × ')+' px · '+(kind==='png'?'无损 PNG':'JPG')+' · '+(blob.size/1048576).toFixed(2)+' MB'
  tempFile=new File([blob],a.download,{type:blob.type})
  const mobile=mobileExport()
  $('share').hidden=mobile||!navigator.canShare?.({files:[tempFile]});
  if(!mobile)a.click()
  $('exportBox').scrollTop=$('exportBox').scrollHeight
 }catch(e){done();$('note').textContent='生成失败，请尝试较小尺寸，或重新导入原图。';console.error(e)}
})
on('share',async()=>{try{await navigator.share({files:[tempFile]})}catch(e){if(e.name!=='AbortError')$('note').textContent='请点击下载链接'}})
new ResizeObserver(fit).observe($('space'))
window.addEventListener('resize',()=>{fit();if($('cropBox').open)initCrop()})
function start(){plan();refresh()}
start()

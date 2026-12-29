// Optional page renderer. Use a dark background and one step per layer after the overview.
const {root, page, state, step, frozen, select, esc}=ctx
const n=page.steps.length-1
if(n<2||n>8)throw Error('Use 2–8 layers after the overview')
state.layer=state.i===0?null:state.i-1
root.innerHTML='<h1>'+esc(page.title)+'</h1><div class="row" style="height:495px"><div class="col" style="width:405px"><h2 class="a">'+esc(step.label)+'</h2><p>'+esc(step.body)+'</p><div class="row" style="gap:8px;flex-wrap:wrap"></div><small>拖动旋转，滚轮缩放</small></div><div class="flex full"><canvas class="net" aria-label="三维神经网络"></canvas></div></div>'
page.steps.forEach((t,i)=>{
  const b=document.createElement('button')
  b.className='chip'+(state.i===i?' on':'')
  b.textContent=t.tab||t.label
  b.onclick=()=>select(i)
  root.querySelector('.col .row').append(b)
})
const cv=root.querySelector('.net'),pen=cv.getContext('2d'),w=cv.clientWidth,h=cv.clientHeight,dpr=Math.min(2,Math.max(1,devicePixelRatio*innerWidth/1440));cv.width=w*dpr;cv.height=h*dpr;pen.scale(dpr,dpr)
let s=state,start=0,drag=null,T=0,raf,depth=n-2;s.rx??=-.21;s.ry??=.55;s.zoom??=1
const layers=Array.from({length:n},(_,j)=>{let cnt=j===0?9:j===n-1?4:16,k=Math.sqrt(cnt);return Array.from({length:cnt},(_,i)=>[(j-(n-1)/2)*Math.min(139,590/(n-1)),(Math.floor(i/k)-(k-1)/2)*86,(i%k-(k-1)/2)*86])})
function draw(t){pen.globalAlpha=1;let dt=Math.min(40,t-start);start=t;if(!frozen()&&!drag)T+=dt*.001
let a=s.ry+(s.fixed?0:.12*Math.sin(T*.6)),b=s.rx,co=Math.cos(a),si=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),scale=Math.min(w/820,h/520)*s.zoom
function project([x,y,z]){let u=x*co+z*si,v=z*co-x*si,q=v*cb+y*sb,r=scale*1350/(1350-q);return [w*.5+u*r,h*.5+(y*cb-v*sb)*r,q,r]}
const groups=layers.map(g=>g.map(project)),colors=['#6ae9ff','#50bbff','#478eff','#8b9fff','#74eccc','#ffbd64'],phase=s.layer??((T*.7)%(n+.6)),nodes=[]
for(let j=0;j<n;j++){
let col=colors[j===n-1?5:j%5],g=groups[j],bright=Math.max(0,1-Math.abs(phase-j));g.forEach((p,i)=>{nodes.push({p,col,bright});if(!j)return
groups[j-1].forEach((q,k)=>{if((k*5+i)%4===1)return;pen.strokeStyle=col;pen.globalAlpha=.065+((k+i*3)%7===1?.16:.01)+bright*.065;pen.lineWidth=1.1;pen.beginPath();pen.moveTo(q[0],q[1]);pen.lineTo(p[0],p[1]);pen.stroke()
let m=phase-j+1;if(m>0&&m<1&&(k*11+i)%8===0){pen.globalAlpha=.95;pen.fillStyle='#e0fcff';pen.beginPath();pen.arc(q[0]+m*(p[0]-q[0]),q[1]+m*(p[1]-q[1]),2.2,0,7);pen.fill()}})})}
pen.globalAlpha=1;nodes.sort((a,b)=>a.p[2]-b.p[2]).forEach(({p:[x,y,z,k],col,bright})=>{pen.globalAlpha=s.layer==null?1:.25+bright*.75;let r=(9+bright*(s.layer==null?3:5))*k;let halo=pen.createRadialGradient(x,y,0,x,y,r*3.3);halo.addColorStop(0,col+'83');halo.addColorStop(1,col+'00');pen.fillStyle=halo;pen.fillRect(x-r*3.3,y-r*3.3,r*6.6,r*6.6);let g=pen.createRadialGradient(x-r*.32,y-r*.38,0,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.42,col);g.addColorStop(1,col+'80');pen.fillStyle=g;pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fill()})
}
let running=true;function tick(t){if(!running)return;pen.clearRect(0,0,w,h);draw(t);raf=requestAnimationFrame(tick)}tick(performance.now())
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,s.ry,s.rx];s.fixed=true}
cv.onpointermove=e=>{if(!drag)return;s.ry=drag[2]+(e.clientX-drag[0])*.007;s.rx=drag[3]-(e.clientY-drag[1])*.007}
cv.onlostpointercapture=cv.onpointerup=()=>drag=null
cv.onwheel=e=>{e.preventDefault();s.zoom=Math.max(.58,Math.min(1.3,s.zoom-e.deltaY*.001))}
return {dispose:()=>{running=false;cancelAnimationFrame(raf)}}

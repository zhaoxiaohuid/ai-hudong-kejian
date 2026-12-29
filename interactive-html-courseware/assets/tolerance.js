// Measurement in integer tenths avoids binary rounding at either boundary.
const {root,page,state,select,esc}=ctx
const {low,high,min,max,unit}=page.scale
const fmt=x=>(x/10).toFixed(1)+' '+unit
const percent=x=>100*(x-min)/(max-min)+'%'
root.innerHTML='<h1>'+esc(page.title)+'</h1><div class="row" style="height:420px"><div class="col" style="width:420px"><h2></h2><p></p><small>示例合格范围　'+esc(fmt(low))+' 至 '+esc(fmt(high))+'，含两端</small></div><div class="flex col info"><div class="row space"><output style="font-size:52px"></output><h2></h2></div><div class="relative" style="height:85px;background:var(--tint)"><div style="position:absolute;inset:0 auto 0 '+percent(low)+';width:'+percent(high+min-low)+';background:var(--alt);opacity:.25"></div><b style="position:absolute;top:0;bottom:0;width:5px;transform:translateX(-50%)"></b></div><input aria-label="测量值" type="range" style="width:100%;margin:0;height:36px;accent-color:var(--a)" min="'+min+'" max="'+max+'" step="1"><div class="row space"><small>'+esc(fmt(min))+'</small><small>'+esc(fmt(max))+'</small></div></div></div><div class="tabs"></div>'
const input=root.querySelector('input')
page.steps.forEach((s,i)=>{
  const b=document.createElement('button')
  b.className='tab';b.textContent=s.tab||s.label
  b.onclick=()=>{delete state.manual;select(i)}
  root.querySelector('.tabs').append(b)
})
function paint(x){
  const ok=x>=low&&x<=high, color=ok?'var(--alt)':'var(--hot)'
  const [title,result]=root.querySelectorAll('h2'), step=page.steps[state.i]
  title.textContent=step.label;root.querySelector('p').textContent=step.body
  input.value=x;root.querySelector('output').textContent=fmt(x)
  result.textContent=step.predict?'待判断':ok?'合格':'超差'
  result.style.color=step.predict?'var(--a)':color
  const mark=root.querySelector('b');mark.style.left=percent(x);mark.style.background=result.style.color
  root.querySelectorAll('.tab').forEach((b,i)=>b.classList.toggle('on',i===state.i))
}
input.oninput=()=>{
  const x=input.valueAsNumber
  const i=page.steps.findIndex(t=>t.outcome===(x>=low&&x<=high?'in':'out'))
  state.manual={i,x};select(i,false);paint(x)
}
paint(state.manual?.i===state.i?state.manual.x:page.steps[state.i].value)

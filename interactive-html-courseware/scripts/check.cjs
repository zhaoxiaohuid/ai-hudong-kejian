/* For courses built with the bundled player. node check.cjs FILE [NEW_SCREEN_DIR] */
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const [file,shots]=process.argv.slice(2)
if(!file)throw Error('Provide an HTML file')
const url=pathToFileURL(path.resolve(file)).href
const viewport={width:Number(process.env.QA_WIDTH||1366),height:Number(process.env.QA_HEIGHT||768)}
;(async()=>{
  if(shots)fs.mkdirSync(shots)
  const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH||undefined})
  try{
    const context=await browser.newContext({viewport,offline:true,serviceWorkers:'block',acceptDownloads:false})
    const page=await context.newPage()
    page.setDefaultTimeout(4000)
    const issues=[]
    page.on('pageerror',e=>issues.push(e.message))
    page.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,180))})
    page.on('request',r=>{if(!/^(data|blob):/.test(r.url())&&r.url()!==url)issues.push('Dependency '+r.url().slice(0,160))})
    await page.goto(url)
    if(issues.length)throw Error(issues.join("\n"))
    await page.waitForSelector('main[data-page]')
    const route=await page.evaluate(()=>pages.flatMap(p=>p.steps.map((_,i)=>[p.no,i+1,p.steps.length])))
    const read=()=>page.locator('main').evaluate(m=>[+m.dataset.page,+m.dataset.step,+m.dataset.count])
    const key=k=>page.keyboard.press(k)
    const verify=async snap=>{
      assert.deepEqual(await read(),snap,'Expected page / step / count '+snap.join('/'))
    }
    await key('o');await key('PageDown');await verify(route[0]);await key('Escape')
    await key('PageUp');await verify(route[0])
    for(let i=0;i<route.length;i++){
      const snap=route[i]
      if(i)await key('PageDown')
      await verify(snap)
      const errors=await page.evaluate(async()=>{
        await document.fonts.ready
        // Ignore only the vertical offset of the entering section, not its final layout.
        for(const a of document.querySelector('main>section').getAnimations()){
          if(a.animationName==='enter')a.finish()
        }
        const errors=[]
        await Promise.all([...document.images].map(img=>img.decode().catch(()=>errors.push('image decode'))))
        for(const el of document.querySelectorAll('header,footer,main,main>section,.tabs,#course,#unit,#sect')){
          if(el.scrollWidth>el.clientWidth+3||el.scrollHeight>el.clientHeight+3)
            errors.push('Check overflow '+(el.id||el.className||el.tagName))
        }
        return errors
      })
      issues.push(...errors.map(e=>snap.join('/')+' '+e))
      if(shots){
        await page.waitForTimeout(Number(process.env.QA_SETTLE||550))
        await page.screenshot({path:path.join(shots,'p'+snap[0]+'-s'+snap[1]+'.png')})
      }
    }
    await key('PageDown');await verify(route.at(-1))
    for(let i=route.length-2;i>=0;i--){await key('PageUp');await verify(route[i])}
    await key('End');assert.equal((await read())[0],route.at(-1)[0])
    await key('Home');await key('r');await verify(route[0])
    const second=route.find(r=>r[0]!==route[0][0])
    if(second){
      await key('Shift+PageDown');assert.equal((await read())[0],second[0])
      await page.locator('#prev').click();await verify(route[0])
    }
    if(issues.length)throw Error([...new Set(issues)].join('\n'))
    console.log('OK',file,viewport,route.length,'positions forward & backward, offline')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

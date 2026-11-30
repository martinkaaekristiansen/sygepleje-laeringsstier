// Cold contexts, identical Pages subpath and viewport. Run without other browser jobs.
const { chromium } = require('playwright');
const fs = require('node:fs'), path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawnSync } = require('node:child_process');
(async () => {
  const after = process.cwd(), before = process.env.MEDICATION_BASELINE || '/workspace/work/fordoejelse-release';
  const { startStaticServer } = await import(pathToFileURL(path.join(after,'scripts/static-server.js')));
  const result = { date:new Date().toISOString(),conditions:{node:process.version,browser:'Playwright 1.56.1 Chromium',viewport:'1280 × 800',samples:3,cache:'new context per sample',network:'local server, same Pages subpath, no throttling',limitations:'Local timings and heap are noisy; this is not physical iPhone or public-network performance.'},build:{},home:{},medication:[] };
  for(const [name,root] of [['before',before],['after',after]]) {
    const times=[];
    for(let i=0;i<3;i++) { const begin=performance.now(),r=spawnSync(process.execPath,['scripts/build.js'],{cwd:root,encoding:'utf8'});if(r.status)throw Error(r.stderr);times.push(performance.now()-begin); }
    const m=JSON.parse(fs.readFileSync(path.join(root,'artifacts/build-manifest.json')));
    result.build[name]={timesMs:times,medianMs:[...times].sort((a,b)=>a-b)[1],bytes:m.bytes,files:m.files.length,asset:m.assets};
  }
  const browser=await chromium.launch({args:['--no-sandbox']});
  try {
    for(const [name,root] of [['before',before],['after',after]]) {
      const server=await startStaticServer({root:path.join(root,'dist'),prefix:'/sygepleje-laeringsstier/'});
      const samples=[];
      try { for(let i=0;i<3;i++) {
        const context=await browser.newContext({viewport:{width:1280,height:800}}),page=await context.newPage();
        await page.goto(server.url);await page.locator('.continue-section').waitFor();await page.waitForLoadState('networkidle');
        const cdp=await context.newCDPSession(page);
        samples.push({...await page.evaluate(()=>({domContentLoadedMs:performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd,loadMs:performance.getEntriesByType('navigation')[0].loadEventEnd,bytes:performance.getEntriesByType('resource').reduce((n,r)=>n+r.decodedBodySize,0),requests:performance.getEntriesByType('resource').length,medicationBankLoaded:performance.getEntriesByType('resource').some(r=>r.name.includes('medication-bank'))})),heapBytes:(await cdp.send('Runtime.getHeapUsage')).usedSize});
        if(name==='after') {
          const begin=performance.now();await page.goto(server.url+'#/sti/medicinregning/oversigt');await page.locator('[data-med=element]').first().waitFor();const overviewReadyMs=performance.now()-begin;await page.locator('[data-med=element]').first().click();await page.locator('#med-answer').waitFor();const questionReadyMs=performance.now()-begin;await page.waitForLoadState('networkidle');
          result.medication.push({overviewReadyMs,questionReadyMs,...await page.evaluate(()=>({totalBytes:performance.getEntriesByType('resource').reduce((n,r)=>n+r.decodedBodySize,0),totalRequests:performance.getEntriesByType('resource').length,unrelatedRenderers:performance.getEntriesByType('resource').filter(r=>/\/(blood-game|digestion-game|oxygen-game)\.js/.test(r.name)).map(r=>r.name),domNodes:document.querySelectorAll('*').length})),heapBytes:(await cdp.send('Runtime.getHeapUsage')).usedSize});
        }
        await context.close();
      }}finally{await new Promise(r=>server.close(r));}
      result.home[name]=samples;
    }
  }finally{await browser.close();}
  fs.writeFileSync('docs/codex-medicinregning/performance.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});

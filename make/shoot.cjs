// Renders covers.html to img/cover-<slug>.webp. Needs Playwright: PW=/path/to/@playwright/test node make/shoot.cjs
const {chromium}=require(process.env.PW||'@playwright/test'),path=require('path')
const all='zimma emu8086-lab-studio switchboard hot-experts oncovariant lab-report-studio devfest-check-in gpio-planner usb-sanitizer esp32-arcade laser-link robots carryover'.split(' ')
;(async()=>{const b=await chromium.launch({channel:'chromium'});await Promise.all(all.map(async c=>{const p=await b.newPage({viewport:{width:1600,height:900}});await p.goto('file://'+path.join(__dirname,'covers.html')+'?c='+c);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:process.argv[2]+'/'+c+'.png'})}));await b.close()})()

import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const id=process.argv[2];
if(!id||!/^\d{3}-[a-z0-9-]+$/.test(id))throw new Error('Usage: node tools/package-short-review.mjs <id-slug> [output-directory]');
const output=path.resolve(process.argv[3]||path.join(repo,'exports',id,'review'));
const model=JSON.parse(readFileSync(path.join(repo,'content',id,'outputs/youtube-short/scenes-motion.json'),'utf8'));
if(model.content_id!==id||!Number.isFinite(model.duration)||model.duration<=0)throw new Error('Invalid review model');
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const duration=model.duration,videoName=`${id}-short-v2-motion.mp4`;
let doc=readFileSync(path.join(repo,'assets',id,'youtube-short-motion.html'),'utf8').replace('__SHORT_DATA__',JSON.stringify(model).replaceAll('</','<\\/')).replace("if(!location.search.includes('export'))","if(false)");
doc=doc.replace(/url\('([^']+\.woff2)'\)/g,(_,file)=>`url('data:font/woff2;base64,${readFileSync(path.resolve(repo,'assets',id,file)).toString('base64')}')`);
mkdirSync(output,{recursive:true});
const json=s=>JSON.stringify(s).replaceAll('</','<\\/');
writeFileSync(path.join(output,`${id}-motion-review.html`),`<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(model.title)} · Motion review</title><style>
*{box-sizing:border-box}body{margin:0;padding:22px;background:#101923;color:#eff6ee;font:16px system-ui,sans-serif}main{max-width:850px;margin:auto}h1{font-size:24px;margin:0 0 8px}p{color:#a5b5c3;line-height:1.7;margin:0 0 20px}.layout{display:grid;grid-template-columns:minmax(0,390px) minmax(0,1fr);gap:24px}.preview{position:relative;aspect-ratio:9/16;overflow:hidden;background:#101923;border-radius:12px}iframe{position:absolute;left:0;top:0;width:1080px;height:1920px;border:0;transform-origin:top left}.controls{display:grid;align-content:start;gap:14px}button,a{font:inherit;padding:12px 16px;min-height:44px;border:1px solid #3a4b59;border-radius:8px;background:#192631;color:#eff6ee;cursor:pointer;text-decoration:none}button:hover,button[aria-current="step"]{border-color:#a3ef72}#play{background:#a3ef72;color:#101923;font-weight:700}.buttons{display:flex;gap:10px;flex-wrap:wrap}label{display:grid;gap:10px}input{width:100%;accent-color:#a3ef72}.steps{display:grid;gap:8px}.steps button{text-align:left}.note{color:#a5b5c3;font-size:14px;line-height:1.7}#time{font-variant-numeric:tabular-nums}@media(max-width:650px){body{padding:14px}.layout{grid-template-columns:1fr}.preview{width:min(100%,390px);margin:auto}.steps{grid-template-columns:repeat(2,minmax(0,1fr))}.steps button{font-size:14px}}
</style></head><body><main><h1>${escape(model.title)}</h1><p>${duration} วินาที · ${escape(model.review_summary||'ต้นแบบการโต้ตอบของระบบ')}</p><div class="layout"><div class="preview"><iframe title="ภาพจำลองการทำงานของระบบ"></iframe></div><div class="controls"><div class="buttons"><button id="play" aria-pressed="false">เล่น</button><button id="replay">เริ่มใหม่</button></div><label>เวลา <span id="time">0.0 / ${duration.toFixed(1)} วินาที</span><input id="seek" aria-label="เลื่อนเวลา" type="range" min="0" max="${duration}" step="0.1" value="0"></label><div class="steps"></div><p class="note">ภาพจำลอง ไม่มีการเรียกเครื่องมือจริง<br>ต้นแบบนี้ยังไม่มีเสียงบรรยาย</p><a href="${videoName}">เปิด MP4 พร้อมเสียงประกอบ</a></div></div></main><script>
const doc=${json(doc)},model=${json(model)},frame=document.querySelector('iframe'),play=document.querySelector('#play'),seek=document.querySelector('#seek'),clock=document.querySelector('#time');let time=0,playing=false,last=0,ready=false;
function draw(){if(ready)frame.contentWindow.renderAt(time);seek.value=time;clock.textContent=time.toFixed(1)+' / '+model.duration.toFixed(1)+' วินาที';const current=Math.min(time,model.duration-.001),i=model.scenes.findIndex(s=>current>=s.start&&current<s.end);document.querySelectorAll('.steps button').forEach((b,j)=>{if(i===j)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})}
function setPlaying(value){playing=value;last=performance.now();play.textContent=playing?'หยุดชั่วคราว':'เล่น';play.setAttribute('aria-pressed',String(playing))}
play.onclick=()=>{if(time>=model.duration)time=0;setPlaying(!playing);draw()};document.querySelector('#replay').onclick=()=>{time=0;setPlaying(true);draw()};seek.oninput=()=>{time=Number(seek.value);setPlaying(false);draw()};
model.scenes.forEach((s,i)=>{const b=document.createElement('button');b.textContent=String(i+1).padStart(2,'0')+' · '+s.eyebrow.split(' / ').pop();b.onclick=()=>{time=s.start;setPlaying(false);draw()};document.querySelector('.steps').append(b)});
frame.onload=()=>{ready=true;frame.contentDocument.fonts.ready.then(draw)};frame.srcdoc=doc;new ResizeObserver(()=>{frame.style.transform='scale('+document.querySelector('.preview').clientWidth/1080+')'}).observe(document.querySelector('.preview'));
function tick(now){if(playing&&ready){time=Math.min(model.duration,time+(now-last)/1000);if(time>=model.duration)setPlaying(false);draw()}last=now;requestAnimationFrame(tick)}requestAnimationFrame(tick);
</script></body></html>`);
const exported=path.join(repo,'exports',id,'youtube-short-motion');
copyFileSync(path.join(exported,videoName),path.join(output,videoName));
copyFileSync(path.join(exported,`${id}-scene-${model.scenes.length}.jpg`),path.join(output,`${id}-motion-cover.jpg`));
console.log('Packaged motion video and interactive review');

import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import ffmpeg from 'ffmpeg-static';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const id = process.argv[2];
if (!id || !/^\d{3}-[a-z0-9-]+$/.test(id)) throw new Error('Usage: node tools/render-short.mjs <id-slug> [--stills] [--variant=name]');
const stillsOnly = process.argv.includes('--stills');
const variantArg = process.argv.find(arg => arg.startsWith('--variant='));
const variant = variantArg?.slice('--variant='.length);
if (variant !== undefined && !/^[a-z][a-z0-9-]*$/.test(variant)) throw new Error('Invalid variant');
const suffix = variant ? `-${variant}` : '';
const videoStem = variant ? `${id}-short-v2-${variant}` : `${id}-short-v1`;
const input = path.join(root, 'content', id, 'outputs', 'youtube-short', `scenes${suffix}.json`);
const source = path.join(root, 'assets', id, `youtube-short${suffix}.html`);
const model = JSON.parse(readFileSync(input, 'utf8'));
if (model.content_id !== id || model.width !== 1080 || model.height !== 1920 || model.fps !== 30) throw new Error('Invalid short model');
let cursor = 0;
const ledger = readFileSync(path.join(root, 'content', id, 'core', 'research.md'), 'utf8');
for (const scene of model.scenes) {
  if (scene.start !== cursor || scene.end <= scene.start || !scene.claim_refs?.length) throw new Error('Invalid scene timeline or missing claim refs');
  for (const ref of scene.claim_refs) if (!ledger.includes(ref)) throw new Error(`Unknown claim ${ref}`);
  cursor = scene.end;
}
if (cursor !== model.duration) throw new Error('Scene duration mismatch');
const browser = [process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium', '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].filter(Boolean).find(existsSync);
if (!browser) throw new Error('Chromium browser required; set CHROME_PATH');
const out = path.join(root, 'exports', id, `youtube-short${suffix}`);
const frames = path.join(root, 'exports', id, `frames-youtube-short${suffix}`);
mkdirSync(out, { recursive: true }); mkdirSync(frames, { recursive: true });
const profile = mkdtempSync(path.join(frames, 'browser-profile-'));
const generated = path.join(root, 'assets', id, `.youtube-short${suffix}.generated.html`);
writeFileSync(generated, readFileSync(source, 'utf8').replace('__SHORT_DATA__', JSON.stringify(model).replaceAll('</', '<\\/')));
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--window-size=1080,1920', 'about:blank'], { stdio: 'ignore', windowsHide: true });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
class CDP {
  constructor(url) { this.ws = new WebSocket(url); this.id = 0; this.pending = new Map(); }
  async connect() {
    await new Promise((resolve, reject) => { this.ws.addEventListener('open', resolve, { once: true }); this.ws.addEventListener('error', reject, { once: true }); });
    this.ws.addEventListener('message', ({ data }) => {
      const m = JSON.parse(data); const p = this.pending.get(m.id); if (!p) return;
      clearTimeout(p.timer); this.pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result);
    });
  }
  call(method, params = {}, sessionId) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 30000);
      this.pending.set(id, { resolve, reject, timer });
      this.ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }
  close() { this.ws.close(); }
}
function makeAudio(filename) {
  const sr = 48000, samples = Math.round(model.duration * sr), data = Buffer.alloc(44 + samples * 4);
  data.write('RIFF'); data.writeUInt32LE(data.length - 8, 4); data.write('WAVE', 8); data.write('fmt ', 12); data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22); data.writeUInt32LE(sr, 24); data.writeUInt32LE(sr * 4, 28); data.writeUInt16LE(4, 32); data.writeUInt16LE(16, 34); data.write('data', 36); data.writeUInt32LE(samples * 4, 40);
  const chords = [[110,164.8138,220,277.1826],[130.8128,196,261.6256,329.6276],[146.8324,220,293.6648,369.9944],[110,164.8138,220,277.1826]];
  for (let i = 0; i < samples; i++) {
    const t = i / sr, chord = chords[Math.floor(t/7)%chords.length];
    const fade = Math.min(1,t/1.4,(model.duration-t)/2), beat = t % .75;
    let left = 0, right = 0;
    for (let k=0;k<chord.length;k++) {
      const amp=.015*(.7+.3*Math.sin(t*.7+k));
      left += Math.sin(2*Math.PI*chord[k]*t)*amp;
      right += Math.sin(2*Math.PI*(chord[k]+.25)*t)*amp;
    }
    const pluck = .026*Math.exp(-beat*10)*Math.sin(2*Math.PI*chord[Math.floor(t/.75)%4]*2*t);
    left+=pluck; right+=pluck;
    for (const s of model.scenes) { const d=t-s.start; if(d>=0&&d<.18){const cue=.024*Math.exp(-d*28)*Math.sin(2*Math.PI*(660-140*d)*d);left+=cue;right+=cue;} }
    data.writeInt16LE(Math.round(Math.max(-1,Math.min(1,left*fade))*32767),44+i*4);
    data.writeInt16LE(Math.round(Math.max(-1,Math.min(1,right*fade))*32767),46+i*4);
  }
  writeFileSync(filename,data);
}
let cdp;
try {
  const portFile = path.join(profile, 'DevToolsActivePort');
  for(let tries=0; !existsSync(portFile); tries++){ if(tries>200)throw new Error('Browser startup timeout');await sleep(50); }
  const [port, socket] = readFileSync(portFile,'utf8').trim().split(/\r?\n/);
  cdp=new CDP(`ws://127.0.0.1:${port}${socket}`);await cdp.connect();
  const {targetId}=await cdp.call('Target.createTarget',{url:'about:blank'});
  const {sessionId}=await cdp.call('Target.attachToTarget',{targetId,flatten:true});
  await cdp.call('Page.enable',{},sessionId);
  await cdp.call('Emulation.setDeviceMetricsOverride',{width:1080,height:1920,deviceScaleFactor:1,mobile:false},sessionId);
  await cdp.call('Page.navigate',{url:`${pathToFileURL(generated).href}?export=1`},sessionId);
  await cdp.call('Runtime.evaluate',{expression:'document.fonts.ready',awaitPromise:true},sessionId);
  const setTime = async t => {
    const r=await cdp.call('Runtime.evaluate',{expression:`window.renderAt(${t});new Promise(resolve=>requestAnimationFrame(()=>resolve(window.audit())))`,awaitPromise:true,returnByValue:true},sessionId);
    if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));
    if(!r.result?.value?.fonts)throw new Error('Thai font unavailable');
    if(r.result.value.overflows.length)throw new Error(`Layout overflow at ${t}s: ${r.result.value.overflows.join(', ')}`);
    return r.result.value;
  };
  const screenshot=async filename=>{
    const {data}=await cdp.call('Page.captureScreenshot',{format:'jpeg',quality:90,fromSurface:true,captureBeyondViewport:false},sessionId);
    writeFileSync(filename,Buffer.from(data,'base64'));
  };
  const audits=[];
  for(let i=0;i<model.scenes.length;i++){
    const t=model.scenes[i].start+Math.min(3,model.scenes[i].end-model.scenes[i].start-1);
    audits.push({time:t,...await setTime(t)});
    await screenshot(path.join(out,`${id}-scene-${i+1}.jpg`));
  }
  writeFileSync(path.join(out,'layout-qa.json'),JSON.stringify(audits,null,2));
  if(!stillsOnly){
    const renderFps=15,total=model.duration*renderFps;
    for(let i=0;i<total;i++){
      await setTime(i/renderFps);
      await screenshot(path.join(frames,`frame-${String(i).padStart(5,'0')}.jpg`));
      if(i%75===0)console.log(`Rendered ${i/renderFps}s / ${model.duration}s`);
    }
    const audio=path.join(out,`${id}-original-audio.wav`);makeAudio(audio);
    execFileSync(ffmpeg,['-y','-framerate',String(renderFps),'-i',path.join(frames,'frame-%05d.jpg'),'-i',audio,'-vf','fps=30,format=yuv420p','-c:v','libx264','-preset','fast','-crf','19','-af','volume=4','-c:a','aac','-b:a','160k','-t',String(model.duration),'-movflags','+faststart',path.join(out,`${videoStem}.mp4`)],{stdio:'inherit',windowsHide:true});
    const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
    writeFileSync(path.join(out,'render-manifest.json'),JSON.stringify({content_id:id,variant:variant??'original',rendered_at:new Date().toISOString(),duration:model.duration,width:1080,height:1920,fps:30,render_fps:renderFps,inputs:{scenes:hash(input),template:hash(source),renderer:hash(fileURLToPath(import.meta.url))},video_sha256:hash(path.join(out,`${videoStem}.mp4`)),audio_basis:'Original procedural synthesis; no samples or narration'},null,2));
  }
  console.log(`Short ${stillsOnly?'stills':'video'}: ${out}`);
} finally {
  cdp?.close(); child.kill();
  await sleep(500);
  // Only remove the fresh renderer profile within the frame directory.
  if(path.resolve(profile).startsWith(path.resolve(frames)+path.sep)) {
    try{rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:300});}catch(e){console.warn(`Profile cleanup: ${e.message}`);}
  }
  rmSync(generated,{force:true});
}

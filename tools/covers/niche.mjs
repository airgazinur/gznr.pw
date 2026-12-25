// Снимает «Подсчёт нишевости» из студии Ongaku по кадру: node niche.mjs <папка сборки студии> <куда кадры>
import puppeteer from 'puppeteer-core';import fs from 'fs';import {serve} from './srv.mjs';
const [,,dist,out]=process.argv;const FROM=1.45,TO=9.7,FPS=60,W=390,H=502,UP=38;
fs.mkdirSync(out,{recursive:true});const s=await serve(dist);const n=Math.round((TO-FROM)*FPS)+1;let k=0;const t0=Date.now();
const work=async()=>{const b=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new',args:['--hide-scrollbars','--force-color-profile=srgb']});const p=await b.newPage();await p.setViewport({width:W,height:844,deviceScaleFactor:2});await p.goto(`${s.url}/?screen=profile.niche&state=play`);
 await p.waitForFunction(()=>{try{return document.querySelector('iframe').contentWindow.eval('ready')}catch{return false}});await p.evaluate(async up=>{await document.fonts.ready;document.querySelector('iframe').style.top=-up+'px'},UP);
 while(k<n){const i=k++;await p.evaluate(t=>new Promise(r=>{const w=document.querySelector('iframe').contentWindow;w.eval(`jump(${t},false)`);w.requestAnimationFrame(()=>w.requestAnimationFrame(()=>requestAnimationFrame(r)))}),FROM+i/FPS);
  if(i===0)await p.screenshot({path:out+'/still.png'});
  await p.screenshot({path:`${out}/${String(i).padStart(4,'0')}.png`,clip:{x:0,y:0,width:W,height:H}})}
 await b.close()};
await Promise.all([1,2,3,4,5].map(work));s.close();console.log('кадров',n,((Date.now()-t0)/1000).toFixed(0)+' с');

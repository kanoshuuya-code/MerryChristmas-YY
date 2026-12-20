'use strict';
const $=id=>document.getElementById(id);
const paths={
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 shrink:'M9 3v6H3m12-6v6h6m0 6h-6v6m-6 0v-6H3',
 heart:'M12 21 3.7 12.8C-2 6.5 6.3-.6 12 5.8c5.7-6.4 14 .7 8.3 7Z',
 crescent:'M20.9 14A9.4 9.4 0 0 1 10 3.1 9.5 9.5 0 1 0 20.9 14Z',
 galaxy:'M21 10C19 1 6 2 6 10c0 7 10 7 10 1 0-4-6-4-6 0a2 2 0 1 0 4 1M3 14c2 9 15 8 15 0M4 6v.1M20 18v.1',
 hand:'M7 13V5a1.6 1.6 0 0 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6.5a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v7A7.6 7.6 0 0 1 12 22a7 7 0 0 1-5.4-2.6L2 13a1.7 1.7 0 0 1 2.5-2.3L7 13Z',
 music:'M9 17.5V5l11-2v13M9 9l11-2M9 17.5c0 4-6.5 5-6.5 1.4 0-3.3 6.5-4.2 6.5-1.4Zm11-2c0 4-6.5 5-6.5 1.4 0-3.3 6.5-4.2 6.5-1.4Z',
 playing:'M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4',
 help:'M7.9 7.6a4.25 4.25 0 1 1 6.7 3.5c-2 1.4-2.6 1.6-2.6 4M12 19v.6',
 left:'m15.5 5-7 7 7 7',right:'m8.5 5 7 7-7 7',back:'m9 5-6 6 6 6M4 11h11a5 5 0 0 1 0 10h-3',
 gift:'M2 8h20v4H2zM4 12v9h16v-9M12 8v13M12 8C1 8 4 0 8 3c2 1 4 5 4 5Zm0 0c11 0 8-8 4-5-2 1-4 5-4 5Z',
 cards:'m5 18-2 1L1 5l12-2 .4 2M7 7l13-1 1 15-13 1zM14 10l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z',
 tree:'m12 1-6 8h3l-5 5h4l-5 5h18l-5-5h4l-5-5h3zM12 19v4',
 cut:'M9 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm0 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 10l13 9M8 14l13-9',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 mail:'M2 5h20v14H2ZM2 6l10 8L22 6',
 star:'M12 1l2.5 8.5L23 12l-8.5 2.5L12 23l-2.5-8.5L1 12l8.5-2.5Z'
};
const icon=key=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem('xmas_'+key))??def}catch{return def}};
const write=(key,value)=>{try{localStorage.setItem('xmas_'+key,JSON.stringify(value))}catch{toast('浏览器无法保存，下次打开记录可能会丢失')}};
let toastTimer;
function toast(text){
 const box=$('toast');box.textContent=text;box.classList.add('visible');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove('visible'),2500);
}
const esc=s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const music=$('bgm');
music.volume=.4;
let musicDecided=false,ctx,muted=false;
function toggleMusic(play){
 musicDecided=true;muted=!play;
 if(play)music.play().catch(()=>toast('音乐暂时没能播放，请再点一次音符'));
 else music.pause();
}
for(const e of ['play','pause'])music.addEventListener(e,()=>{
 $('music').setAttribute('aria-pressed',!music.paused);
 $('music').setAttribute('aria-label',music.paused?'播放音乐':'暂停音乐');
 $('music').innerHTML=icon(music.paused?'music':'playing');
});
$('music').onclick=()=>toggleMusic(music.paused);
function soundStart(e){
 if(!musicDecided&&!e.target.closest('#music'))toggleMusic(true);
 if(!ctx&&window.AudioContext)ctx=new AudioContext();
 if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
}
document.addEventListener('pointerdown',soundStart);
document.addEventListener('keydown',soundStart);
function chime(notes=[659,988]){
 if(!ctx||muted)return;
 notes.forEach((note,i)=>{
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.115;
   o.frequency.value=note;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045,t+.015);
   g.gain.exponentialRampToValueAtTime(.0001,t+1.3);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+1.4);
 });
}
const gift=(()=>{
 const story=window.STORY, boxes=story.boxes, names=['初遇惊喜','一条围巾','雪橇来客','冬至甜汤','拼在一起','平安夜','圣诞快乐','月亮偏心','同看极光'];
 const opened=new Set(read('opened',[]).filter(v=>Number.isInteger(v)&&boxes[v]));
 const photos={...read('photos',{}),...story.photos};
 const image=i=>photos[i]||'assets/card-'+(i+1)+'.webp';
 const prizes=read('prizes',[]);
 let secret=read('libra',false),answered=read('solved',[]);
 const pad=i=>String(i).padStart(2,'0');
 const date=i=>boxes[i].date.slice(5).replace('-','.');
 const time=i=>new Date(boxes[i].date+'T00:00:00').getTime();
 const today=()=>Math.max(0,boxes.findLastIndex((_,i)=>Date.now()>=time(i)));
 const locked=i=>story.calendar&&!opened.has(i)&&time(i)>Date.now();
 let day=today(),scene='home',busy=false,progress=0,modal='',seq=0;
 const dlg=$('dialog'),body=$('content'),card=$('card'),pack=$('pack'),item=$('item'),orb=$('orb');
 const line=(en,title)=>'<div class="kicker">'+esc(en)+'</div><h2 id="caption">'+esc(title)+'</h2>';
 function show(type,content,paper=false){
   window.fair?.leave();
   modal=type;dlg.classList.toggle('paper',paper);dlg.setAttribute('aria-labelledby','caption');
   body.innerHTML=content;
   if(!dlg.open)dlg.showModal();
   dlg.scrollTop=0;dlg.querySelector('.close').focus({preventScroll:true});
 }
 function close(){window.fair?.leave();modal='';dlg.close()}
 dlg.querySelector('.close').onclick=close;
 dlg.addEventListener('cancel',()=>{window.fair?.leave();modal=''});
 dlg.onclick=e=>{if(e.target===dlg&&!(e.clientX>dlg.getBoundingClientRect().left&&e.clientX<dlg.getBoundingClientRect().right&&e.clientY>dlg.getBoundingClientRect().top&&e.clientY<dlg.getBoundingClientRect().bottom))close()};
 const rail=$('timeline');
 function renderRail(){
   rail.innerHTML=boxes.map((b,i)=>'<button class="day '+(i===day?'selected ':'')+(opened.has(i)?'done':'')+(locked(i)?' lock':'')+'" data-day="'+i+'" aria-label="'+date(i)+(opened.has(i)?' 已收藏':locked(i)?' 待解锁':' 未拆')+'" aria-pressed="'+(i===day)+'"><i>'+(locked(i)?icon('lock'):'')+'</i>'+date(i)+'</button>').join('');
   $('count').textContent=opened.size+' / 7';
   $('album').setAttribute('aria-label','闪卡册，已收集 '+opened.size+' 张');
 }
 function trading(i){
   const label=i===8?'A U R O R A':i===7?'S E C R E T':'NO. '+pad(i+1)+' / 07';
   return '<img src="'+esc(image(i))+'" alt="'+names[i]+'"><span class="inscription"><small>✦　'+label+'　✦</small><strong>'+names[i]+'</strong><em>'+(i>=7?'Only for YY':'Moonlit Wishes')+'</em></span><span class="foil"></span>';
 }
 const shapes=['tree','swirl','heart','moon','yy'];
 let immersive=false,homeHint='',pressTimer=0;
 const ring=$('orbit'),stage=$('stage');
 function focus(on){
   immersive=on;
   document.body.classList.toggle('immersive',on);
   $('studio').hidden=!on;
   const button=$('immerse');
   button.setAttribute('aria-pressed',String(on));
   button.setAttribute('aria-label',button.title=on?'退出沉浸模式':'沉浸模式');
   button.innerHTML=icon(on?'shrink':'expand');
   crystal.reset();
 }
 function deck(){
   ring.innerHTML='';
   boxes.slice(0,7).forEach((_,i)=>{
     const a=(i/7-.25)*Math.PI*2,x=Math.cos(a)*35,y=Math.sin(a)*31-1.6;
     const cell=document.createElement('button');
     cell.dataset.night=i;
     cell.style.cssText='left:'+(50+x)+'%;top:'+(50+y)+'%;--delay:'+(i*.06+.27)+'s;--tx:'+(-x/.144)+'%;--ty:'+(-y/.216)+'%';
     cell.classList.toggle('waiting',locked(i));
     cell.setAttribute('aria-label',date(i)+(opened.has(i)?' 查看闪卡':locked(i)?' 等待解锁':' 拆盲盒'));
     const img=new Image();img.alt='';img.draggable=false;
     img.src=opened.has(i)?image(i):'assets/pack.webp';
     const label=document.createElement('span');label.textContent=date(i);
     cell.append(img,label);
     cell.onclick=()=>{
       if(busy||dlg.open)return;
       choose(i);take();
     };
     ring.append(cell);
   });
 }
 function aim(x,y,pick=false){
   if(ring.hidden)return;
   let best=null,distance=Infinity;
   for(const btn of ring.children){
     const box=btn.getBoundingClientRect();
     const d=Math.hypot(box.left+box.width/2-x*innerWidth,box.top+box.height/2-y*innerHeight);
     if(d<distance){best=btn;distance=d}
   }
   for(const btn of ring.children)btn.classList.toggle('targeted',btn===best);
   if(pick&&best)best.click();
 }
 function morph(type,quiet=false){
   if(!shapes.includes(type)||scene!=='home'||dlg.open||busy)return;
   crystal.setMode(type);lights.redraw();
   ring.hidden=type!=='swirl';
   if(!ring.hidden)deck();
   else ring.replaceChildren();
   const hints={
     tree:'轻点变换 · 拖动旋转 · 双指或滚轮缩放',
     swirl:'挑一张卡包，或轻点星海变换造型',
     heart:'你听，星星也有心跳',
     moon:'今晚的月亮，向你偏了一点',
     yy:opened.size===7?boxes.map(b=>b.hidden).join(''):'这一片星光，写的是你的名字'
   };
   $('studioHint').textContent=hints[type];
   $('hint').textContent=type==='swirl'?'点卡包拆盲盒 · 点星海变回圣诞树':homeHint;
   for(const btn of $('patterns').children)btn.setAttribute('aria-pressed',String(btn.dataset.shape===type));
   $('globe').setAttribute('aria-label',immersive?'轻点切换粒子，长按退出沉浸模式':type==='swirl'?'轻点变回圣诞树':'轻点散开圣诞树，长按进入沉浸模式');
   if(!quiet){
     chime([[523,659,784,880,988][shapes.indexOf(type)],1319]);
     lights.shake();
     if(type==='yy')celebrate();
   }
 }
 function studio(){
   if(busy||dlg.open)return;
   if(scene!=='home')render('home');
   focus(!immersive);
   morph(immersive?crystal.mode:'tree');
 }
 $('immerse').onclick=studio;
 for(const btn of $('patterns').children)btn.onclick=()=>morph(btn.dataset.shape);
 function nextPattern(delta){
   return shapes[(shapes.indexOf(crystal.mode)+shapes.length+delta)%shapes.length];
 }
 function tapGlobe(){
   if(scene!=='home')return shake();
   morph(immersive?nextPattern(1):crystal.mode==='tree'?'swirl':'tree');
 }
 $('globe').addEventListener('wheel',e=>{
   if(!immersive||e.ctrlKey||dlg.open)return;
   e.preventDefault();crystal.zoomBy(-Math.sign(e.deltaY)*.035);lights.redraw();
 },{passive:false});
 function status(){
   if(crystal.mode!=='tree'||immersive)return;
   if(!locked(day)||scene!=='home')return;
   const s=Math.ceil((time(day)-Date.now())/1000);
   $('hint').textContent='距离解锁　'+pad(Math.floor(s/3600))+':'+pad(Math.floor(s/60)%60)+':'+pad(s%60);
 }
 let prevDate=new Date().toDateString();
 setInterval(()=>{
   const d=new Date().toDateString();
   if(d!==prevDate){prevDate=d;if(!busy)render()}else status();
 },1000);
 function render(next=scene){
   scene=next;progress=0;
   if(immersive)focus(false);
   crystal.reset();crystal.setMode('tree');
   ring.hidden=true;ring.replaceChildren();
   const paper=next==='card',sealed=next==='pack',tree=next==='tree';
   $('stage').dataset.scene=scene;
   orb.hidden=sealed||paper;item.hidden=!orb.hidden;
   card.hidden=!paper;pack.hidden=!sealed;
   pack.classList.remove('ripping');pack.style.setProperty('--rip',0);
   $('ornaments').hidden=!tree;
   $('tree').classList.toggle('active',tree);
   $('back').hidden=next==='home';
   $('prev').hidden=$('next').hidden=tree;
   $('engraving').textContent=tree?'✧  TO YY  ✧':'✧  NIGHT '+pad(day+1)+'  ✧';
   document.querySelector('.batch').textContent='NIGHT '+pad(day+1)+' · '+date(day);
   if(paper)card.innerHTML=trading(day);
   const old=opened.has(day),can=!locked(day);
   let label=day===today()?'拆开今日盲盒':'拆开这份盲盒',mark='gift',hint='点树选卡 · 拖动旋转 · 长按沉浸';
   if(tree){label='写下心愿';mark='star';hint='从 1 到 7 点亮星星，找一封藏起来的信'}
   else if(sealed){mark='cut';label='撕开卡包';hint='按住卡包向两侧拖动，或直接轻点'}
   else if(paper){mark='mail';label='翻开这封信';hint='轻晃卡片看流光 · 轻点卡面读信'}
   else if(old){mark='cards';label='查看这张闪卡';hint='已收入闪卡册 · 可在信末重新拆包'}
   else if(!can){mark='lock';label=date(day)+' 零点解锁'}
   homeHint=hint;
   $('hint').textContent=hint;
   $('globe').setAttribute('aria-label',tree?'摇动水晶球':'轻点散开圣诞树，长按进入沉浸模式');
   $('action').innerHTML=icon(mark)+label;
   $('action').disabled=busy;
   lights.update(opened.size,day);renderRail();status();
 }
 function choose(i){
   if(busy||dlg.open)return;
   day=(i+7)%7;seq=0;
   render('home');chime([523+day*56]);lights.turn(.24);
   if(!lights.calm)orb.animate([{transform:'translateY(-4px) rotate(-2deg)'},{transform:'none'}],{duration:430});
 }
 function move(step){if(immersive)return morph(nextPattern(step));if(scene!=='tree')choose(day+step)}
 $('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
 rail.onclick=e=>{const cell=e.target.closest('[data-day]');if(cell)choose(Number(cell.dataset.day))};
 rail.onpointermove=e=>{
   if(!e.buttons)return;
   const r=rail.getBoundingClientRect();
   const i=Math.max(0,Math.min(6,Math.floor((e.clientX-r.left)/r.width*7)));
   if(i!==day)choose(i);
 };
 $('back').onclick=()=>{if(!busy)render('home')};
 function take(){
   if(busy||dlg.open)return;
   if(scene==='card')return letter(day);
   if(scene==='pack')return openPack();
   if(scene==='tree')return wish();
   if(locked(day)){shake();toast('这一夜的惊喜还在路上');return}
   chime();lights.burst(innerWidth*.5,innerHeight*.47,42,0);
   render(opened.has(day)?'card':'pack');
   const preload=new Image();preload.src=image(day);
 }
 $('action').onclick=take;
 function tear(p){
   if(scene!=='pack'||busy||dlg.open)return;
   progress=Math.min(1,Math.max(p,0));pack.style.setProperty('--rip',progress);
   $('hint').textContent=progress?'撕开中　'+Math.round(progress*100)+'%':'按住卡包向两侧拖动，或直接轻点';
   if(progress>=.98)openPack();
 }
 function openPack(){
   if(busy||scene!=='pack'||dlg.open)return;
   busy=true;$('action').disabled=true;
   const r=item.getBoundingClientRect();
   pack.classList.add('ripping');lights.burst(innerWidth/2,r.top+r.height*.12,94,0);
   chime([523,659,784,1047]);opened.add(day);write('opened',[...opened]);
   setTimeout(()=>{
     busy=false;render('card');lights.burst(innerWidth/2,innerHeight*.48,92,3);
   if(opened.size===7){celebrate();lights.constellation('moon')}
   },lights.calm?0:620);
 }
 function celebrate(){
   for(let i=0;i<5;i++)setTimeout(()=>lights.burst(innerWidth*(.16+.68*Math.random()),innerHeight*(.12+.43*Math.random()),88),i*340);
 }
 function shake(){
   lights.shake();chime([988,1319]);
   if(!lights.calm)orb.animate([0,-4,3,-2,1,0].map(v=>({transform:'rotate('+v+'deg)',transformOrigin:'50% 90%'})),{duration:635});
 }
 function flip(){
   if(dlg.open){if(modal==='letter')close();return}
   if(scene==='card')letter(day);
 }
 function letter(i){
   const b=boxes[i],guess=story.guess[i],prize=prizes.find(p=>p.day===i);
   const quiz=guess?'<div class="guess">'+esc(guess.hint)+(prize?'<br>已抽中 · '+esc(prize.prize):answered.includes(i)?'<button id="again">去抽奖</button>':guess.answer?'<form id="quiz"><input autocomplete="off" aria-label="猜猜明天的礼物" placeholder="猜猜明天的礼物" maxlength="80"><button>猜一猜</button></form><output id="response"></output>':'')+'</div>':'';
   show('letter',line('NIGHT '+pad(i+1)+'　·　'+date(i),b.title)+'<p class="letter">'+esc(b.body)+'</p>'+(b.code?'<div class="note">'+esc(b.code)+'</div>':'')+quiz+(i===6?'<button id="final" class="gold">还有一封信</button>':'')+'<div class="row"><button class="glass" id="repeat">再拆一次</button><button id="keep" class="glass">保存闪卡</button></div>',true);
   if(!lights.calm)body.animate([{transform:'perspective(1200px) rotateY(-65deg)',opacity:.18},{transform:'none',opacity:1}],{duration:600,easing:'ease-out'});
   if($('quiz'))$('quiz').onsubmit=e=>{
     e.preventDefault();const v=e.target.querySelector('input').value.trim();
     if(!v||!guess.answer.split('|').some(ans=>ans&&v.includes(ans))){$('response').textContent=v?'还差一点，再猜一次吧':'先写下你的猜测吧';return}
     if(!answered.includes(i)){answered.push(i);write('solved',answered)}
     chime();wheel(i);
   };
   if($('again'))$('again').onclick=()=>wheel(i);
   if($('final'))$('final').onclick=()=>lastLetter();
   if(i===4&&window.fair){
     const play=document.createElement('button');
     play.className='glass';play.textContent='拼一张合照';play.onclick=()=>window.fair.play(1);
     $('keep').parentElement.append(play);
   }
   $('repeat').onclick=()=>{close();render('pack')};
   $('keep').onclick=()=>saveCard(i);
 }
 function lastLetter(extra=false){
   const L=story.letter;
   show('final',line(extra?'ONLY FOR YY':L.date,extra?'藏在星光里的信':L.title)+'<p class="letter">'+esc(extra?story.secret:L.body)+'</p><div class="sign">—— '+esc(L.sign)+'</div><div class="reveal">'+(opened.size===7?esc(L.reveal):'集齐七张闪卡，再来读最后一句')+'</div>',true);
   chime([523,659,784,1047]);
 }
 function saveCard(i){
   const img=new Image();
   img.onload=()=>{
     const canvas=document.createElement('canvas');canvas.width=900;canvas.height=1350;
     const c=canvas.getContext('2d'),s=Math.max(900/img.width,1350/img.height);
     c.drawImage(img,(900-img.width*s)/2,(1350-img.height*s)/2,img.width*s,img.height*s);
     const g=c.createLinearGradient(0,0,0,1350);
     for(const [p,col] of [[0,'#101020be'],[.2,'transparent'],[.6,'transparent'],[1,'#08132cf7']])g.addColorStop(p,col);
     c.fillStyle=g;c.fillRect(0,0,900,1350);
     c.strokeStyle=c.fillStyle='#ffe1a1';c.lineWidth=5;c.strokeRect(20,20,860,1310);
     c.lineWidth=2;c.strokeRect(32,32,836,1286);c.textAlign='center';c.font='32px Georgia';c.fillText('✦    TO  YY    ·    '+(i===8?'AURORA':i===7?'SECRET':'2026.'+date(i))+'    ✦',450,115);
     c.font='68px serif';c.fillText(names[i],450,1130);
     c.font='88px Vibes, cursive';c.fillText('Moonlit Wishes',450,1248);
     const a=document.createElement('a');a.download='YY-'+names[i]+'.jpg';a.href=canvas.toDataURL('image/jpeg',.94);a.click();
   };
   img.src=image(i);
 }
 function wheel(i){
   const list=story.wheel.filter(Boolean);
   if(!list.length||prizes.some(p=>p.day===i))return album();
   show('wheel',line('LUCKY NIGHT','猜对啦，转一次吧')+'<div>▼</div><canvas class="wheel" width="700" height="700"></canvas><button class="gold" id="spin">转动幸运转盘</button><p id="result"></p>');
   const cv=body.querySelector('canvas'),c=cv.getContext('2d'),n=list.length,arc=2*Math.PI/n;
   c.translate(350,350);
   for(let k=0;k<n;k++){
     c.beginPath();c.moveTo(0,0);c.arc(0,0,343,-arc/2,arc/2);c.closePath();
     c.fillStyle=k%2?'#294571':'#762e3b';c.fill();c.strokeStyle='#f1c784';c.lineWidth=3;c.stroke();
     c.fillStyle='#ffedbd';c.font=Math.min(32,190/n+9)+'px serif';c.textAlign='right';c.fillText(list[k],312,10,246);
     c.rotate(arc);
   }
   $('spin').onclick=()=>{
     $('spin').disabled=true;
     const bag=list.flatMap((v,i)=>Array(/许愿/.test(v)?1:3).fill(i));
     const w=bag[Math.floor(Math.random()*bag.length)];
     const win=list[w],msg=$('result'),btn=$('spin');
     prizes.push({day:i,prize:win,time:new Date().toLocaleString('zh-CN')});write('prizes',prizes);
     const spin=cv.animate([{transform:'rotate(0deg)'},{transform:'rotate('+(2070-w*360/n)+'deg)'}],{duration:lights.calm?50:3200,fill:'forwards',easing:'cubic-bezier(.15,.7,.2,1)'});
     spin.onfinish=()=>{if(msg.isConnected){msg.textContent='抽到了「'+win+'」';btn.textContent='已收藏';chime([784,988,1319]);}};
   };
 }
 function album(){
   const entries=Array.from({length:8},(_,i)=>{
     const got=i===7?secret:opened.has(i);
     return '<button class="slot '+(got?'found':'')+'" data-slot="'+i+'"><span>'+(got?'<img alt="'+names[i]+'" src="'+esc(image(i))+'">':i===7?'✧':'<img alt="未拆" src="assets/moon.svg">')+'</span>'+(i===7?'SECRET':date(i))+'</button>';
   });
   show('album',line('MOONLIT WISHES','我的闪卡册')+'<p>已收集 '+opened.size+' / 7　·　隐藏款 '+Number(secret)+' / 1</p><div class="grid">'+entries.join('')+'</div><p>'+boxes.map((b,i)=>opened.has(i)?esc(b.hidden):'✧').join('　')+'</p>'+
     (opened.size===7?'<button class="gold" id="readFinal">读圣诞信</button>':'<p class="muted">每拆一包，就多一个字。</p>')+
     (prizes.length?'<div class="note">我的奖品　·　找庄烨兑现<br>'+prizes.map(p=>date(p.day)+'　'+esc(p.prize)).join('<br>')+'</div>':''));
   body.querySelectorAll('.slot').forEach(el=>el.onclick=()=>{
     const i=Number(el.dataset.slot);
     if(i===7){if(secret)hiddenCard();else{close();toast('找找夜空里，哪几颗星悄悄连在一起？');$('stars').animate([{opacity:1},{opacity:.3},{opacity:1}],{duration:1200,iterations:2})}return}
     close();day=i;render(locked(i)?'home':opened.has(i)?'card':'pack');
   });
   if($('readFinal'))$('readFinal').onclick=()=>lastLetter();
   window.fair?.albumEntry(body);
 }
 function hiddenCard(){
   const found=secret;secret=true;write('libra',true);
   $('stars').classList.add('lit');
   show('secret',line('SECRET　·　01 / 01',found?'月亮偏心':'你找到了隐藏款')+'<div id="secretCard" class="trading">'+trading(7)+'</div><p class="muted">星星在两端，月亮却悄悄偏向了你。</p><div class="row"><button class="glass" id="keep">保存闪卡</button>'+(story.secret.trim()?'<button class="glass" id="readMore">拆开隐藏信</button>':'')+'</div>');
   if($('readMore'))$('readMore').onclick=()=>lastLetter(true);
   $('keep').onclick=()=>saveCard(7);
   $('secretCard').onpointermove=e=>foil(e,$('secretCard'));
   chime([587,740,880,1175]);
 }
 $('stars').onclick=()=>{
   if(busy)return;
   if(secret)return hiddenCard();
   busy=true;$('stars').classList.add('lit');chime([523,659,784]);lights.constellation('moon');
   const r=$('stars').getBoundingClientRect();lights.burst(r.left+r.width*.5,r.top+r.height/2,55,0);
   setTimeout(()=>{busy=false;if(!dlg.open)hiddenCard();else $('stars').classList.remove('lit')},lights.calm?0:1150);
 };
 $('stars').classList.toggle('lit',secret);
 $('album').onclick=()=>{if(!busy)album()};
 function tree(){
   if(busy)return;
   if(scene==='tree')return render('home');
   seq=0;
   $('ornaments').innerHTML=[[50,26],[40,39],[60,41],[35,54],[64,55],[31,70],[68,70]].map(([x,y],i)=>'<button style="left:'+x+'%;top:'+y+'%" aria-label="第'+(i+1)+'颗星">'+(i+1)+'</button>').join('');
   render('tree');
   const stars=[...$('ornaments').children];
   stars.forEach((el,i)=>el.onclick=()=>{
     if(i!==seq){seq=0;stars.forEach(b=>b.classList.remove('on'));if(i!==0){toast('从第 1 颗星开始，按顺序点亮');return}}
     el.classList.add('on');chime([[523,587,659,698,784,880,988][i]]);
     if(++seq===7){
       seq=0;stars.forEach(b=>b.classList.remove('on'));celebrate();
       if(story.secret.trim())lastLetter(true);
       else if(opened.size===7||(!story.calendar&&opened.has(6)))lastLetter();
       else{hiddenCard();body.insertAdjacentHTML('beforeend','<p class="muted">集齐七张闪卡，圣诞信就会出现在闪卡册里。</p>')}
     }
   });
   if(!story.secret.trim()&&opened.size!==7)$('hint').textContent='从 1 到 7，依次点亮树上的星星';
 }
 $('tree').onclick=tree;
 function wish(){
   show('wish',line('MAKE A WISH','挂一颗心愿星')+'<textarea rows="3" id="wishText" placeholder="想和这棵树说点什么？" maxlength="150">'+esc(read('private_wish',''))+'</textarea><p class="muted">只留在这台设备上，随时可以回来改。</p><button id="sendWish" class="gold">放飞心愿</button>');
   $('sendWish').onclick=()=>{write('private_wish',$('wishText').value.trim());close();releaseWish()};
 }
 function releaseWish(){write('wish_n',read('wish_n',0)+1);lights.shake();lights.constellation('heart');celebrate();chime([659,784,988,1319]);toast('愿你的心愿，在某个平常的日子里实现')}
 function help(){
   show('help',line('DEC 19 — 25　·　2026','给姚悦的七个夜晚')+'<div class="instructions"><b>拆盲盒</b><span>选一晚，拿出卡包，拖开封口。轻点按钮也能拆。</span><b>看流光</b><span>在闪卡上移动手指，轻点一下，就能读到写给你的信。</span><b>藏星星</b><span>天空有一串连起来的小星星，碰一下试试。许愿树还有七颗星等你点亮。</span><b>小魔法</b><span>点树散开七个卡包，拖动可旋转。点夜空放烟花。</span><b>沉浸模式</b><span>长按水晶球，或点右上角四角图标。试试心跳、月亮和最后一颗星。再长按一次就能回来。</span></div><p class="muted">收藏和心愿只保存在当前浏览器中。</p>');
   if(window.fair){
     const link=document.createElement('button');
     link.className='gold';link.textContent='去游乐园集章';link.onclick=window.fair.hub;body.append(link);
   }
 }
 $('help').onclick=help;
 $('brand').onclick=()=>{if(!busy){render('home');celebrate()}};
 function foil(e,el=item){
   const r=el.getBoundingClientRect();if(!r.width)return;
   const x=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),y=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));
   el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%');
   if(!lights.calm){el.style.setProperty('--rx',(0.5-y)*24+'deg');el.style.setProperty('--ry',(x-.5)*28+'deg')}
 }
 let drag=null,blockTap=false;
 const contacts=new Map();
 let gap=0;
 function distance(){
   const [a,b]=contacts.values();
   return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
 }
 document.addEventListener('pointerdown',e=>{
   if(e.button!==0||busy||dlg.open)return;
   // Hit the full stationary slot even while the foil is rotating edge-on.
   const type=e.target.closest('#globe')?'globe':e.target.closest('#item')?scene:e.target.closest('button,#timeline,#camera')?'ui':'sky';
   if(type==='ui')return;
   if(type==='globe'&&immersive&&e.pointerType==='touch'){
     contacts.set(e.pointerId,e);
     if(contacts.size>1){
       clearTimeout(pressTimer);drag=null;blockTap=true;gap=distance();
       $('globe').setPointerCapture(e.pointerId);return;
     }
   }
   blockTap=false;
   drag={type,x:e.clientX,y:e.clientY,last:e.clientX,id:e.pointerId,dist:0};
   clearTimeout(pressTimer);
   if(type==='globe'&&scene==='home'){
     pressTimer=setTimeout(()=>{
       if(drag?.id===e.pointerId&&drag.dist<10){drag.long=true;studio()}
     },570);
   }
   if(type!=='sky')(type==='globe'?$('globe'):item).setPointerCapture(e.pointerId);
 });
 document.addEventListener('pointermove',e=>{
   if(dlg.open)return;
   if(contacts.has(e.pointerId)){
     contacts.set(e.pointerId,e);
     if(contacts.size>1){
       const amount=distance();crystal.zoomBy((amount-gap)/$('globe').offsetWidth);
       lights.redraw();gap=amount;return;
     }
   }
   lights.move(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5);
   if(!item.hidden)foil(e);
   if(e.target.closest('#globe')){
     const b=$('globe').getBoundingClientRect();crystal.touch((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);
   }
   if(!drag||e.pointerId!==drag.id||busy)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   drag.dist=Math.max(drag.dist,Math.hypot(dx,dy));
   if(drag.type==='pack')tear(Math.max(Math.abs(dx),Math.abs(dy)*.8)/(item.offsetWidth*.53));
   if(drag.type==='globe')lights.turn((e.clientX-drag.last)*.013);
   if(drag.type==='sky'&&drag.dist>20&&Math.abs(e.clientX-drag.last)>9)lights.burst(e.clientX,e.clientY,3,2);
   drag.last=e.clientX;
 });
 document.addEventListener('pointerup',e=>{
   contacts.delete(e.pointerId);
   if(!drag||drag.id!==e.pointerId)return;
   clearTimeout(pressTimer);
   const {x,y,type,dist,long}=drag;drag=null;
   if(type==='globe')blockTap=long||dist>=10;
   if(long)return;
   if(dlg.open||busy)return;
   if(type==='pack'){if(dist<9||progress>.72)openPack();else tear(0)}
   if(type==='card'&&dist<9)flip();
   if(type==='sky'){
     const dx=e.clientX-x;
     if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.clientY-y)*1.3)move(dx<0?1:-1);
     else if(dist<10){lights.burst(x,y);chime([988])}
   }
 });
 document.addEventListener('pointercancel',()=>{contacts.clear();clearTimeout(pressTimer);drag=null;tear(0)});
 // Use tilt only if already available. Never prompt for sensors on page load.
 let initialTilt=null,previousTilt=0,lastMotion=0;
 addEventListener('deviceorientation',e=>{
   if(e.gamma==null||e.beta==null||lights.calm||dlg.open)return;
   if(!initialTilt)initialTilt=[e.gamma,e.beta];
   const x=(e.gamma-initialTilt[0])/38,y=(e.beta-initialTilt[1])/38;
   const now=performance.now();
   if(Math.abs(previousTilt-x)>.44&&now-lastMotion>1600&&scene==='home'){lastMotion=now;shake()}
   previousTilt=x;
   lights.move(Math.max(-1,Math.min(1,x)),Math.max(-1,Math.min(1,y)));
   if(!item.hidden&&!drag){
     const b=item.getBoundingClientRect();
     foil({clientX:b.left+b.width*(.5+x),clientY:b.top+b.height*(.5+y)});
   }
 });
 // Wait for the native click before adding cards under a touch contact.
 $('globe').onclick=e=>{if(!busy&&!dlg.open&&(!e.detail||!blockTap))tapGlobe()};
 [card,pack].forEach(el=>el.onclick=e=>{if(!e.detail&&!busy)take()});
 document.addEventListener('keydown',e=>{
   if(dlg.open||busy||e.repeat)return;
   if(e.key==='ArrowRight')move(1);
   if(e.key==='ArrowLeft')move(-1);
   if(e.key==='Escape')render('home');
   if(e.target===document.body&&['Enter',' '].includes(e.key)){e.preventDefault();take()}
 });
 render();
 return {show,close,move,flip,morph,aim,studio,get immersive(){return immersive},take,tear,shake,releaseWish,foil,trading,saveCard,
   get busy(){return busy},
   get scene(){return scene},get progress(){return progress},
   get paused(){return busy||(dlg.open&&modal!=='letter')},get dialog(){return dlg.open}};
})();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});

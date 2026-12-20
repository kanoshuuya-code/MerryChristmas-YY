'use strict';
// Mirror MediaPipe landmarks once, then compare distances in normalized camera space.
function handControls(){
 let pinched=false,hold='',since=0,latched=false,grip=null,history=[],lastSwipe=-Infinity,lastSpark=0,lastCatch=0,wish=false;
 const one=$('pointer'),two=$('second');
 function paint(el,x,y){
   el.hidden=x==null;
   if(!el.hidden){el.style.left=x*100+'%';el.style.top=y*100+'%'}
 }
 function pinch(h){
   const dist=(a,b)=>Math.hypot(h[a].x-h[b].x,h[a].y-h[b].y);
   return dist(4,8)/Math.max(.02,dist(0,9));
 }
 function reset(){
   pinched=false;paint(one);paint(two);$('item').style.translate='';grip=null;history=[];hold='';wish=false;latched=false;
 }
 function update(res,t){
   const hands=res.landmarks,types=res.gestures.map(list=>list[0]?.categoryName);
   const status=s=>$('status').textContent=s;
   if(window.fair?.catchPalm){
     reset();
     window.fair.catchPalm(hands.length?1-hands[0][9].x:null);
     status('左右移动手掌接星星');return;
   }
   if(gift.paused){reset();return}
   if(!hands.length){
     if(wish)gift.releaseWish();
     reset();status('请把手放进画面');return;
   }
   const primary=Math.max(0,types.indexOf('Open_Palm')),h=hands[primary],other=hands[1-primary];
   const x=1-h[9].x,y=h[9].y,name=types[primary];
   paint(one,x,y);paint(two,other?1-other[9].x:null,other?.[9].y);
   if(!gift.dialog){
     lights.move(x-.5,y-.5);
     const tracking=name==='Open_Palm'&&!lights.calm;
     $('item').style.translate=tracking?((x-.5)*26)+'% '+((y-.5)*17)+'%':'';
     gift.foil({clientX:x*innerWidth,clientY:y*innerHeight});
   }
   const spread=other&&name==='Open_Palm'&&types[1-primary]==='Open_Palm';
   const pose=spread?'two':name;
   if(pose!==hold){
     if(wish){gift.releaseWish();wish=false}
     hold=pose;since=t;latched=false;
   }
   const timed=ms=>t-since>ms&&!latched;
   const victory=name==='Victory'||(name==='Open_Palm'&&types[1-primary]==='Open_Palm');
   if(gift.dialog||gift.scene==='card'){
     if(victory&&timed(300)){gift.flip();latched=true}
     if(gift.dialog){status('比耶合上信');return}
   }
   if(gift.scene==='home'&&!gift.dialog){
     if(name==='Closed_Fist'&&timed(200)){
       if(crystal.mode==='tree')gift.shake();
       else gift.morph('tree');
       latched=true;history=[];pinched=true;
       status('双掌展开星海');return;
     }
     if(spread||(gift.immersive&&name==='Open_Palm'&&crystal.mode!=='swirl')){
       if(timed(330)&&crystal.mode!=='swirl'){gift.morph('swirl');latched=true}
       history=[];pinched=false;status('张掌展开星海');return;
     }
     if(name==='Victory'&&timed(360)){
       if(!gift.immersive)gift.studio();
       gift.morph(crystal.mode==='heart'?'moon':'heart');latched=true;return;
     }
     if(crystal.mode==='swirl'){
       const px=1-h[8].x,py=h[8].y;
       paint(one,px,py);
       const distance=pinch(h);
       if(distance>.52)pinched=false;
       const pick=!pinched&&distance<.34&&!['Closed_Fist','Open_Palm','Victory'].includes(name);
       if(pick)pinched=true;
       gift.aim(px,py,pick);history=[];
       status('指尖选卡，捏合拿取');return;
     }
   }
   if(other&&gift.scene==='pack'){
     history=[];
     const pr=pinch(other),gap=Math.abs(x-(1-other[9].x));
     if(pr<.42&&!grip)grip={gap,p:gift.progress};
     if(pr>.6)grip=null;
     if(grip)gift.tear(grip.p+Math.max(0,gap-grip.gap)/.22);
     status(grip?'向外拉 '+Math.round(gift.progress*100)+'%':'一手张掌，另一手捏住');
     return;
   }
   grip=null;
   if(name==='Open_Palm'&&!other){
     history.push([t,x]);history=history.filter(([time])=>t-time<360);
     const dx=x-history[0][1];
     if(history.length>=3&&Math.abs(dx)>.23&&t-lastSwipe>1000){
       gift.move(dx>0?-1:1);lastSwipe=t;history=[];latched=true;
     }else if(timed(950)&&t-lastSwipe>1600&&gift.scene==='home'){
       latched=true;gift.take();
     }
   }else history=[];
   if(gift.scene!=='home'&&name==='Closed_Fist'&&timed(230)){gift.shake();latched=true}
   if(name==='Pointing_Up'&&gift.scene==='home'){
     const r=$('globe').getBoundingClientRect();
     crystal.touch(((1-h[8].x)*innerWidth-r.left)/r.width,(h[8].y*innerHeight-r.top)/r.height);
   }
   if(name==='Pointing_Up'&&t-lastSpark>550){
     lights.burst((1-h[8].x)*innerWidth,h[8].y*innerHeight,66);lastSpark=t;
   }
   if(name==='Thumb_Up'&&timed(700)){latched=true;wish=true;chime([659,988])}
   if(pinch(h)<.36&&t-lastCatch>280){
     if(lights.catchAt((1-h[8].x)*innerWidth,h[8].y*innerHeight))lastCatch=t;
   }
   status(wish?'松开，放飞心愿':gift.scene==='home'?'单掌取包 · 双掌星海':gift.scene==='card'?'比耶翻信':gift.scene==='pack'?'双手捏拉撕开':'握拳摇雪');
 }
 return {update,reset};
}
(()=>{
 const camera=$('camera'),video=$('preview'),btn=$('cam'),ctrl=handControls();
 let token=0,tick=0,stream,model,promise,lastFrame=0,lastTime=-1;
 function stop(){
   token++;cancelAnimationFrame(tick);
   stream?.getTracks().forEach(track=>track.stop());stream=null;
   video.srcObject=null;camera.hidden=true;ctrl.reset();lastTime=-1;
   btn.setAttribute('aria-pressed','false');
 }
 async function init(){
   const {FilesetResolver,GestureRecognizer}=await import('./tasks-vision.js');
   const files=await FilesetResolver.forVisionTasks('./wasm');
   return GestureRecognizer.createFromOptions(files,{baseOptions:{modelAssetPath:'./gesture_recognizer.task',delegate:'CPU'},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.52,minTrackingConfidence:.5});
 }
 function fail(e){
   stop();
   const msg=e.name==='NotAllowedError'?'没有开启摄像头权限。':e.name==='NotFoundError'?'这台设备没有可用的摄像头。':'手势暂时无法启动。';
   toast(msg+' 轻点或拖动也可以拆包。');
 }
 function frame(t){
   if(!stream)return;
   if(t-lastFrame>76&&video.readyState>=2&&video.currentTime!==lastTime){
     lastFrame=t;lastTime=video.currentTime;
     try{ctrl.update(model.recognizeForVideo(video,t),t)}catch(e){fail(e);return}
   }
   tick=requestAnimationFrame(frame);
 }
 async function start(inGame=false){
   if(inGame!==true)gift.close();
   const active=++token;
   btn.setAttribute('aria-pressed','true');camera.hidden=false;$('status').textContent='等待相机权限';
   try{
     const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
     if(active!==token){media.getTracks().forEach(t=>t.stop());return}
     stream=media;video.srcObject=media;
     media.getVideoTracks()[0].onended=()=>{if(active===token)stop()};
     await video.play();if(active!==token)return;
     $('status').textContent='正在加载手势模型…';
     if(!promise)promise=init().catch(error=>{promise=null;throw error});
     model=await promise;
     if(active===token){tick=requestAnimationFrame(frame);return true}
   }catch(e){if(active===token)fail(e)}
 }
 btn.onclick=()=>{
   if(!camera.hidden)return stop();
   const supported=window.isSecureContext&&navigator.mediaDevices?.getUserMedia&&location.protocol!=='file:';
   gift.show('camera','<div class="kicker">STARLIGHT</div><h2 id="caption">用手接住星光</h2><div class="instructions"><b>张开手掌</b><span>单手停一秒拿卡包，左右挥手换夜。双掌张开，树会散成星海。</span><b>星海选卡</b><span>用一根食指指向卡包，和拇指捏合拿取。握拳让树回来。</span><b>捏住拉开</b><span>一只手张开，另一只手用拇指和食指捏住，向外拉开卡包。</span><b>比个耶</b><span>在树前比耶看心跳和弯月。在卡片前比耶打开或合上信。</span><b>伸出食指</b><span>指尖放烟花，捏合接雪。竖拇指一秒再松开，放飞心愿。</span></div><p class="muted">相机画面只在本机识别，不录制、不上传。切到后台会关闭。</p>'+(supported?'<button id="enable" class="gold">开启摄像头</button>':'<p>请用 HTTPS 或本地预览打开。也可以直接用手指拆包。</p>'));
   if(supported)$('enable').onclick=start;
 };
 $('stopCam').onclick=stop;
 window.starCamera={start:()=>start(true),stop,get active(){return !camera.hidden}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 addEventListener('pagehide',stop);
})();

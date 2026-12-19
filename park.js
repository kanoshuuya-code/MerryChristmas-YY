'use strict';
// Three keepsakes share the same dialog, but each activity owns its listeners and timers.
window.fair=(()=>{
  const dlg=$('dialog'),panel=$('content');
  const state={marks:[],best:{},revealed:false,sky:false,...read('fair_v1',{})};
  const entries=[
    ['雪橇接星星','帮小狗和小鼠收集星光','star'],
    ['月夜拼图','把雪地里的合照拼回来','puzzle'],
    ['圣诞八音盒','敲响一串圣诞铃声','bell']
  ];
  const drawings={
    puzzle:'M3 4h6a3 3 0 1 1 6 0h6v6a3 3 0 1 0 0 5v6h-6a3 3 0 1 0-6 0H3v-6a3 3 0 1 0 0-5Z',
    bell:'M5 11a7 7 0 1 1 14 0q0 4 3 7H2q3-3 3-7ZM10 21q2 2 4 0M12 1v3M3 3 1 6m20-3 2 3'
  };
  const badge=name=>name==='star'?icon(name):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+drawings[name]+'"/></svg>';
  let session=null;
  function leave(){
    if(!session)return;
    session.abort();session=null;dlg.classList.remove('playground');
  }
  function screen(title,tag,html,back=true){
    gift.show('fair',(back?'<button id="parkBack" aria-label="返回游乐园">'+icon('left')+'</button>':'')+
      '<div class="kicker">'+tag+'</div><h2 id="caption">'+title+'</h2>'+html);
    dlg.classList.add('playground');
    session=new AbortController();
    if(back)$('parkBack').onclick=hub;
    return session.signal;
  }
  function save(){
    write('fair_v1',state);indicator();
  }
  function indicator(){
    $('seals').innerHTML=entries.map((_,i)=>'<b class="'+(state.marks.includes(i)?'earned':'')+'">✦</b>').join('');
    $('park').setAttribute('aria-label','星光游乐园，已集 '+state.marks.length+' 枚印章');
  }
  function hub(){
    if(gift.busy)return;
    const tickets=entries.map(([title,tip,key],i)=>{
      const got=state.marks.includes(i);
      const best=state.best[i];
      return '<button class="ticket ticket-'+i+'" data-game="'+i+'"><i>'+badge(key)+'</i><span>'+title+'<small>'+
        (best?'最佳纪录 · '+best+(i===0?' 秒':' 步'):got?'已盖章 · 再弹一首':tip)+'</small></span><b class="'+(got?'stamped':'')+'">'+(got?'★':'0'+(i+1))+'</b></button>';
    });
    const done=state.marks.length===3;
    screen('星光游乐园','WINTER FAIR　·　YY',
      '<div class="postcard"><div>Snowy Nights</div><span>已集 '+state.marks.length+' / 3 枚印章</span></div>'+
      '<div class="tickets">'+tickets.join('')+'</div>'+
      (done?'<button class="gold" id="reward">'+(state.revealed?'查看极光限定卡':'擦开神秘闪卡')+'</button>':
       '<p class="fair-tip">集齐三枚印章，擦开一张限定闪卡。</p>')+
      (state.revealed?'<button class="link" id="skyToggle">'+(state.sky?'关闭':'打开')+'首页极光</button>':''),false);
    for(const ticket of panel.querySelectorAll('[data-game]'))ticket.onclick=()=>play(+ticket.dataset.game);
    if(done)$('reward').onclick=reward;
    if($('skyToggle'))$('skyToggle').onclick=()=>{state.sky=!state.sky;save();aurora();gift.close();toast(state.sky?'夜空里多了一道极光':'已切回原来的星空')};
  }
  function play(i){[catchStars,puzzle,musicBox][i]()}
  function win(i,record){
    if(!state.marks.includes(i))state.marks.push(i);
    if(record&&(!state.best[i]||record<state.best[i]))state.best[i]=record;
    save();
    const next=entries.findIndex((_,j)=>!state.marks.includes(j));
    $('finish').innerHTML='<div class="prize" role="status"><b>✦</b>已盖章 · '+state.marks.length+' / 3</div>'+
      '<div class="fair-row"><button class="glass" id="replay">再玩一次</button><button class="glass nextFair" id="continueFair">'+
      (next!==-1?'去玩'+entries[next][0]:state.revealed?'查看极光卡':'擦开限定卡')+'</button></div>';
    $('replay').onclick=()=>play(i);
    $('continueFair').onclick=()=>next!==-1?play(next):reward();
    $('finish').scrollIntoView({block:'nearest',behavior:lights.calm?'instant':'smooth'});
    chime([659,784,988,1319]);
    if(!lights.calm){
      for(let k=0;k<25;k++){
        const a=k/25*2*Math.PI,r=60+Math.random()*138;
        const dot=document.createElement('i');dot.className='sparkle';dot.textContent='✦';panel.append(dot);
        dot.animate([{transform:'scale(.3)'},{opacity:1,offset:.2},{transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) scale(1.3)',opacity:0}],{duration:650+Math.random()*660,easing:'ease-out'}).onfinish=()=>dot.remove();
      }
    }
  }
  function albumEntry(el){
    const btn=document.createElement('button');btn.className='bonusEntry';
    btn.innerHTML=(state.revealed?'<img src="assets/card-9.webp" alt="">':icon('gift'))+'<span>游乐园限定款<small>'+
      (state.revealed?'同看极光 · 已收藏':'已集 '+state.marks.length+' / 3 枚印章')+'</small></span>'+icon('right');
    btn.onclick=state.marks.length===3?reward:hub;
    el.append(btn);
  }
  function puzzle(){
    const sig=screen('月夜拼图','02　·　MOONLIGHT',
     '<p class="fair-tip" id="puzzleHint">拖动交换，或依次轻点两块。金色角标表示归位。</p>'+
     '<div id="tiles" aria-label="九宫格拼图"></div><div class="fair-stats"><span id="moves"></span><span id="correct"></span></div>'+
     '<div id="finish"><div class="fair-row"><button class="glass" id="peek">看看原图</button><button class="glass" id="guide">帮我拼一块</button></div></div>');
    const board=$('tiles');
    const order=Array.from({length:9},(_,i)=>i);
    for(let i=8;i>0;i--){const j=Math.floor(Math.random()*i);[order[i],order[j]]=[order[j],order[i]]}
    let selected=-1,moves=0,start=null,done=false,peeking=false,peekTimer;
    const tiles=order.map((_,i)=>{
      const tile=document.createElement('button');tile.className='tile';tile.dataset.cell=i;
      tile.onclick=e=>{if(!e.detail)pick(i)};board.append(tile);return tile;
    });
    function render(){
      const count=order.filter((n,i)=>n===i).length;
      tiles.forEach((tile,i)=>{
        const n=peeking?i:order[i];
        tile.dataset.piece=n;
        tile.classList.toggle('chosen',i===selected&&!peeking);
        tile.classList.toggle('placed',order[i]===i&&!peeking);
        tile.style.backgroundPosition=(n%3*50)+'% '+Math.floor(n/3)*50+'%';
        tile.setAttribute('aria-label','第 '+(i+1)+' 格'+(order[i]===i?'，已归位':''));
        tile.setAttribute('aria-pressed',i===selected);
      });
      $('moves').textContent=moves+' 步';$('correct').textContent='归位 '+count+' / 9';
      if(count===9&&!done){
        done=true;board.classList.add('solved');
        $('puzzleHint').textContent='拼好啦！这次小狗和小鼠都坐上了雪橇。';
        win(1,moves);
      }
    }
    function swap(a,b){
      if(a===b||done||peeking)return;
      [order[a],order[b]]=[order[b],order[a]];moves++;selected=-1;
      if(!lights.calm)for(const k of [a,b])tiles[k].animate([{transform:'scale(.88)'},{transform:'none'}],{duration:220});
      chime(order[a]===a||order[b]===b?[784,1047]:[494]);render();
    }
    function pick(i){
      if(peeking||done)return;
      if(selected===-1||selected===i){selected=selected===i?-1:i;render()}
      else swap(selected,i);
    }
    function release(){
      if(!start)return;
      const tile=tiles[start.i];tile.style.translate='';tile.classList.remove('dragging');
      start=null;
    }
    board.onpointerdown=e=>{
      if(start||done||peeking||!e.target.matches('.tile'))return;
      start={id:e.pointerId,i:+e.target.dataset.cell,x:e.clientX,y:e.clientY};
      board.setPointerCapture(e.pointerId);
    };
    board.onpointermove=e=>{
      if(!start||start.id!==e.pointerId)return;
      const tile=tiles[start.i];tile.style.translate=(e.clientX-start.x)+'px '+(e.clientY-start.y)+'px';tile.classList.add('dragging');
    };
    board.onpointerup=e=>{
      if(!start||start.id!==e.pointerId)return;
      const from=start.i;
      release();
      const target=document.elementFromPoint(e.clientX,e.clientY);
      if(!target?.matches('.tile'))return;
      const to=+target.dataset.cell;if(from===to)pick(from);else swap(from,to);
    };
    board.onpointercancel=release;
    function peek(flag){
      clearTimeout(peekTimer);peeking=flag;
      board.classList.toggle('solved',flag);$('peek').textContent=flag?'继续拼图':'看看原图';render();
      if(flag)peekTimer=setTimeout(()=>peek(false),3000);
    }
    sig.onabort=()=>clearTimeout(peekTimer);
    $('peek').onclick=()=>peek(!peeking);
    $('guide').onclick=()=>{
      if(peeking)peek(false);
      const i=order.findIndex((n,k)=>k!==n);
      swap(i,order.indexOf(i));
    };
    render();
  }
  // Only bell number and timing go in the fragment. Opening a tune leaves
  // the listener's own saved melody intact.
  function tuneUrl(record){
    const url=new URL('https://kanoshuuya-code.github.io/MerryChristmas-YY/');
    url.hash='tune='+record.map(([n,ms],i)=>n+(i?Math.round(ms/10):0).toString(36).padStart(2,'0')).join('');
    return url.href;
  }
  function readTune(){
    const match=/^#tune=((?:[1-7][0-9a-z]{2}){1,32})$/.exec(location.hash);
    if(!match)return;
    const notes=match[1].match(/.../g).map(s=>[Number(s[0]),parseInt(s.slice(1),36)*10]);
    if(notes[0][1]!==0||notes.slice(1).some(([,ms])=>ms<110||ms>1400))return;
    return notes;
  }
  function musicBox(received=null){
    const melody=[3,3,3,3,3,3,3,5,1,2,3];
    const beats=[1,1,2,1,1,2,1,1,1.5,.5,3];
    const pitches=[523.25,587.33,659.25,698.46,783.99,880,987.77];
    const sig=screen(received?'有人为你弹了一首歌':'圣诞八音盒',received?'JUST FOR YOU':'03　·　JINGLE BELLS',
      '<p class="fair-tip" id="tuneTip" aria-live="polite"></p><div id="notes"></div>'+
      '<div id="bells">'+pitches.map((_,i)=>'<button class="chime" aria-label="铃铛 '+(i+1)+'" data-key="'+(i+1)+'" style="--length:'+(14+Math.sin(i*Math.PI/6)*28)+'%;--hue:'+[-23,0,12,91,119,173,236][i]+'deg">'+
        '<svg viewBox="0 0 50 60" aria-hidden="true"><defs><linearGradient id="enamel'+i+'"><stop stop-color="#894318"/><stop offset=".33" stop-color="#ffe4a0"/><stop offset=".6" stop-color="#ed9c3b"/><stop offset=".83" stop-color="#964b23"/><stop offset="1" stop-color="#ffd37a"/></linearGradient></defs>'+
        '<g fill="url(#enamel'+i+')" stroke="#ffde99" stroke-width=".85"><circle cx="25" cy="50" r="6"/><path d="M4 44Q10 40 10 25 a15 15 0 1 1 30 0Q40 40 46 44Z"/><rect x="3" y="42" width="44" height="6" rx="3"/><circle cx="25" cy="7" r="4"/></g>'+
        '<path fill="#fff5c9" d="M25 18 27 26 34 28 27 30 25 38 23 30 16 28 23 26Z"/></svg><b>'+(i+1)+'</b></button>').join('')+'</div>'+
      '<div class="fair-row"><button id="listen" class="glass">听示范</button><button id="improv" class="glass">自由弹奏</button><button id="audible" class="glass" aria-label="八音盒声音"></button></div>'+
      '<div id="sendTune" hidden><button class="link" id="newTune">重新弹一段</button><button class="link" id="copyTune">复制旋律链接</button></div>'+
      '<input id="tuneAddress" aria-label="旋律链接" readonly hidden><div id="finish"></div>');
    const bells=[...panel.querySelectorAll('.chime')],tips=$('tuneTip'),notes=$('notes');
    const initialVolume=music.volume;
    music.volume=.055;
    let free=!!received,step=0,playing=false,completed=false,sound=!muted,record=received||read('bells',[]),last=0;
    const timers=[];
    function stop(){
      playing=false;
      while(timers.length)clearTimeout(timers.pop());
      bells.forEach(b=>b.classList.remove('ring'));
    }
    sig.onabort=()=>{stop();music.volume=initialVolume};
    function ring(n){
      const bell=bells[n-1];
      bell.classList.add('ring');
      timers.push(setTimeout(()=>bell.classList.remove('ring'),190));
      if(!sound||!ctx)return;
      [[1,.115,1.4],[2.01,.026,.62],[3.92,.009,.27]].forEach(([ratio,vol,dur])=>{
        const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
        o.frequency.value=pitches[n-1]*ratio;
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.009);
        g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dur);
      });
    }
    function draw(message){
      const visible=free?record.slice(-15).map(pair=>pair[0]):melody;
      notes.innerHTML=visible.map((n,i)=>'<b class="'+(free?'':i<step?'played':i===step?'current':'')+'">'+n+'</b>').join('');
      if(free&&!visible.length)notes.textContent='♪　♫　♪';
      tips.textContent=message||(received?'点播放，听听这段专门为你敲的铃声。':free?'随心敲一段，自动保存最近 32 个音。':completed?'小狗和小鼠听见了你的《铃儿响叮当》。':'跟着发光的铃铛弹《铃儿响叮当》。');
      bells.forEach((b,i)=>b.classList.toggle('cue',!free&&!playing&&melody[step]===i+1));
      $('improv').textContent=received?'我也弹一段':free?'回到曲谱':'自由弹奏';
      $('listen').textContent=playing?'停止':received?'播放旋律':free?'回放小曲':'听示范';
      $('sendTune').hidden=!free||!!received;
      $('copyTune').disabled=!record.length;
      $('tuneAddress').hidden=true;
      $('listen').disabled=free&&!record.length;
      $('audible').innerHTML=sound?icon('playing'):'静音';
      $('audible').setAttribute('aria-pressed',sound);
    }
    function strike(n){
      if(playing)stop();ring(n);
      if(received)return draw();
      if(free){
        const now=performance.now();
        record.push([n,last?Math.max(110,Math.min(1400,Math.round(now-last))):0]);last=now;
        if(record.length>32)record.shift();write('bells',record);draw();return;
      }
      if(completed)return draw();
      if(n!==melody[step])return draw('下一颗是 '+melody[step]+' 号铃铛，接着弹就好。');
      step++;
      if(step===melody.length){completed=true;win(2)}
      draw();
    }
    bells.forEach((b,i)=>b.onclick=()=>strike(i+1));
    document.addEventListener('keydown',e=>{if(!e.repeat&&/^[1-7]$/.test(e.key))strike(Number(e.key))},{signal:sig});
    $('audible').onclick=()=>{sound=!sound;draw()};
    function fresh(){
      stop();record=[];last=0;draw('从这里开始，敲一段想送给对方的旋律。');
    }
    $('newTune').onclick=fresh;
    $('copyTune').onclick=async()=>{
      if(!record.length)return;
      const url=tuneUrl(record);
      try{
        await navigator.clipboard.writeText(url);
        if(!sig.aborted)tips.textContent='旋律链接已复制，发给想听的人吧。';
      }catch{
        if(sig.aborted)return;
        const input=$('tuneAddress');input.hidden=false;input.value=url;input.focus();input.select();
        tips.textContent='复制下方链接，就能分享这段旋律。';
      }
    };
    $('improv').onclick=()=>{
      if(received){received=null;$('caption').textContent='圣诞八音盒';fresh();return}
      stop();free=!free;last=0;draw();
    };
    $('listen').onclick=()=>{
      if(playing){stop();draw();return}
      let delay=0;playing=true;draw(free?'正在播放这段小曲。':'听一遍，再跟着亮光弹。');
      const sequence=free?record:melody.map((n,i)=>[n,beats[i-1]*290]);
      sequence.forEach(([n,ms],i)=>{
        if(i)delay+=ms;
        timers.push(setTimeout(()=>ring(n),delay));
      });
      timers.push(setTimeout(()=>{stop();draw()},delay+850));
    };
    draw();
  }
  function catchStars(){
    const sig=screen('雪橇接星星','01　·　STAR RIDE',
      '<p class="fair-tip" id="sledHint">左右滑动雪橇，接满 12 颗星。红星算 3 颗。</p>'+
      '<div class="fair-stats"><span id="score">★　0 / 12</span><span id="elapsed">0.0 秒</span></div>'+
      '<div id="ride"><canvas id="slope" width="720" height="640" aria-label="接星星，可用左右方向键移动"></canvas>'+
      '<button class="gold" id="startRide">出发</button></div><div id="finish">'+
      '<div class="fair-row"><button class="glass" id="palmPlay"></button><button class="glass" id="pauseRide" disabled>暂停</button></div>'+
      '<small id="camInfo">手势可选 · 相机只在本机识别</small></div>');
    const cv=$('slope'),c=cv.getContext('2d'),start=$('startRide'),palm=$('palmPlay'),pause=$('pauseRide');
    const stars=[],tails=[],snow=Array.from({length:65},()=>[Math.random()*360,Math.random()*320,Math.random()*1.45+.5]);
    c.scale(2,2);
    const keys=new Set();
    let elapsed=0,score=0,spawn=0,raf=0,previous=0,x=180,target=180,running=false,ended=false,serial=0,lastTouch=-Infinity;
    const cam=window.starCamera;
    const initiallyOn=cam.active;
    const clamp=x=>Math.max(41,Math.min(319,x));
    function mode(){
      palm.textContent=cam.active?'关闭手势':'开启手势';
      $('camInfo').textContent=cam.active?'左右移动手掌就能驾驶。':'手势可选 · 相机只在本机识别';
    }
    mode();
    window.fair.catchPalm=value=>{
      if(ended)return;
      if(value!==null&&performance.now()-lastTouch>900)target=clamp(180+(value-.5)*485);
      $('camInfo').textContent=value===null?'请把手掌放进画面。':'手势已连接 · 左右移动手掌';
    };
    function stopCamera(){
      window.fair.catchPalm=null;
      if(!initiallyOn&&cam.active)cam.stop();
    }
    sig.onabort=()=>{cancelAnimationFrame(raf);stopCamera()};
    palm.onclick=async()=>{
      if(cam.active){cam.stop();mode();return}
      if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||location.protocol==='file:'){
        $('camInfo').textContent='请用 HTTPS 或本地预览打开手势。';return;
      }
      palm.textContent='取消开启';$('camInfo').textContent='等待授权和模型加载，仍可用手指玩。';
      const ok=await cam.start();
      if(!sig.aborted&&!ended){mode();if(!ok&&!cam.active)$('camInfo').textContent='相机未开启，滑动也能玩。'}
    };
    function control(e){
      const r=cv.getBoundingClientRect();lastTouch=performance.now();
      target=clamp((e.clientX-r.left)*360/r.width);
      if(!running)paint();
    }
    cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);control(e)};
    cv.onpointermove=e=>{if(e.buttons||e.pointerType==='mouse')control(e)};
    document.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();keys.add(e.key)}},{signal:sig});
    document.addEventListener('keyup',e=>keys.delete(e.key),{signal:sig});
    function halt(){
      if(!running)return;
      running=false;cancelAnimationFrame(raf);keys.clear();
      pause.disabled=true;start.hidden=false;start.textContent='继续出发';
    }
    document.addEventListener('visibilitychange',()=>{if(document.hidden){halt();if(!ended)mode()}},{signal:sig});
    pause.onclick=halt;
    start.onclick=()=>{if(running)return;running=true;previous=performance.now();start.hidden=true;pause.disabled=false;raf=requestAnimationFrame(frame)};
    function drawStar(px,py,r,red=false){
      c.save();c.translate(px,py);c.rotate(Math.sin(elapsed*3+px)*.23);
      c.shadowBlur=19;c.shadowColor=red?'#ff6962':'#ffca58';c.fillStyle=red?'#ff786e':'#ffdc75';
      c.strokeStyle='#fff3c4';c.lineWidth=1.35;c.beginPath();
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5,l=j%2?r*.52:r;
        c.lineTo(Math.sin(a)*l,-Math.cos(a)*l);
      }
      c.closePath();c.fill();c.stroke();c.restore();
    }
    function paint(){
      c.clearRect(0,0,360,320);
      for(const [sx,sy,s] of snow){
        c.fillStyle='#e5f6ffac';c.beginPath();c.arc(sx,(sy+elapsed*s*12)%320,s,0,Math.PI*2);c.fill();
      }
      if(!serial&&!running){drawStar(62,96,14);drawStar(270,41,13,true);drawStar(198,62,9)}
      stars.forEach(o=>drawStar(o.x,o.y,o.red?15:12,o.red));
      for(const p of tails){
        c.globalAlpha=Math.min(1,p.life*2.5);c.fillStyle='#fff1a8';c.beginPath();c.arc(p.x,p.y,2,0,Math.PI*2);c.fill();
      }
      c.globalAlpha=1;
      c.save();c.translate(x,276);c.rotate((target-x)*.00065);
      function circle(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
      function path(d,fill,stroke,width=2){
        const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
      }
      path('M-34 18H26Q42 19 41 7Q40 1 35 6M-20 9v9M17 9v9',null,'#ffdc87',3);
      circle(-25,-10,8,'#c79b65');circle(0,-10,8,'#c79b65');circle(-13,-14,13,'#fff0d6');
      circle(-17,-16,1.7,'#342019');circle(-8,-16,1.7,'#342019');circle(-12,-11,2,'#583924');
      circle(10,-13,6,'#cdacaa');circle(26,-13,6,'#cdacaa');circle(18,-8,9,'#cabcb8');
      circle(15,-10,1.5,'#302626');circle(22,-10,1.5,'#302626');circle(18,-6,1.6,'#754848');
      path('M-37 -6 Q-2 6 35 -6 L30 5 Q26 12 17 12 H-22 Q-31 12 -37 -6Z','#ae3040','#ffdf85');drawStar(0,5,4);c.restore();
    }
    function frame(now){
      if(!running)return;
      const dt=Math.min((now-previous)/1000,.055);previous=now;elapsed+=dt;spawn-=dt;
      if(keys.size)target=clamp(target+dt*340*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))));
      x+=(target-x)*(1-Math.exp(-dt*19));
      if(spawn<=0){
        const red=++serial%5===0;
        stars.push({x:serial===1?180:34+Math.random()*292,y:-11,red,speed:92+Math.random()*26+Math.min(30,elapsed)});
        spawn=.75;
      }
      for(let j=stars.length-1;j>=0;j--){
        const o=stars[j];o.y+=dt*o.speed;
        if(o.y>249&&o.y<282&&Math.abs(o.x-x)<45){
          score=Math.min(12,score+(o.red?3:1));stars.splice(j,1);
          for(let k=0;k<14;k++)tails.push({x:o.x,y:o.y,vx:Math.random()*138-69,vy:-50-Math.random()*106,life:.55});
          chime(o.red?[784,988,1319]:[587+score*36]);
        }else if(o.y>337)stars.splice(j,1);
      }
      for(let j=tails.length-1;j>=0;j--){
        const o=tails[j];o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=dt*207;o.life-=dt;if(o.life<=0)tails.splice(j,1);
      }
      $('score').textContent='★　'+score+' / 12';$('elapsed').textContent=elapsed.toFixed(1)+' 秒';
      paint();
      if(score===12){
        ended=true;running=false;stopCamera();
        $('sledHint').textContent='十二颗星星都在雪橇上了。回家过圣诞！';win(0,+elapsed.toFixed(1));
      }else raf=requestAnimationFrame(frame);
    }
    paint();
  }
  function reward(replay=false){
    if(state.marks.length!==3)return hub();
    const sig=screen(state.revealed?'同看极光':'藏在霜花里的礼物','AURORA　·　01 / 01',
      '<div class="trading" id="secretCard">'+gift.trading(8)+'</div><div id="finish"></div>');
    const face=$('secretCard');
    function display(){
      face.onpointermove=e=>gift.foil(e,face);
      $('caption').textContent='同看极光';
      $('finish').innerHTML='<p class="fair-tip">限定卡已收入闪卡册。去水晶球旁看极光吧。</p><div class="fair-row"><button class="glass" id="downloadAurora">保存闪卡</button><button class="glass nextFair" id="viewAurora">去看极光</button></div><button class="link" id="moreFrost">再擦一次</button>';
      $('moreFrost').onclick=()=>reward(true);
      $('downloadAurora').onclick=()=>gift.saveCard(8);
      $('viewAurora').onclick=()=>{
        state.sky=true;save();gift.close();aurora();$('brand').click();chime([523,659,784,988,1319]);
      };
    }
    if(state.revealed&&replay!==true)return display();
    $('caption').textContent='藏在霜花里的礼物';
    const frost=document.createElement('canvas');frost.id='frost';face.append(frost);
    frost.width=360;frost.height=540;
    const c=frost.getContext('2d',{willReadFrequently:true});
    const ice=c.createLinearGradient(0,0,320,540);
    ['#7da3c8','#daeafa','#aaadd3','#e1fffb','#8aaacf'].forEach((color,i)=>ice.addColorStop(i*.25,color));
    c.fillStyle=ice;c.fillRect(0,0,360,540);c.fillStyle='#ffffff94';
    for(let i=0;i<2500;i++)c.fillRect(Math.random()*360,Math.random()*540,1.6,1.6);
    for(let i=0;i<72;i++){
      c.save();c.translate(Math.random()*360,Math.random()*540);c.rotate(i*2.45);
      c.scale(.25+Math.random(),.85);c.strokeStyle='#ffffff62';c.lineWidth=2;
      for(let j=0;j<6;j++){
        c.rotate(Math.PI/3);c.stroke(new Path2D('M0 0V-30M-6 -25L0 -18L6 -25M-7 -16L0 -9L7 -16'));
      }
      c.restore();
    }
    c.fillStyle='#35547d';c.textAlign='center';c.font='72px Vibes,cursive';c.fillText('For YY',180,272);
    c.font='20px serif';c.fillText('轻轻擦掉霜花',180,318);
    $('finish').innerHTML='<p class="fair-tip" id="cleared">用手指来回擦一擦，看看里面藏着什么。</p><button class="link" id="thaw">让霜花自己融化</button>';
    let from=null,complete=false,frameId=0;
    function reveal(){
      if(complete||sig.aborted)return;
      complete=true;from=null;
      state.revealed=true;state.sky=true;save();aurora();display();chime([523,784,988,1175,1568]);
      frost.animate([{opacity:1},{opacity:0}],{duration:lights.calm?0:620,fill:'forwards'}).onfinish=()=>frost.remove();
    }
    function coverage(){
      frameId=0;
      const data=c.getImageData(0,0,360,540).data;
      let clean=0;
      for(let i=3;i<data.length;i+=4*27)if(data[i]<125)clean++;
      const progress=Math.min(100,Math.round(clean*27/(360*540*.48)*100));
      $('cleared').textContent='霜花融化了 '+progress+'%';
      if(progress===100)reveal();
    }
    function wipe(e){
      if(complete)return;
      const r=frost.getBoundingClientRect(),x=(e.clientX-r.left)*360/r.width,y=(e.clientY-r.top)*540/r.height;
      c.globalCompositeOperation='destination-out';c.lineCap='round';c.lineWidth=79;
      c.beginPath();c.moveTo(from?.x??x,from?.y??y);c.lineTo(x+.1,y);c.stroke();
      from={x,y,id:e.pointerId};if(!frameId)frameId=requestAnimationFrame(coverage);
    }
    frost.onpointerdown=e=>{from=null;frost.setPointerCapture(e.pointerId);wipe(e)};
    frost.onpointermove=e=>{if(from?.id===e.pointerId)wipe(e)};
    frost.onpointerup=frost.onpointercancel=()=>{from=null};
    sig.onabort=()=>cancelAnimationFrame(frameId);
    $('thaw').onclick=()=>{cancelAnimationFrame(frameId);reveal()};
  }
  let skyFrame=0;
  function aurora(){
    const cv=$('aurora');
    cancelAnimationFrame(skyFrame);cv.hidden=!(state.revealed&&state.sky);
    if(cv.hidden)return;
    const w=cv.width=520,h=cv.height=300,ctx=cv.getContext('2d');
    const curtains=['125,93,238','71,240,193','113,183,255'].map(color=>{
      const ramp=ctx.createLinearGradient(0,-138,0,26);
      for(const [y,a] of [[0,0],[.55,.23],[.78,.62],[.85,.91],[1,0]])ramp.addColorStop(y,'rgba('+color+','+a+')');
      return ramp;
    });
    let last=-1000;
    function draw(ms){
      if(!lights.calm)skyFrame=requestAnimationFrame(draw);
      if(ms-last<55||document.hidden)return;
      last=ms;
      const t=ms*.00036;
      ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
      for(let j=0;j<3;j++){
        ctx.fillStyle=curtains[j];
        for(let x=-40;x<w+40;x++){
          const k=x/w,phase=k*7+j*.73+t*.68;
          const depth=Math.sin(phase)*39+Math.sin(k*15+t+j)*14+Math.cos(k*29-t*.7)*3;
          const y=114+j*24+depth;
          ctx.setTransform(1,0,.13*Math.sin(phase),1,x,y);
          ctx.globalAlpha=(.49+.12*Math.cos(phase)+.085*Math.sin(k*68+t)+.04*Math.cos(x*1.5))*(j===2?.45:1);
          ctx.fillRect(0,-138,1.15,165);
        }
      }
      ctx.resetTransform();
    }
    draw(0);
  }
  $('park').onclick=hub;
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&lights.calm)aurora()});
  indicator();aurora();
  const shared=readTune();
  if(shared)musicBox(shared);
  return {hub,play,leave,albumEntry,catchPalm:null};
})();

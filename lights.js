'use strict';
// The globe has its own coordinate system. Each sprig is a cluster of 3D points.
const lights = (() => {
  const by = id => document.getElementById(id);
  const pine=by('pine').getContext('2d'), snow=by('snow').getContext('2d'), fx=by('fx').getContext('2d');
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tau=2*Math.PI, rand=Math.random, sin=Math.sin, cos=Math.cos;
  let W,H,fall=[],sparks=[],scatter=0,angle=0,velocity=0,pointer=0,tilt=0,level=0,theme=0;
  let last=0,t=0,dirty=true,formation=null;
  const gradient=(ctx,x,y,r,stops)=>{
    const grad=ctx.createRadialGradient(x,y,0,x,y,r);
    stops.forEach(([at,col])=>grad.addColorStop(at,col));
    ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2);
  };
  const colors=['#ffb842','#ff5b4f','#91d6ff','#ffefc4','#ffabd7','#80ffdc','#d3b0ff'];
  const hues=[0,4,5,3,6,1,0];
  const sprites=colors.map(col=>{
    const cv=document.createElement('canvas');cv.width=cv.height=72;
    gradient(cv.getContext('2d'),36,36,36,[[0,'#fff'],[.075,'#fff8dd'],[.13,col],[.26,col+'75'],[.52,col+'28'],[1,col+'00']]);
    return cv;
  });
  function glow(ctx,x,y,size,color=0,alpha=1){
    ctx.globalAlpha=Math.min(1,alpha);
    ctx.drawImage(sprites[color],x-size*.5,y-size*.5,size,size);
    ctx.globalAlpha=1;
  }
  function star(ctx,x,y,r,n=4,inner=.18,fill='#fff6d6'){
    ctx.beginPath();
    for(let j=0;j<n*2;j++){
      const a=Math.PI*j/n,s=j%2?r*inner:r;
      ctx.lineTo(x+sin(a)*s,y-cos(a)*s);
    }
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  }
  function fit(){
    W=innerWidth;H=innerHeight;
    const d=Math.min(2,devicePixelRatio);
    for(const ctx of [snow,fx]){
      ctx.canvas.width=W*d;ctx.canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0);
    }
    fall=Array.from({length:Math.min(560,W*H/2360+100)},(_,i)=>({
      x:rand()*W,y:rand()*H,r:rand()**3*2+.37,phase:rand()*tau,star:i%13===0,gold:i%6===0
    }));
    dirty=true;
  }
  fit();addEventListener('resize',fit);
  function blizzard(dt){
    snow.clearRect(0,0,W,H);
    for(const p of fall){
      const v=p.r;
      p.x=(p.x+W+(sin(t*.8+p.phase)*12-5+18*scatter)*dt*v)%W;
      p.y=(p.y+H+(12*v+5-35*scatter)*dt)%H;
      const x=p.x+pointer*v*5;
      if(p.star){
        const a=.62+.34*sin(p.phase+t*2);
        glow(snow,x,p.y,20*v,p.gold?0:2,.48*a);
        snow.globalAlpha=a;star(snow,x,p.y,v*3.7+.9);
      }else{
        snow.globalAlpha=.43+.28*cos(p.phase+t*1.3);
        snow.fillStyle=p.gold?'#ffd88e':'#eef8ff';snow.beginPath();
        snow.arc(x,p.y,v,0,tau);snow.fill();
        if(v>1.86)glow(snow,x,p.y,v*12,p.gold?0:2,.3);
      }
    }
    snow.globalAlpha=1;
  }
  const foliage=[],lamps=[],strands=[],flakes=[];
  const golds=['#ed9f4f','#fff7c9','#f2c172','#ffda81','#ffe8bc','#d9f1ff','#c69153'];
  function point(a,r,y,size,kind){return {x:r*cos(a),z:r*sin(a),y,size,kind,phase:rand()*tau};}
  for(let layer=0;layer<7;layer++){
    const radius=65+layer*34, y0=137+layer*69;
    const count=12+layer*4;
    for(let branch=0;branch<count;branch++){
      const a=branch*tau/count+layer*1.41, len=radius*(.8+rand()*.23);
      const h=84+layer*11+18*rand();
      for(let j=0;j<45+layer*4;j++){
        const s=rand()**.66, side=(rand()-.5)*.54*(1-s);
        const y=y0+h*(s*.9+.28*sin(s*2.8))+side*58+(rand()-.5)*24;
        const p=point(a+side,s*len,y,1.2+rand()**2*4.4,Math.floor(rand()*golds.length));
        foliage.push(p);
        if(j%22===0)lamps.push({...p,size:11+rand()*24,kind:rand()<.55?0:3});
      }
      if(branch%3===0)lamps.push(point(a,len*.85,y0+h*.9,43+rand()*35,branch%2?1:2));
    }
  }
  for(let j=0;j<810;j++){
    const s=j/810,a=s*tau*4.1;
    strands.push(point(a,18+s*292+rand()*8,151+536*s+(rand()-.5)*9,2+rand()*3,j%6));
  }
  for(let i=0;i<255;i++)flakes.push({x:rand()*900,y:rand()*900,r:rand()**2*3+.9,ph:rand()*tau});
  function paintTree(dt){
    angle+=(.082+velocity)*dt;velocity*=Math.pow(.12,dt);
    const a=angle+pointer*.44, co=cos(a), si=sin(a);
    const ctx=pine;ctx.globalAlpha=1;ctx.clearRect(0,0,900,900);
    gradient(ctx,450,460,440,[[0,'#e594413d'],[.59,'#538bd329'],[1,'#729ddd00']]);
    const ground=ctx.createLinearGradient(0,700,0,870);
    ground.addColorStop(0,'#d8efff');ground.addColorStop(.4,'#9bb4dc');ground.addColorStop(1,'#293965');
    ctx.fillStyle=ground;ctx.beginPath();ctx.moveTo(0,667);ctx.bezierCurveTo(236,733,350,676,530,714);
    ctx.bezierCurveTo(710,748,760,697,900,668);ctx.lineTo(900,900);ctx.lineTo(0,900);ctx.fill();
    ctx.save();ctx.translate(450,717);ctx.scale(1,.19);
    gradient(ctx,0,0,348,[[0,'#5d3826'],[.38,'#a47147aa'],[.68,'#fed9999c'],[1,'#ffe6c600']]);ctx.restore();
    ctx.fillStyle='#c38440';ctx.fillRect(435,526,30,187);
    glow(ctx,450,501,700,0,.25);
    ctx.globalCompositeOperation='lighter';
    for(const p of foliage){
      const z=p.z*co+p.x*si,x=p.x*co-p.z*si;
      const depth=.57+z*.00125;
      ctx.globalAlpha=depth*(.82+.18*sin(t*2+p.phase));
      ctx.fillStyle=golds[p.kind];
      ctx.fillRect(450+x, p.y+z*(.13+tilt*.06),p.size,p.size);
    }
    for(const p of lamps){
      const z=p.z*co+p.x*si,x=450+p.x*co-p.z*si,y=p.y+z*(.13+tilt*.06);
      const lum=(.65+z*.001)*(.8+.2*sin(p.phase+3*t));
      const hue=p.kind===2?hues[theme]:p.kind;
      glow(ctx,x,y,p.size,hue,lum);
      if(p.size>57&&z>0){star(ctx,x,y,p.size*.19,4,.21,hue===1?'#ff9078':'#fff9d7')}
    }
    let k=0;
    for(const p of strands){
      const z=p.z*co+p.x*si,x=450+p.x*co-p.z*si,y=p.y+z*(.15+tilt*.06);
      if(z<-15){glow(ctx,x,y,8,0,.21);continue}
      const hue=k%10?0:2;
      glow(ctx,x,y,p.size*4,hue,.5);
      if(k++%12===0)glow(ctx,x,y,51,hue,.76);
      if(k%37===0){
        ctx.globalCompositeOperation='source-over';
        const bead=k%2?1:hues[theme];
        glow(ctx,x,y+10,83,bead,.8);
        ctx.fillStyle=colors[bead];ctx.beginPath();ctx.arc(x,y+10,6,0,tau);ctx.fill();
        ctx.fillStyle='#fff6da';ctx.beginPath();ctx.arc(x-1.4,y+8,2.5,0,tau);ctx.fill();
        ctx.globalCompositeOperation='lighter';
      }
    }
    const pulse=1+.075*sin(3*t);
    glow(ctx,450,130,279*pulse,0,.86);
    star(ctx,450,130,68*pulse,8,.26,'#ffca61');star(ctx,450,130,58*pulse,4,.25);
    ctx.globalCompositeOperation='source-over';
    for(let i=0;i<7;i++){
      const x=450+(i-3)*56,y=785-((i-3)**2)*2;
      glow(ctx,x,y,i<level?68:25,i<level?0:2,.88);
      if(i<level)star(ctx,x,y,11);else{ctx.fillStyle='#f2f6ff';ctx.fillRect(x-2,y-2,4,4)}
    }
    for(const f of flakes){
      f.y=(f.y+900+(10*f.r+15-scatter*245)*dt)%900;
      f.x=(f.x+900+(6*sin(t+f.ph)+scatter*(450-f.y)*1.65)*dt)%900;
      const x=f.x+pointer*f.r*7;
      ctx.fillStyle='#fffdedcc';ctx.beginPath();ctx.arc(x,f.y,f.r,0,tau);ctx.fill();
      if(f.r>3)glow(ctx,x,f.y,f.r*11,2,.65);
    }
    ctx.globalAlpha=1;
  }
  function burst(x=W/2,y=H*.42,n=75,hue=-1){
    if(calm)return;
    const h=hue<0?Math.floor(rand()*7):hue;
    for(let j=0;j<n;j++){
      const a=rand()*tau,v=(40+rand()*210)*Math.min(W/480,1);
      sparks.push({x,y,vx:cos(a)*v,vy:sin(a)*v-60,life:.6+rand()*.75,h:j%4===0?0:h,r:rand()*3+1});
    }
    if(sparks.length>580)sparks.splice(0,sparks.length-580);
  }
  // Wind carries the snow inward, then the outline floats up and disperses.
  function constellation(kind){
    if(calm)return;
    const dots=[],r=Math.min(W*.023,H*.016);
    for(let i=0;i<390;i++){
      const a=i/390*tau,inner=i>194;
      let x,y;
      if(kind==='heart'){
        x=16*sin(a)**3;y=-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a));
      }else{
        const theta=inner?(.83+(a-Math.PI)*1.5):(.5+a*1.68);
        x=(inner?16.8:16)*cos(theta)+(inner?4.4:0);y=(inner?16.8:16)*sin(theta);
      }
      dots.push({x:(x+rand()-.5)*r,y:(y+rand()-.5)*r,bx:W*(rand()-.5),by:H*(rand()-.5),v:rand(),a});
    }
    formation={dots,start:t};
  }
  function fire(dt){
    fx.clearRect(0,0,W,H);
    if(formation){
      const age=t-formation.start;
      for(const p of formation.dots){
        const v=Math.max(0,age-p.v*.25);
        const scatter=Math.max(0,v-1.45),gather=Math.min(1,v*1.22);
        const u=(1-gather)**3+scatter*scatter*.65;
        const x=W*.5+p.x*(1+.04*sin(age*6))+p.bx*u;
        const y=H*.435+p.y+p.by*u-scatter*140;
        const opacity=Math.min(gather,Math.max(0,1-scatter));
        glow(fx,x,y,6+p.v*18,p.v>.65?3:0,opacity);
      }
      if(age>2.8)formation=null;
    }
    for(const s of sparks){
      const a=Math.min(1,s.life*1.8),l=s.r*a;
      fx.globalAlpha=a*.7;fx.strokeStyle=colors[s.h];fx.lineWidth=l*.52;
      fx.beginPath();fx.moveTo(s.x,s.y);
      s.x+=s.vx*dt;s.vy+=106*dt;s.y+=s.vy*dt;s.life-=dt;
      fx.lineTo(s.x+s.vx*.032,s.y+s.vy*.032);fx.stroke();
      glow(fx,s.x,s.y,l*6,s.h,a);
    }
    sparks=sparks.filter(s=>s.life>0);
  }
  function draw(now){
    requestAnimationFrame(draw);
    const dt=calm?0:Math.min(.06,(now-last)/1000);
    if((calm&&!dirty)||(!calm&&now-last<30))return;
    last=now;t+=dt;scatter=Math.max(0,scatter-dt*.78);
    blizzard(dt);
    if(!by('orb').hidden)paintTree(dt);
    fire(dt);dirty=false;
  }
  draw(100);
  return {burst,calm,constellation,
    turn(delta){angle+=delta;velocity=delta*6;dirty=true},
    move(x,y){pointer=x;tilt=y;dirty=true},
    shake(){scatter=1.55;velocity+=.85;dirty=true},
    update(n,day){level=n;theme=day;dirty=true},
    catchAt(x,y){
      const f=fall.find(p=>Math.hypot(x-p.x,y-p.y)<36);
      if(f){burst(f.x,f.y,12,2);f.y=-5;return true}return false;
    }
  };
})();

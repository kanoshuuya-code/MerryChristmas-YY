'use strict';
// The globe has its own coordinate system. Each sprig is a cluster of 3D points.
const lights = (() => {
  const by = id => document.getElementById(id);
  const snow=by('snow').getContext('2d'), fx=by('fx').getContext('2d');
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tau=2*Math.PI, rand=Math.random, sin=Math.sin, cos=Math.cos;
  let W,H,fall=[],sparks=[],scatter=0,pointer=0,level=0,theme=0;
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
    fall=Array.from({length:Math.min(360,W*H/3620+58)},(_,i)=>({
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
  function paintTree(dt){crystal.frame(dt,t,theme,level)}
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
    const dt=calm?0:Math.min(.1,(now-last)/1000);
    if((calm&&!dirty)||(!calm&&now-last<23))return;
    last=now;t+=dt;scatter=Math.max(0,scatter-dt*.78);
    blizzard(dt);
    if(!by('orb').hidden)paintTree(dt);
    fire(dt);dirty=false;
  }
  draw(100);
  return {burst,calm,constellation,redraw(){dirty=true},
    turn(delta){crystal.turn(delta);dirty=true},
    move(x,y){pointer=x;crystal.move(x,y);dirty=true},
    shake(){scatter=1.55;crystal.shake();dirty=true},
    update(n,day){level=n;theme=day;dirty=true},
    catchAt(x,y){
      const f=fall.find(p=>Math.hypot(x-p.x,y-p.y)<36);
      if(f){burst(f.x,f.y,12,2);f.y=-5;return true}return false;
    }
  };
})();

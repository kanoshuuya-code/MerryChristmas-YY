'use strict';
// All geometry is in a 960-unit glass sphere with a perspective camera on +Z.
const crystal=(()=>{
 const el=id=>document.getElementById(id),tau=Math.PI*2, {cos,sin,abs,pow}=Math;
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const cv=el('cluster'),ctx=el('pine').getContext('2d');
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 let seed=10923;
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 const jitter=()=>rnd()+rnd()+rnd()-1.5;
 const colors=['#154b39','#19946e','#47cba6','#acffdb','#ffba50','#ffedab','#ff8352','#fff5d3','#f54746','#aedfff','#ffe5ca','#f7b044','#84dcff','#887ef7','#ff83af','#db315e','#ff668c','#fff5d0','#ffbf59'];
 const palette=colors.map(s=>[1,3,5].map(i=>parseInt(s.substring(i,i+2),16)/255));
 const positions=[],style=[],bulbs=[];
 const add=(x,y,z,hue,size,alpha,glow=0)=>{
   positions.push(x,y-480,z);style.push(hue,size,alpha,glow,rnd()*tau);
 };
 // Seven tiers of boughs. A tapered spine bears alternating lateral sprigs, each
 // retaining its own direction and depth when the tree turns.
 for(let row=0;row<7;row++){
   const y=142+row*69,span=77+row*38,arms=11+row*3;
   for(let j=0;j<arms;j++){
     const a=(j+rnd()*.42)*tau/arms+row*.67;
     const extent=span*(.9+.13*rnd()),drop=92+row*12+jitter()*15;
     const u=cos(a),v=sin(a);
     for(let k=0;k<17;k++){
       const f=(k+.5)/17,rr=f*extent;
       const base=y+drop*(1.26*f+.14*sin(4*f)-.25*f**6);
       for(let q=0;q<7;q++){
         const d=rnd(),side=(q%2?1:-1)*d*(.28-.17*f)*extent;
         const x=rr+d*19,y1=base+12*jitter()-d*(16+22*f);
         const r=rnd(),edge=d>.8&&r>.7;
         const hue=r>.925?5:r>.83?4:edge?3:r>.55?2:r>.22?1:0;
         add(x*u-side*v,y1,x*v+side*u,hue,1.8+rnd()*4.45,hue>=4?.65+rnd()*.3:.39+f*.4,hue>=4&&rnd()>.72?1:0);
       }
     }
     for(let i=0;i<23;i++){
       const r=extent*(.55+.51*rnd()),an=a+.17*jitter();
       add(r*cos(an),y+drop*(.64+.37*r/extent)+jitter()*31,r*sin(an),rnd()<.22?9:4+rnd()*3.9|0,1.4+rnd()*3.2,.52+rnd()*.46,rnd()<.22?1:0);
     }
     if(j%3===0){
       const r=extent*.91;
       bulbs.push({x:r*u,z:r*v,y:y+drop*.81+jitter()*26,size:row<2?9+rnd()*4:11+rnd()*9,hue:(row+j/3)%5});
     }
   }
 }
 // Golden orbit ribbons: fine strands, flecks and brighter beads.
 for(let i=0;i<5150;i++){
   const f=rnd(),a=f*tau*4.23+1.4,w=i%5===0?21:6;
   const r=21+f*318+jitter()*w,y=140+f*553+jitter()*w+6*sin(3*a);
   add(cos(a)*r,y,sin(a)*r,rnd()<.32?7:rnd()<.25?5:4,.9+rnd()*3.8,.47+rnd()*.47,i%11===0?1:0);
 }
 for(let i=0;i<1280;i++){
   const a=rnd()*tau,y=140+620*rnd(),r=(y-56)*.49*(.89+rnd()*.43);
   add(r*cos(a),y,r*sin(a),i%4?4:9,1.3+rnd()*3,.33+rnd()*.58,i%8===0?1:0);
 }
 const N=positions.length/3,traits=Float32Array.from(style);
 const tree=Float32Array.from(positions),other={};
 // Non-tree shapes use the same individual particles and can be interrupted mid-flight.
 function geometry(type){
   if(type==='tree')return tree;
   if(other[type])return other[type];
   const out=new Float32Array(N*3);
   let mask=[];
   if(type==='yy'){
     const ink=document.createElement('canvas');ink.width=700;ink.height=440;
     const p=ink.getContext('2d');p.fillStyle='#fff';p.font='italic bold 382px Georgia, serif';p.textAlign='center';p.fillText('YY',335,340);
     const bits=p.getImageData(0,0,700,440).data;
     for(let k=3;k<bits.length;k+=4)if(bits[k]>50)mask.push(k>>2);
   }
   for(let i=0;i<N;i++){
     const a=rnd()*tau,edge=rnd()<.26;
     let x,y,z;
     if(type==='swirl'){
       const d=rnd()**.84,r=d*430,b=4.7*d+i%3*tau/3+jitter()*.48;
       x=r*cos(b);y=r*sin(b)*.67+34*jitter();z=r*sin(b)*.71+55*jitter();
     }else if(type==='heart'){
       const f=edge?.995:Math.sqrt(rnd());
       x=21*f*16*sin(a)**3;
       y=-21*f*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))-38;
       z=(1-f)**.53*sin(i*7)*175+jitter()*16;
     }else if(type==='moon'){
       if(i%8===0){
         const r=pow(rnd(),.6)*(100-48*abs(sin(a*2.5+.8)));
         x=146+r*cos(a);y=-96+r*sin(a);z=35*jitter();
       }else{
         do{x=(rnd()-.5)*660;y=(rnd()-.5)*660}
         while(x*x+y*y>324**2||(x-132)**2+(y+68)**2<290**2);
         z=sin(a)*Math.sqrt(324**2-x*x-y*y)*.48;
       }
     }else{
       const q=mask[Math.floor(rnd()*mask.length)]||0;
       x=(q%700-350)*1.14;y=((q/700|0)-206)*1.3;z=jitter()*73;
     }
     const dust=i%11===0?80:6;
     out[i*3]=x+jitter()*dust;out[i*3+1]=y+jitter()*dust;out[i*3+2]=z;
   }
   return other[type]=out;
 }
 // Project once into a packed point buffer, also used if the device disables WebGL.
 const pixels=new Float32Array(N*8);
 let gl,program,buffer,fallback;
 function setup(){
   gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false,depth:false});
   if(!gl)throw Error('canvas');
   const compile=(type,s)=>{
     const sh=gl.createShader(type);gl.shaderSource(sh,s);gl.compileShader(sh);
     if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;
   };
   program=gl.createProgram();
   gl.attachShader(program,compile(gl.VERTEX_SHADER,`
     attribute vec4 pos;
     attribute vec4 shade;
     varying lowp vec4 color;
     varying lowp float shine;
     void main(){
       gl_Position=vec4(pos.xy*vec2(1.,-1.)/480.,0.,1.);
       gl_PointSize=pos.z;
       color=shade; shine=pos.w;
     }`));
   gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`
     precision mediump float;
     varying lowp vec4 color;
     varying lowp float shine;
     void main(){
       vec2 p=gl_PointCoord*2.-1.;
       float d=dot(p,p);
       float v=shine>.5?exp(-d*105.)+.19*exp(-d*9.)+.025*(1.-d):1.-smoothstep(.14,1.,d);
       gl_FragColor=vec4(color.rgb*v*color.a,v*color.a);
     }`));
   gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('link');
   gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   for(const [name,offset] of [['pos',0],['shade',16]]){
     const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,4,gl.FLOAT,false,32,offset);
   }
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.viewport(0,0,960,960);
 }
 function cpu(){
   const layer=document.createElement('canvas');layer.id='cluster';layer.width=layer.height=960;
   cv.replaceWith(layer);fallback=layer.getContext('2d');
 }
 try{setup()}catch{cpu()}
 cv.addEventListener('webglcontextlost',cpu,{once:true});
 function renderPoints(){
   if(!fallback){
     gl.clear(gl.COLOR_BUFFER_BIT);
     gl.bufferData(gl.ARRAY_BUFFER,pixels,gl.DYNAMIC_DRAW);
     gl.drawArrays(gl.POINTS,0,N);return;
   }
   fallback.clearRect(0,0,960,960);fallback.globalCompositeOperation='lighter';
   for(let k=0;k<pixels.length;k+=16){
     const r=pixels[k+2]*(pixels[k+3]>.5?.15:1)*1.04;
     fallback.globalAlpha=clamp(pixels[k+7]*1.13);
     fallback.fillStyle=colors[paint[k/8]];fallback.fillRect(480+pixels[k]-r*.5,480+pixels[k+1]-r*.5,r,r);
   }
   fallback.globalAlpha=1;
 }
 const paint=new Uint8Array(N);
 const shapeHue={swirl:[9,12,13,4,12,5],heart:[14,15,16,15,7],moon:[4,11,5,17],yy:[5,12,9,4,18]};
 const phases={tree:0,swirl:1,heart:2,moon:3,yy:4};
 let mode='tree',from=tree,to=tree,blend=1,treeMix=1,sourceMix=1,angle=0,spin=0,pan=0,pitch=0,zoom=1,scale=1,dust=0,flash=0;
 let user=0;
 let pointerX=0,pointerY=0,field=0;
 const current=tree.slice();
 // On first load, wind the scattered lights into place. The gesture controls stay live.
 if(!calm){
   from=tree.slice();blend=.08;sourceMix=treeMix=.12;flash=.84;spin=1.35;
   for(let i=0;i<N;i++){
     const k=i*3,ph=traits[i*5+4],r=246+172*sin(2*ph+tree[k+1]*.009);
     from[k]=r*cos(ph);from[k+1]=tree[k+1]*.56+74*sin(ph);from[k+2]=r*sin(ph);
   }
 }
 const setMode=type=>{
   if(!(type in phases)||type===mode)return;
   from=current.slice();to=geometry(type);mode=type;blend=calm?1:0;sourceMix=treeMix;flash=calm?0:1;user=0;field=0;
 };
 const getAngle=()=>angle+pan*.58;
 function step(dt,time,day){
   blend=Math.min(1,blend+dt*.84);
   const ease=blend*blend*(3-2*blend);
   treeMix=sourceMix+(Number(mode==='tree')-sourceMix)*ease;
   angle+=(.13+spin)*dt;spin*=Math.exp(-3.15*dt);
   scale+=calm?zoom-scale:(zoom-scale)*(1-Math.exp(-dt*9));
   dust=Math.max(0,dust-dt*.77);flash=Math.max(0,flash-dt*.82);
   field=Math.max(0,field-dt*1.1);
   const a=getAngle(),ry=mode==='tree'?a:mode==='swirl'?a*.52:user+pan*.42+sin(time*.6)*.17;
   const cs=cos(ry),ss=sin(ry),tilt=.103+pitch*.15;
   const pulse=mode==='heart'?1+.052*Math.sin(time*4.4)**7:1;
   const map=shapeHue[mode],cold=[5,14,2,18,12,8,7][day];
   const rot=time*.26+user+pan*.51,rc=cos(rot),rs=sin(rot);
   for(let i=0;i<N;i++){
     const q=i*3,s=i*5,k=i*8,ph=traits[s+4];
     if(blend===1){
       current[q]=to[q];current[q+1]=to[q+1];current[q+2]=to[q+2];
     }else{
       let m=clamp(blend*1.34-ph*.054);
       m=m*m*(3-2*m);
       const kick=m*(1-m),w=1+kick*.56;
       current[q]=(from[q]+(to[q]-from[q])*m)*w+kick*260*sin(ph);
       current[q+1]=(from[q+1]+(to[q+1]-from[q+1])*m)*w+kick*296*cos(ph);
       current[q+2]=from[q+2]+(to[q+2]-from[q+2])*m+kick*451*cos(ph*2);
     }
     const x=current[q],y=current[q+1],z=current[q+2];
     const depth=x*ss+z*cs,fac=scale*pulse*1790/(1790-depth);
     let px=(x*cs-z*ss)*fac,py=(y+tilt*depth)*fac;
     if(mode==='swirl'){
       const dx=x*rc-z*rs,dy=x*rs+z*rc;
       px=dx*scale;py=(dy*.52+y*.37)*scale;
     }
     if(field>0){
       const dx=px-pointerX,dy=py-pointerY,d2=dx*dx+dy*dy;
       if(d2<23400){const push=field*1.35*(1-d2/23400)**2;px+=dx*push;py+=dy*push}
     }
     const light=traits[s+3],hue=traits[s];
     const choice=map?map[i%map.length]:hue===9&&day!==0?cold:hue;
     const rgb=palette[choice],flicker=.78+.22*sin(time*(1.3+light*2.8)+ph*3);
     const lum=(.75+depth*.00168)*traits[s+2]*flicker*(map?.71:1)*(1+.36*flash);
     pixels[k]=px;pixels[k+1]=py;
     pixels[k+2]=traits[s+1]*fac*(light?8.2:1)*(map?.79:1);
     pixels[k+3]=light;pixels[k+4]=rgb[0];pixels[k+5]=rgb[1];pixels[k+6]=rgb[2];pixels[k+7]=lum;
     paint[i]=choice;
   }
   renderPoints();
 }
 // Paint a machined brass and midnight enamel stand once, in frontal perspective.
 function stand(){
   const c=el('bronze').getContext('2d');
   function band(y,h,w,curve,cols){
     const gradient=c.createLinearGradient(500-w,0,500+w,0);
     const stops=[0,.04,.11,.17,.32,.48,.65,.81,.87,.94,1];
     stops.forEach((s,i)=>gradient.addColorStop(s,cols[i]));
     c.fillStyle=gradient;c.beginPath();c.moveTo(500-w,y);
     c.bezierCurveTo(500-w,y+curve,500+w,y+curve,500+w,y);c.lineTo(500+w,y+h);
     c.bezierCurveTo(500+w,y+curve+h,500-w,y+curve+h,500-w,y+h);c.fill();
   }
   const gold=['#58301b','#cf8445','#fff1b2','#ce853c','#5f321a','#c58a4a','#754327','#b96d37','#fff4b8','#b1753d','#472215'];
   const shine=['#b9732d','#ffd27b','#ffffe4','#ffe9b4','#d89e56','#fff4ba','#e19540','#ffd489','#ffffe8','#f3ba6c','#d68a42'];
   const bronze=['#201715','#563525','#ce904f','#8a5030','#3b211c','#754225','#462922','#7f4c2f','#d29e5d','#714531','#201411'];
   const enamel=['#0a1420','#172238','#434459','#212334','#091120','#11192d','#080e19','#1f2331','#434459','#1a2030','#060d19'];
   band(115,32,489,79,bronze);band(134,9,490,79,gold);band(130,4,490,79,shine);
   band(106,22,489,79,gold);band(103,7,485,77,shine);
   band(94,10,466,77,bronze);band(91,6,463,77,gold);
   band(38,56,457,75,enamel);
   band(89,3,458,75,shine);band(37,5,459,75,gold);
   band(22,13,466,75,bronze);band(28,4,468,74,shine);
   band(7,20,471,75,gold);band(7,6,471,75,shine);
   function engraving(x,y,s){
     c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#ffdd8e';
     c.fill(new Path2D('M0-13 Q1-2 10 0 Q1 2 0 13 Q-1 2-10 0 Q-1-2 0-13Z'));c.restore();
   }
   for(const side of [-1,1]){
     c.save();c.translate(500,0);c.scale(side,1);
     for(let i=0;i<80;i++){
       const x=i*5.8,dy=81*(Math.sqrt(1-(x/490)**2)-1);
       c.fillStyle=i%2?'#2a140b99':'#fff5ba88';c.fillRect(x,170+dy*.68,2,15);
     }
     for(let i=0;i<17;i++){
       const x=221+i*13;
       engraving(x,123-55*(1-Math.sqrt(1-(x/459)**2)),i%4===0?1:.35);
     }
     c.restore();
   }
   for(let i=0;i<8800;i++){
     const x=50+rnd()*900,y=114+rnd()*66-54*(1-Math.sqrt(1-((x-500)/460)**2));
     c.fillStyle=rnd()>.55?'#fff6d319':'#12071526';c.fillRect(x,y,1.4,1.2);
   }
 }
 stand();
 function makeCanvas(w,h=w){
   const layer=document.createElement('canvas');layer.width=w;layer.height=h;return layer.getContext('2d');
 }
 function gradient(c,x,y,r,stops){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   for(const [i,color] of stops)g.addColorStop(i,color);
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 function sparkle(c,x,y,r,color='#ffefb9'){
   c.fillStyle=color;c.beginPath();
   for(let j=0;j<8;j++){
     const a=j*tau/8,s=j%2?r*.17:r;
     c.lineTo(x+sin(a)*s,y-cos(a)*s);
   }
   c.fill();
 }
 const flares=['#ffab37','#ff5539','#84ceff','#ffcb8d','#ffb4e9'].map(col=>{
   const c=makeCanvas(96);
   gradient(c,48,48,48,[[0,'#fff'],[.056,'#fff5ce'],[.13,col+'dc'],[.32,col+'55'],[.66,col+'13'],[1,col+'00']]);return c.canvas;
 });
 function glow(c,x,y,r,h=0){
   c.drawImage(flares[h],x-r,y-r,2*r,2*r);
 }
 const ornaments=[
   ['#fffbd5','#ffb064','#a86119','#ffd163'],['#ffb3a0','#e73439','#5a0516','#f9293c'],
   ['#fffef5','#addfff','#4868a0','#e0fbff'],['#ffafa1','#dd202b','#5a081c','#e92a2a'],
   ['#fff2ba','#ffc680','#9c541a','#fff3b2']
 ].map(([l,m,d,edge])=>{
   const c=makeCanvas(90,104);
   c.strokeStyle='#f1cb85';c.lineWidth=2;c.beginPath();c.arc(45,9,6,0,tau);c.stroke();
   c.fillStyle='#e6aa54';c.fillRect(36,12,18,10);
   const g=c.createRadialGradient(32,37,0,43,59,40);
   for(const [s,v] of [[0,l],[.35,m],[.76,d],[.88,d],[1,edge]])g.addColorStop(s,v);
   c.fillStyle=g;c.beginPath();c.arc(45,59,39,0,tau);c.fill();c.clip();
   c.fillStyle='#fffde0dd';c.beginPath();c.ellipse(29,36,10,5,-.6,0,tau);c.fill();
   c.fillStyle='#ffffffbb';c.beginPath();c.arc(71,55,3.5,0,tau);c.fill();
   c.strokeStyle='#fff9d885';c.lineWidth=2;c.beginPath();c.arc(44,57,34,.67,1.67);c.stroke();
   return c.canvas;
 });
 const snowFloor=makeCanvas(960);
 {
   const c=snowFloor;
   c.beginPath();c.moveTo(0,714);c.bezierCurveTo(230,768,314,702,490,735);c.bezierCurveTo(735,747,818,693,960,712);
   c.lineTo(960,960);c.lineTo(0,960);c.fill();c.clip();
   const g=c.createLinearGradient(0,722,0,866);
   ['#bfd4f4','#fff1dc','#c5d5f5','#8791b9','#313e6c'].forEach((col,i)=>g.addColorStop(i/4,col));
   c.fillStyle=g;c.fillRect(0,675,960,285);
   c.save();c.translate(480,753);c.scale(1,.24);
   gradient(c,0,0,331,[[0,'#35223a'],[.6,'#976860aa'],[.78,'#ffb14b9a'],[1,'#fff1d100']]);c.restore();
   for(let i=0;i<19000;i++){
     const x=40+rnd()*880,y=703+rnd()*190;
     c.fillStyle=i%3?'#ffffff77':'#52527944';c.fillRect(x,y,1.8,1.8);
     if(i%180===0)sparkle(c,x,y,rnd()*8,'#fffcea');
   }
 }
 function present(x,y,w,h,base,shade,ribbon){
   const c=ctx;c.save();c.translate(x,y);c.scale(w/70,h/62);
   c.shadowColor='#080a2e99';c.shadowBlur=12;c.shadowOffsetY=6;
   c.fillStyle=base;c.fillRect(-35,-60,61,60);c.shadowBlur=0;c.shadowOffsetY=0;
   const poly=(pts,col)=>{c.beginPath();pts.forEach(([a,b])=>c.lineTo(a,b));c.closePath();c.fillStyle=col;c.fill()};
   poly([[26,0],[40,-6],[40,-65],[26,-60]],shade);
   poly([[-35,-60],[-20,-67],[40,-65],[26,-60]],ribbon);
   c.fillStyle=shade;c.fillRect(-35,-54,61,6);
   c.fillStyle=base;c.fillRect(-38,-61,67,10);
   c.fillStyle=ribbon;c.fillRect(-11,-61,11,61);c.fillRect(-35,-37,61,6);
   c.lineWidth=4;c.strokeStyle=ribbon;c.stroke(new Path2D('M-6-61Q-37-64-29-75Q-22-83-6-61Q10-88 18-74Q21-65-6-61'));
   c.fillStyle='#fff8d566';c.fillRect(-10,-60,3,59);c.restore();
 }
 function crown(x,y,r){
   ctx.save();ctx.translate(x,y);ctx.scale(r/51,r/51);
   ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=.84;glow(ctx,0,0,159);glow(ctx,0,0,107);
   ctx.save();ctx.scale(1,.042);glow(ctx,0,0,202,3);ctx.restore();
   ctx.globalCompositeOperation='source-over';
   const point=j=>[sin(j*tau/10)*(j%2?24:53),-cos(j*tau/10)*(j%2?24:53)];
   for(let j=0;j<10;j++){
     const a=point(j),b=point(j+1);
     ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(...a);ctx.lineTo(...b);ctx.closePath();
     ctx.fillStyle=['#ffa333','#fff5bd','#ffe278','#fff5be','#f4ad2a','#fffad1','#fee29a','#ee9036','#fff8dd','#fff2b9'][j];
     ctx.fill();ctx.strokeStyle='#ffec93';ctx.lineWidth=1.4;ctx.stroke();
   }
   ctx.globalCompositeOperation='lighter';glow(ctx,0,0,50,3);sparkle(ctx,0,0,30);ctx.restore();
 }
 const trail=[];
 const flakes=Array.from({length:310},()=>({x:rnd()*960,y:rnd()*960,r:1+rnd()**2*3.4,p:rnd()*tau}));
 function details(dt,time,day,level){
   const c=ctx,a=getAngle(),cx=cos(a),sx=sin(a);
   c.clearRect(0,0,960,960);
   c.globalAlpha=treeMix;
   if(treeMix>.005){
     c.drawImage(snowFloor.canvas,0,0);
     c.globalCompositeOperation='lighter';
     for(let i=0;i<123;i++){
       const u=i/123,b=u*tau*4.23+1.4+a,r=21+u*318,z=sin(b)*r;
       if(z<-22)continue;
       const f=scale*1790/(1790-z),x=480+cos(b)*r*f,y=480+(-340+u*553+6*sin(3*(b-a))+z*(.103+pitch*.15))*f;
       const size=10+8*sin(i*5+time*3)+8*(i%4===1);
       glow(c,x,y,size*1.58,i%11?0:2);
       if(i%4===1)sparkle(c,x,y,size*.6);
     }
     c.globalCompositeOperation='source-over';
     for(const b of bulbs){
       const z=b.x*sx+b.z*cx;if(z<0)continue;
       const fac=scale*1790/(1790-z),x=480+(b.x*cx-b.z*sx)*fac,y=480+(b.y-480+z*(.103+pitch*.15))*fac;
       const r=b.size*fac;
       if(y+r>733)continue;
       c.globalAlpha=treeMix*clamp(z/63)*clamp((733-y-r)/30);
       c.drawImage(ornaments[b.hue],x-r,y-r*1.37,2*r,r*2.31);
     }
     c.globalAlpha=treeMix;
     present(346,781,63,53,'#b42936','#731524','#ffcd72');
     present(612,775,71,61,'#e9ae5e','#91501e','#8c1c28');
     present(549,786,59,44,'#ab1e33','#621027','#ffdf87');
     present(406,791,47,34,'#f7db99','#a85523','#bb242f');
     crown(480,480-354*scale,48*scale*(1+.058*sin(time*2.2)));
     for(let i=0;i<level;i++)glow(c,480+47*(i-(level-1)/2),813,18);
   }
   c.globalAlpha=1;
   if(mode==='swirl'){
     c.save();c.translate(480,480);c.rotate(time*.29);c.scale(1,.44);
     glow(c,0,0,181,3);glow(c,0,0,138,2);c.restore();
   }
   for(const p of flakes){
     p.y=(p.y+960+(p.r*11+12-300*dust)*dt)%960;
     p.x=(p.x+960+(8*sin(time+p.p)+dust*(500-p.y)*1.86)*dt)%960;
     const x=p.x+pan*p.r*10,y=p.y+pitch*p.r*7;
     c.globalAlpha=.52+.32*sin(time*1.5+p.p);
     if(p.r>3.7){glow(c,x,y,p.r*4,2);sparkle(c,x,y,p.r*1.7,'#f0faff')}
     else{c.fillStyle='#fff8ef';c.beginPath();c.arc(x,y,p.r,0,tau);c.fill()}
   }
   c.globalCompositeOperation='lighter';
   for(let i=trail.length-1;i>=0;i--){
     const p=trail[i];p.life-=dt*1.55;
     if(p.life<=0){trail.splice(i,1);continue}
     p.y+=dt*p.v;p.x+=dt*p.u;
     c.globalAlpha=p.life**2;
     glow(c,p.x,p.y,p.r*4,p.h);
     sparkle(c,p.x,p.y,p.r*p.life);
   }
   c.globalCompositeOperation='source-over';c.globalAlpha=1;
 }
 // The ring is split at the glass silhouette so the back arc passes behind the ball.
 const tracks=['ribbonBack','ribbonFront'].map((id,front)=>{
   const cv=el(id);cv.width=1600;cv.height=960;
   const base=makeCanvas(1600,960);
   const curve=(a,w=0,lift=0)=>[800+(681+w)*cos(a),555+(138+lift)*sin(a)-136*cos(a)];
   for(let j=-2;j<=2;j++){
     base.beginPath();
     for(let k=0;k<=240;k++)base.lineTo(...curve((k/240+1-front)*Math.PI,j*9,j*8));
     const bar=base.createLinearGradient(80,0,1520,0);
     for(const [p,color] of [[0,'#ffb14a55'],[.12,'#fff2b2'],[.48,'#ffd78637'],[.8,'#ffca63cc'],[1,'#ffefcf70']])bar.addColorStop(p,color);
     base.globalAlpha=j===0?.9:.23;base.strokeStyle=bar;base.lineWidth=j===0?1.6:.95;base.stroke();
   }
   for(let i=0;i<1900;i++){
     const a=(rnd()+1-front)*Math.PI,r=rnd()**4*3+.55;
     const [x,y]=curve(a,jitter()*58,jitter()*68);
     base.globalAlpha=(.22+.78*abs(cos(a)))*rnd();
     base.fillStyle=i%4?'#ffd083':'#f3fcff';base.fillRect(x,y,r,r);
     if(i%7===1)glow(base,x,y,r*8,i%6?0:2);
   }
   const stars=Array.from({length:76},()=>[rnd(),rnd()*tau,jitter()*35,10+27*rnd()]);
   const c=cv.getContext('2d');
   let last=-1;
   return time=>{
     if(time-last<.047&&time!==0)return;
     last=time;
     c.clearRect(0,0,1600,960);c.drawImage(base.canvas,0,0);
     for(const [p,ph,dk,r] of stars){
       const a=(((p+time*.055+angle*.025)%1+1)%1+1-front)*Math.PI;
       const [x,y]=curve(a,dk,dk);
       c.globalAlpha=(.62+.38*sin(time*2+ph))*(.2+.8*abs(cos(a)));
       glow(c,x,y,r,ph>5?2:0);if(r>29)sparkle(c,x,y,r*.32);
     }
     c.globalAlpha=1;
   };
 });
 return {setMode,get mode(){return mode},
   frame(dt,t,day,n){step(dt,t,day);details(dt,t,day,n);for(const draw of tracks)draw(t)},
   turn(d){angle+=d;spin=clamp(d*5,-4,4);user+=d},
   move(x,y){pan=x;pitch=y},
   shake(){dust=1.55;spin+=1.48},
   touch(x,y){
     if(calm)return;
     pointerX=(x-.5)*960;pointerY=(y-.5)*960;field=1;
     if(x<0||y<0||x>1||y>1)return;
     for(let j=0;j<3;j++)trail.push({x:x*960,y:y*960,life:1,r:4+9*rnd(),u:jitter()*115,v:jitter()*180+48,h:j?0:2});
     if(trail.length>150)trail.splice(0,trail.length-150);
   },
   zoomBy(d){zoom=clamp(zoom+d,.84,1.15)},
   reset(){zoom=1;user=0;field=0}
 };
})();

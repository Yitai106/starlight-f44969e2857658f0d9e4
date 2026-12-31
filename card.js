
'use strict';
const $=id=>document.getElementById(id);
const data={"intro":"有些话想对你说","photos":[{"src":"frame-01.jpg","caption":"随手一拍都这么好看"},{"src":"frame-02.jpg","caption":"戴着头盔的你 可爱得有点犯规"},{"src":"frame-03.jpg","caption":"平凡的日子 因为有你 也变得格外浪漫"},{"src":"frame-04.jpg","caption":"以后还想陪你一起看更多live"},{"src":"frame-05.jpg","caption":"最喜欢你笑起来的样子 比阳光还暖"},{"src":"frame-06.jpg","caption":"愿你永远漂亮 自信 做闪闪发光的自己"},{"src":"frame-07.jpg","caption":"2027 愿我的花花岁岁平安 日日欢喜"}],"main":"portrait.jpg","title":"新年快乐 花花","wishes":["希望我们多一点快乐 少一点烦恼","其他的事那就按你说的吧"],"music":"music-lite.mp3"};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=/Android|iPhone|iPad|MicroMessenger/i.test(navigator.userAgent)||matchMedia('(pointer: coarse)').matches;
const film=$('film'),opening=$('opening'),ending=$('ending'),land=$('land'),start=$('start'),replay=$('replay');
const portrait=$('portrait'),wishes=$('wishes'),intro=$('intro'),sky=$('sky'),ctx=sky.getContext('2d');
const clamp=x=>Math.max(0,Math.min(x,1));
function ease(x){x=clamp(x);return x*x*(3-2*x)}
const audio=new Audio();
audio.loop=true;
audio.preload='auto';
let audioBlob=null;
const audioReady=new Promise(resolve=>{
  let finished=false;
  const finish=(src)=>{
    if(finished)return;
    finished=true;
    clearTimeout(timer);
    audio.src=src;
    audio.load();
    resolve();
  };
  const timer=setTimeout(()=>finish(data.music),16000);
  if(typeof fetch!=='function'){finish(data.music);return;}
  fetch(data.music,{credentials:'same-origin'}).then(r=>{
    if(!r.ok)throw Error('audio');
    return r.blob();
  }).then(blob=>{
    if(finished)return;
    if(!blob.size)throw Error('empty audio');
    audioBlob=URL.createObjectURL(blob);
    finish(audioBlob);
  }).catch(()=>finish(data.music));
});
let startedAudio=false;
audio.addEventListener('error',()=>{
  if(audioBlob&&audio.src===audioBlob){
    audio.src=data.music;
    if(startedAudio)audio.play().catch(()=>{});
  }
});
intro.textContent=data.intro;
document.title='刘花花';
$('heading').setAttribute('aria-label','2027，'+data.intro);

const lines=[data.title,...data.wishes].map((text,i)=>{
  const el=document.createElement(i?'p':'h2');
  el.textContent=text;
  wishes.append(el);
  return el;
});
let width,height,stars=[],started=null,previous=0,lastRender=-100,clock=0,isFinal=false;
const fireflies=Array.from({length:24},()=>[Math.random(),Math.random(),Math.random()*6.28,Math.random()]);
function fit(){
  intro.style.fontSize='';
  if(intro.scrollWidth>width*.91)intro.style.fontSize=parseFloat(getComputedStyle(intro).fontSize)*width*.91/intro.scrollWidth+'px';
  portrait.style.maxHeight='';
  lines.forEach(line=>line.style.fontSize='');
  const space=height-parseFloat(getComputedStyle(ending).paddingTop)-parseFloat(getComputedStyle(ending).paddingBottom)-replay.offsetHeight-height*.07;
  const limit=space-height*.24;
  if(wishes.offsetHeight>limit){
    const ratio=Math.max(.64,limit/wishes.offsetHeight);
    lines.forEach(line=>line.style.fontSize=parseFloat(getComputedStyle(line).fontSize)*ratio+'px');
  }
  portrait.style.maxHeight=Math.max(34,Math.min(parseFloat(getComputedStyle(portrait).maxHeight),space-wishes.offsetHeight))+'px';
}
function resize(){
  width=innerWidth;height=innerHeight;
  document.documentElement.style.setProperty('--m',height*.01+'px');
  const dpr=Math.min(devicePixelRatio||1,mobile?1:2,Math.sqrt(2500000/(width*height)));
  sky.width=width*dpr;sky.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  stars=Array.from({length:Math.min(220,Math.round(width*height/7100)+38)},(_,i)=>[
    Math.random()*width,Math.random()*height*.675,Math.random()*6.28,Math.random()*.9+.42,
    i%13===0?1.2:Math.random()*.72+.22
  ]);
  fit();
}
resize();
addEventListener('resize',resize);
portrait.onload=fit;
if(document.fonts)document.fonts.ready.then(fit);

function light(color){
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32);
  for(const [r,a] of [[0,1],[.09,.82],[.25,.37],[.6,.1],[1,0]])grad.addColorStop(r,'rgba('+color+','+a+')');
  g.fillStyle=grad;g.fillRect(0,0,64,64);
  return c;
}
const honey=light('255,185,87'),pale=light('190,218,255'),rose=light('255,141,133');
function glow(img,x,y,r){ctx.drawImage(img,x-r,y-r,r*2,r*2)}
function meteor(t,x,y){
  if(t<0||t>2.15||reduced)return;
  const p=t/2.15,len=Math.min(width*.31,295),dx=len*(1.9*p-.2);
  ctx.save();
  ctx.translate(width*x-dx,height*y+dx*.42);
  ctx.rotate(-.398);
  ctx.globalAlpha=Math.sin(p*Math.PI)*.86;
  const tail=len*(.4+.6*Math.sin(Math.PI*p));
  const grad=ctx.createLinearGradient(0,0,tail,0);
  grad.addColorStop(0,'#fff5d9');grad.addColorStop(.22,'#ffeacba1');grad.addColorStop(1,'#c3dfff00');
  ctx.fillStyle=grad;
  ctx.beginPath();ctx.moveTo(0,-.85);ctx.lineTo(tail,0);ctx.lineTo(0,.85);ctx.fill();
  glow(pale,0,0,11);glow(honey,0,0,5);
  ctx.fillStyle='#fff';ctx.fillRect(-1.2,-1.1,2.4,2.2);
  ctx.restore();
}
function night(t){
  ctx.clearRect(0,0,width,height);
  ctx.globalCompositeOperation='lighter';
  for(const [x,y,phase,speed,r] of stars){
    const center=started===null&&Math.abs(x-width*.5)<Math.min(width*.4,height*.25)&&y>height*.21&&y<height*.606;
    if(center&&r>1)continue;
    const lum=(.48+.38*Math.sin(t*speed+phase))*(center?.49:1);
    ctx.globalAlpha=lum;
    ctx.fillStyle=phase>4?'#ffdda2':'#d5e5ff';
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    if(r>1){
      glow(phase>4?honey:pale,x,y,8);
      ctx.globalAlpha=lum*.45;
      ctx.fillRect(x-.4,y-4,.8,8);ctx.fillRect(x-3,y-.4,6,.8);
    }
  }
  ctx.globalAlpha=1;
  meteor(t%14-.35,.79,.065);
  meteor(t%14-7.6,.48,.045);
  for(const [u,v,q,s] of fireflies){
    const x=width*u+Math.sin(t*.32+q)*13,y=height*(.78+v*.21)+Math.sin(t*.34+q*3)*12;
    if(!isFinal&&Math.abs(x-width*.5)<Math.min(width*.135,height*.103))continue;
    ctx.globalAlpha=(.47+.37*Math.sin(q+t*.82))*(.54+s*.45);
    glow(honey,x,y,3+s*9);
  }
  ctx.globalAlpha=1;
}

const palettes=[['#ffcc77','#fff0bc',honey],['#ff9d99','#ffe4c0',rose],['#aecfff','#fff2db',pale]];
const bursts=[
  [.98,.28,.27,.228,0],[1.61,.732,.23,.206,1],[2.2,.54,.16,.145,0],
  [3.02,.115,.295,.146,2],[3.53,.86,.267,.155,0],[4.61,.645,.15,.148,2],
  [5.24,.24,.19,.19,0],[6.54,.875,.24,.138,1],[7.32,.11,.26,.157,0],
  [8.25,.79,.20,.175,0],[8.88,.26,.205,.15,1]
].map(([when,x,y,size,palette])=>{
  const n=Math.ceil(size*(mobile?255:645));
  const sparks=Array.from({length:n},(_,i)=>{
    const a=Math.PI*2*(i+Math.random()*.7)/n;
    const v=(i%3===0?.18+Math.random()*.55:i%3===1?.72+Math.random()*.22:.99)*(.83+Math.random()*.25);
    return [Math.cos(a)*v,Math.sin(a)*v,1.45+Math.random()*1.28,Math.random()*12,i%3===0];
  });
  return {when,x,y,size,colors:palettes[palette],sparks};
});
function fireworks(time){
  const unit=Math.min(height*1.09,width*1.3);
  for(const b of bursts){
    const t=time-b.when;
    if(t<-.97||t>2.8)continue;
    const x=b.x*width,y=height*b.y,r=b.size*unit,[a,c,img]=b.colors;
    if(t<0){
      if(reduced)continue;
      for(let i=0;i<24;i++){
        const p=-t+i*.005;
        ctx.globalAlpha=(1-i/24)*clamp((1-p)*6)*(b.when>3?.49:.92);
        const dx=x+r*.33*p*(b.x>.5?1:-1),dy=y+(height*.74-y)*(.56*p+.44*p*p);
        if(i===0)glow(img,dx,dy,12);
        ctx.fillStyle=c;ctx.fillRect(dx,dy,1.4,2.2);
      }
      continue;
    }
    ctx.globalAlpha=.24*Math.exp(-2.6*t);
    glow(img,x,y,r*1.6);
    ctx.globalAlpha=.85*Math.exp(-6*t);
    glow(img,x,y,r*.42);
    const dist=r*(1-Math.exp(-2.05*t)),gravity=r*.094*t*t;
    const trails=Array.from({length:5},(_,i)=>Array.from({length:7},(_,j)=>{
      const u=Math.max(0,t-(.205+.48*t)*(j/6)*(.72+.142*i));
      return [r*(1-Math.exp(-2.05*u)),r*.094*u*u];
    }));
    for(const [vx,vy,life,phase,inner] of b.sparks){
      if(t>life)continue;
      const alpha=clamp((life-t)*1.3)*(.83+.17*Math.sin(t*11+phase));
      const px=x+vx*dist,py=y+vy*dist+gravity;
      ctx.globalAlpha=alpha;
      ctx.fillStyle=c;
      ctx.fillRect(px-.68,py-.68,1.36,1.36);
      if(!inner&&!mobile)glow(img,px,py,4.2);
      ctx.strokeStyle=inner?c:a;
      const trail=trails[Math.floor(phase/2.4)];
      let sx=px,sy=py;
      for(let j=1;j<=6;j++){
        const [d,drop]=trail[j];
        const nx=x+vx*d,ny=y+vy*d+drop;
        ctx.globalAlpha=alpha*(1-j/7)*.95;
        ctx.lineWidth=(inner?.89:1.43)*(1-j*.093);
        ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(nx,ny);ctx.stroke();
        if(j>2&&phase>4){
          ctx.globalAlpha=alpha*(.46+.44*Math.sin(phase*j+t*17));
          ctx.fillRect(nx+Math.sin(phase*j)*j*.76,ny+(t+.4)*j*.82,1.45,1.45);
        }
        sx=nx;sy=ny;
      }
    }
  }
  ctx.globalAlpha=1;
}

let endTime=0;
const scenes=data.photos.map(({src,caption},i)=>{
  const at=endTime,hold=7;
  endTime+=hold;
  return {at,hold,src,caption,i};
});
const blend=1.65;
// Each shot carries its own light through the existing dissolve.
const tints=['255,197,149','149,209,255','219,206,248','255,154,128','255,177,154','255,206,147','245,188,204'];
const specks=Array.from({length:360},(_,i)=>{
  const f=k=>Math.abs(Math.sin((i+1)*k)*43758.5453)%1;
  return [f(17),f(35),f(87),f(61),f(98)*6.283];
});
function prepareLight(scene){
  const {frame,photo}=scene.dom;
  const tint=tints[scene.i%tints.length];
  frame.style.setProperty('--tint',tint);
  if(mobile){return;}
  const canvas=document.createElement('canvas');
  canvas.className='starlight layer';
  canvas.setAttribute('aria-hidden','true');
  photo.before(canvas);
  scene.dom.light={g:canvas.getContext('2d'),hue:light(tint),last:-1};
}
function lightShot(s,age,p,dir){
  const {photo,caption,light:fx}=s.dom;
  if(!fx)return;
  const {g,hue}=fx;
  if(!photo.naturalWidth)return;
  if(fx.w!==width||fx.h!==height){
    const density=Math.min(2,devicePixelRatio||1,Math.sqrt(1450000/(width*height)));
    g.canvas.width=width*density;g.canvas.height=height*density;
    g.setTransform(density,0,0,density,0,0);
    g.globalCompositeOperation='lighter';
    fx.w=width;fx.h=height;fx.last=-1;
    fx.pw=photo.offsetWidth;fx.ph=photo.offsetHeight;fx.py=photo.offsetTop;
    fx.cy=caption.offsetTop;fx.ch=caption.offsetHeight;
  }
  const t=reduced?0:age;
  if(t-fx.last<1/32)return;
  fx.last=t;
  g.clearRect(0,0,width,height);
  const scale=reduced?1:s.i%3===1?1-.072*p:.926+.074*p;
  const left=(width-fx.pw*scale)*.5+(reduced?0:dir*(p-.5)*.023*fx.pw);
  const top=fx.py+(1-scale)*fx.ph*.5, bottom=top+scale*fx.ph, right=left+fx.pw*scale;
  const band=Math.max(0,top-6);
  function mist(img,x,y,rx,ry,a){
    g.globalAlpha=a;
    g.drawImage(img,x-rx,y-ry,rx*2,ry*2);
  }
  function star(img,x,y,r,a,ray){
    mist(img,x,y,6*r,6*r,a*.78);
    g.globalAlpha=a;g.fillStyle='#fff4d6';
    g.beginPath();g.arc(x,y,r*.76,0,6.284);g.fill();
    if(ray){
      g.globalAlpha=a*.64;
      g.beginPath();g.moveTo(x-4*r,y);g.lineTo(x-.45*r,y-.46*r);
      g.lineTo(x,y-5*r);g.lineTo(x+.45*r,y-.46*r);
      g.lineTo(x+4*r,y);g.lineTo(x+.45*r,y+.46*r);
      g.lineTo(x,y+5*r);g.lineTo(x-.45*r,y+.46*r);
      g.closePath();g.fill();
    }
  }
  if(band>12){
    g.save();g.beginPath();g.rect(0,0,width,band);g.clip();
    const depth=clamp(band/120);
    const flow=(s.at+t)*.19;
    mist(hue,width*(.43+.28*Math.sin(flow)),band*.54,width*.74,band*.8,.10);
    const n=Math.min(343,Math.round(width*band/650+42));
    for(let i=0;i<n;i++){
      const [u,v,z,k,q]=specks[i];
      const x=(u+(s.at+t)*(.003+.007*k))%1;
      const path=.46+.16*Math.sin(x*5+flow)+.07*Math.cos(x*10-flow);
      const y=band*(i%3?path+(z+v-1)*.32:v)+Math.sin(q+flow*1.6)*4;
      const pulse=.56+.44*Math.sin(t*(.58+z)+q);
      const fade=clamp(Math.min(y,band-y)/10)*(.27+.62*pulse);
      if(i%9===0)star(i%18?honey:hue,x*width,y,(.76+.64*z)*(.69+.31*depth),fade,i%27===0);
      else if(i%7===0)mist(hue,x*width,y,4+k*9,4+k*9,fade*.42);
      else{
        g.globalAlpha=fade*(.47+.4*k);g.fillStyle=i%2?'#ffe2a8':'#e1efff';
        const r=.62+k*.96;
        g.fillRect(x*width,y,r,r);
      }
    }
    const m=(t-1.52)/1.92;
    if(s.i%3===0&&m>0&&m<1){
      const span=Math.min(width*.57,420),drop=Math.min(span*.38,band*.56);
      const x=width*(s.i===3?.74:.85)-m*span,y=band*.22+drop*m;
      const a=Math.sin(m*Math.PI)*.82;
      g.translate(x,y);g.rotate(-Math.atan2(drop,span));
      const len=span*(.18+.42*a);
      const tail=g.createLinearGradient(0,0,len,0);
      tail.addColorStop(0,'#fff5df');tail.addColorStop(.25,'#ffe3bf9e');tail.addColorStop(1,'#fff9ed00');
      g.globalAlpha=a;g.fillStyle=tail;
      g.beginPath();g.moveTo(0,-.85);g.lineTo(len,0);g.lineTo(0,.85);g.fill();
      mist(hue,0,0,14,14,a);star(honey,0,0,1.45,a,false);
    }
    g.restore();
  }
  // Light grazing the outside of the frame.
  const length=right-left;
  for(let i=0;i<2;i++){
    const x=left+length*(i?.76:.24)+length*.16*Math.sin(t*.52+s.i+i*3.14);
    const y=i?bottom:top;
    mist(hue,x,y,length*.48,38,.28);
    mist(honey,x,y,length*.29,4,.47);
    mist(hue,x,y,length*.38,1.55,.86);
  }
  if(!fx.ch)return;
  const y=fx.cy,foot=y+fx.ch,space=height-foot;
  const reveal=reduced?1:ease((age-.72)/1.36);
  const radius=Math.min(width*.69,440);
  mist(honey,width*.5,y+fx.ch*.51,radius,Math.min(120,fx.ch*1.68),.16*reveal);
  mist(hue,width*.5,y,radius*.75,25,.13*reveal);
  star(honey,width*.5,y,1.25,(.68+.26*Math.sin(t*1.57))*reveal,true);
  const extent=Math.min(width*.42,365),now=reduced?0:t+s.at;
  const count=18+Math.min(38,Math.floor(space*.17));
  for(let i=0;i<count;i++){
    const [u,v,z,k,q]=specks[359-i];
    const upper=i<12;
    if(!upper&&space<14)continue;
    const drift=Math.sin(now*.47+q);
    const x=width*.5+((i*.618+u*.13)%1-.5)*extent*2+drift*10;
    const sy=upper?y-4-(y-bottom-10)*v*.56:foot+10+v*(space-10)*.88+drift*5;
    const a=(.34+.3*Math.sin(q+now*(.78+k)))*reveal;
    if(!upper&&i%5===0)mist(hue,x,sy,9+z*8,9+z*8,a*.48);
    else star(i%3?honey:hue,x,sy,.49+.65*k,a,i%7===0);
  }
}
const finalPhoto={src:data.main};
function preload(i){
  const s=i===scenes.length?finalPhoto:scenes[i];
  if(!s||s.loading)return s&&s.loading;
  const original=s.src;
  s.loading=new Promise(resolve=>{
    let attempts=0,done=false;
    function load(){
      if(done)return;
      const img=new Image();
      let settled=false;
      const finish=(ok)=>{
        if(settled||done)return;
        settled=true;
        clearTimeout(timer);
        img.onload=img.onerror=null;
        if(ok&&img.naturalWidth){
          done=true;s.asset=img;s.src=img.src;
          if(s===finalPhoto)portrait.src=s.src;
          resolve(true);
        }else if(attempts<2){
          setTimeout(load,250);
        }else{
          done=true;s.failed=true;resolve(false);
        }
      };
      attempts++;
      img.onload=()=>finish(true);
      img.onerror=()=>finish(false);
      const timer=setTimeout(()=>finish(false),attempts===1?9000:8000);
      img.src=original+(attempts>1?'?r='+Date.now():'');
    }
    load();
  });
  return s.loading;
}
const assetsReady=Promise.all([...scenes,finalPhoto].map((_,i)=>preload(i)));
function prepare(scene){
  preload(scene.i+1);
  const frame=document.createElement('figure');
  frame.className='layer shot';
  frame.innerHTML='<img class="wash" alt=""><div class="layer veil"></div><img class="still" alt=""><div class="leak"></div><figcaption class="subtitle"></figcaption>';
  const [wash,,photo,leak,caption]=frame.children;
  if(scene.asset){
    wash.src=photo.src=scene.src;
  }else{
    wash.style.display=photo.style.display='none';
  }
  if(mobile){wash.style.filter='blur(12px) saturate(1.05)';wash.style.willChange='auto';photo.style.willChange='auto';}
  photo.alt='回忆 '+(scene.i+1);
  caption.textContent=scene.caption;
  film.append(frame);
  scene.dom={frame,wash,photo,leak,caption};
  prepareLight(scene);
}
function memories(t){
  film.style.opacity=ease(t/blend)*(1-ease((t-endTime)/blend));
  for(const s of scenes){
    const a=t-s.at,duration=s.hold+blend;
    if(a< -2||a>duration){
      if(s.dom){const fx=s.dom.light;if(fx){fx.g.canvas.width=1;fx.g.canvas.height=1;}s.dom.frame.remove();s.dom=null}
      continue;
    }
    if(!s.asset&&!s.failed)continue;
    if(!s.dom)prepare(s);
    if(a<0)continue;
    const {frame,wash,photo,leak,caption}=s.dom;
    const p=clamp(a/duration),dir=s.i%2?1:-1;
    const enter=ease(a/blend),exit=ease((a-s.hold)/blend);
    frame.style.opacity=(s.i?enter:1)*(s.i===scenes.length-1?1:1-exit*.8);
    caption.style.opacity=ease((a-1.02)/1.16)*(1-ease((a-s.hold+.29)/.84));
    lightShot(s,a,p,dir);
    if(reduced)continue;
    const scale=s.i%3===1?1-.072*p:.926+.074*p;
    photo.style.transform='translate3d('+dir*(p-.5)*2.3+'%,0,0) scale('+scale+')';
    photo.style.filter=!mobile&&enter<1?'blur('+(1-enter)*5+'px)':'none';
    wash.style.transform='translate3d('+(dir*(.5-p)*8)+'%,0,0) scale('+(1.1-.09*p)+')';
    leak.style.transform='translate3d('+(dir*(.5-p)*34)+'%,0,0)';
    leak.style.opacity=.14+.24*Math.sin(p*Math.PI)+exit*.4;
    caption.style.transform='translateY('+((1-ease((a-.9)/1.55))*8)+'px)';
  }
}
const recollection=$('recollection');
const passages=recollection.querySelectorAll('p');
const passageTimes=[0,3.85,9.65,12.05,16];
const chapterDuration=passageTimes[passages.length];
function showRecollection(t){
  if(t>=chapterDuration){recollection.style.visibility='hidden';return}
  recollection.style.visibility='visible';
  recollection.style.opacity=ease((t+.48)/.96)*(1-ease((t-chapterDuration+.68)/.68));
  passages.forEach((p,i)=>{
    const enter=ease((t-passageTimes[i]+.08)/.55);
    const exit=i===passages.length-1?0:ease((t-passageTimes[i+1]+.48)/.48);
    p.style.opacity=enter*(1-exit);
    if(!reduced)p.style.transform='translateY(calc(-50% + '+(1-enter)*6+'px))';
  });
}
function finale(t){
  if(!isFinal){isFinal=true;ending.style.visibility='visible';fit()}
  const moveAt=2.25+lines.length*1.22;
  const move=ease((t-moveAt)/2.15);
  if(replay.classList.contains('ready')&&t>12)return;
  if(t<12)fireworks(t);
  if(t>1.7&&!land.classList.contains('dim')){
    land.classList.add('dim');land.style.opacity='.56';
  }
  const distance=(portrait.offsetHeight+height*.041)/2;
  sky.style.opacity=String(1-.34*ease((t-2.2)/1.5));
  wishes.style.transform='translateY('+((move-1)*distance)+'px)';
  lines.forEach((line,i)=>{
    const k=ease((t-2.1-i*1.22)/1.4);
    line.style.opacity=k;
    if(!reduced)line.style.transform='translateY('+((1-k)*11)+'px)';
  });
  portrait.style.opacity=ease((t-moveAt-.52)/1.84);
  if(!reduced)portrait.style.transform='scale('+(.93+.07*move)+')';
  if(t>=moveAt+2.48&&!replay.classList.contains('ready'))replay.classList.add('ready');
}
async function play(){
  if(!audio.src)audio.src=data.music;
  if(audio.readyState)audio.currentTime=0;
  startedAudio=true;
  audio.play().catch(()=>{});
  start.disabled=true;

  started=clock;
  opening.classList.add('gone');
  replay.classList.remove('ready');
  ending.style.visibility='hidden';
  land.style.opacity='1';land.classList.remove('dim');
  isFinal=false;
  sky.style.opacity='1';
  film.style.display='block';
  memories(0);
}
start.disabled=true;
$('startLabel').textContent='画面准备中…';
Promise.all([assetsReady,audioReady]).then(()=>{
  start.disabled=false;
  $('startLabel').textContent='开启新年祝福';
  if(!finalPhoto.asset)portrait.style.display='none';
});
start.onclick=replay.onclick=play;
document.addEventListener('visibilitychange',()=>{
  previous=0;
  if(audio.src&&!audio.ended){
    if(document.hidden)audio.pause();else audio.play().catch(()=>{});
  }
});
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden)return;
  if(previous)clock+=(now-previous)/1000;
  previous=now;
  let elapsed=started===null?-1:clock-started;
  const afterPhotos=elapsed-endTime;
  const chapterTime=afterPhotos-blend;
  const finalTime=chapterTime-chapterDuration;
  const active=elapsed>=0&&finalTime<Math.max(12,5+lines.length*1.22);
  if(clock-lastRender<1/(mobile?24:(active?65:31)))return;
  lastRender=clock;
  if(mobile||elapsed<blend||afterPhotos>=0)night(reduced?0:clock);
  if(elapsed<0)return;
  if(elapsed>=blend&&!opening.hidden)opening.hidden=true;
  if(afterPhotos<=blend)memories(elapsed);
  else if(film.style.display!=='none'){
    film.style.display='none';film.replaceChildren();scenes.forEach(s=>s.dom=null);
  }
  if(afterPhotos>=0&&!isFinal)showRecollection(chapterTime);
  if(finalTime>=0)finale(finalTime);
}
requestAnimationFrame(frame);


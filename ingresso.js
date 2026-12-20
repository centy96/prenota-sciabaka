/* Due pesci risalgono il bordo di una goccia. Il marchio si posa sopra il modulo. */
(() => {
  'use strict';
  const root = document.documentElement;
  const layer = document.getElementById('ingresso');
  if (!layer || !root.classList.contains('apertura')) return;
  const finish = window.fineApertura;
  const logo = layer.querySelector('.firma');
  const paper = layer.querySelector('#carta');
  const sheet = layer.querySelector('#pesci');
  const stage = layer.querySelector('canvas');
  const tau = Math.PI * 2;
  const clamp = t => Math.max(0, Math.min(1,t));
  const ease = t => { t = clamp(t); return t*t*(3-2*t); };
  const make = (w,h) => {
    const c = document.createElement('canvas');
    c.width=w; c.height=h;
    return c;
  };

  // Cerchi irregolari sovrapposti, con la grana dello stesso acquerello della home.
  function ripple() {
    const c=make(800,800), pen=c.getContext('2d');
    pen.translate(400,400);
    let seed=971;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    function arc(radius, thickness, alpha, phase, sweep, color) {
      pen.beginPath();
      for (let i=0;i<=420;i++) {
        const a=phase+i*sweep/420;
        const edge=4*Math.sin(a*3+1)+2.5*Math.sin(7*a)+1.4*Math.cos(21*a)+1.7*Math.sin(a*53);
        const r=radius+edge+random()*3;
        pen.lineTo(Math.cos(a)*r,Math.sin(a)*r);
      }
      pen.lineWidth=thickness;
      pen.globalAlpha=alpha;
      pen.strokeStyle=color;
      pen.stroke();
    }
    for (let i=0;i<38;i++) {
      const t=random();
      arc(230+55*t,5+random()*19,.028,random()*tau,1+2*random(),'#4b8db9');
    }
    for(let i=0;i<25;i++){
      const radius=[195,224,276,305,337][i%5]+random()*4;
      arc(radius,1+random()*4,.065+random()*.09,random()*tau,.7+random()*2.2,'#326da1');
    }
    pen.globalCompositeOperation='source-atop';
    pen.globalAlpha=.72;
    pen.drawImage(paper,-410,-560,820,1245);
    pen.globalCompositeOperation='source-over';
    for(let i=0;i<490;i++) {
      const a=random()*tau, r=270+(random()-.5)*122;
      pen.fillStyle='#336fa0';
      pen.globalAlpha=.04+random()*.22;
      pen.beginPath();
      pen.arc(Math.cos(a)*r,Math.sin(a)*r,.4+random()**3*3,0,tau);
      pen.fill();
    }
    return c;
  }

  // Isola due profili del banco, con il muso in alto e la coda lungo l'asse Y.
  function fish(x,y,tx,ty,outline) {
    const length=Math.hypot(tx-x,ty-y);
    const profile=make(230,Math.ceil(length+68));
    const pen=profile.getContext('2d');
    pen.translate(115,34);
    pen.rotate(Math.atan2(tx-x,ty-y));
    pen.translate(-x,-y);
    pen.beginPath();
    for(let i=0;i<outline.length;i+=2)pen.lineTo(outline[i],outline[i+1]);
    pen.closePath();pen.clip();
    pen.drawImage(sheet,0,0);
    const skin=make(profile.width,profile.height), bend=skin.getContext('2d');
    return (ctx,angle,radius,scale,time,phase) => {
      bend.clearRect(0,0,skin.width,skin.height);
      for(let y=0;y<skin.height;y+=3){
        const d=clamp((y-34)/length);
        const x=d*d*length*.16*Math.sin(phase+time*8-d*4.6);
        bend.drawImage(profile,0,y,230,3,x,y,230,3);
      }
      ctx.save();
      ctx.rotate(angle);
      ctx.translate(radius,0);
      ctx.rotate(Math.PI-.24+Math.sin(phase+time*6)*.055);
      ctx.scale(scale/length,scale/length);
      ctx.drawImage(skin,-115,-34);
      ctx.restore();
    };
  }

  async function begin() {
    await Promise.all([logo.decode(),paper.decode(),sheet.decode()]);
    if(!root.classList.contains('apertura'))return;
    const first=fish(209,278,116,428,[97,252,238,252,236,362,202,391,166,441,95,444]);
    const second=fish(257,905,170,1065,[206,876,291,874,337,963,288,1001,154,1094,141,1076,205,979]);
    const ring=ripple();
    const w=layer.clientWidth,h=layer.clientHeight;
    const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(1800000/(w*h)));
    stage.width=Math.round(w*dpr); stage.height=Math.round(h*dpr);
    const ctx=stage.getContext('2d');
    ctx.scale(dpr,dpr);
    ctx.translate(w/2,h/2);
    ctx.globalCompositeOperation='multiply';
    const radius=Math.min(w*.333,h*.32,226);
    const from=logo.getBoundingClientRect();
    const to=document.querySelector('.home img').getBoundingClientRect();
    const dx=to.x+to.width/2-from.x-from.width/2;
    const dy=to.y+to.height/2-from.y-from.height/2;
    const ratio=to.width/from.width;
    const start=performance.now();
    try {sessionStorage.setItem('sciabaka:prenota:aperta','1');} catch {}
    function draw(now) {
      if(!root.classList.contains('apertura'))return;
      const t=(now-start)/1000;
      if(t>=1.89)return finish();
      const bloom=ease(t/.48), open=ease((t-.68)/1.02);
      const lift=ease((t-.535)/.675);
      const r=radius*(.86+.14*bloom+.12*t)+open*Math.hypot(w,h)*.47;
      const a=-1.85+1.48*t+.49*open;
      ctx.clearRect(-w/2,-h/2,w,h);
      ctx.save();
      ctx.rotate(.21*t);
      const area=r*1.52;
      ctx.globalAlpha=(.36+.64*bloom)*(1-ease((t-.72)/.86));
      ctx.drawImage(ring,-area,-area,area*2,area*2);
      ctx.restore();
      ctx.globalAlpha=ease(t/.2)*(1-ease((t-.8)/.72));
      first(ctx,a,r,radius*.61,t,0);
      second(ctx,a+Math.PI,r*.95,radius*.54,t,1.9);
      logo.style.transform='translate3d('+dx*lift+'px,'+dy*lift+'px,0) scale('+(1+(ratio-1)*lift)+')';
      if(t>=1.12)root.classList.add('affiora');
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }
  begin().catch(finish);
})();

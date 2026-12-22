/* The skyline and the court are drawn once. Only moving objects repaint. */
function makeCourt(canvas){
  const ctx=canvas.getContext('2d'), base=document.createElement('canvas');
  const W=base.width=1600,H=base.height=688;
  let c=base.getContext('2d');
  const cyan='#4dfcee',pink='#ff427c',random=Arena.rng(1634),tau=Math.PI*2;
  const point=(x,y)=>[800+(x-10)*(61+y*.44),174+y*19.2];
  function gradient(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function path(points,color,width=0,glow=0){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.shadowBlur=glow;c.shadowColor=typeof color==='string'?color:'transparent';
    if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}else{c.closePath();c.fillStyle=color;c.fill()}
    c.shadowBlur=0;
  }
  function dot(x,y,r,color,ry=r){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);c.fill();
  }
  function halo(x,y,r,color,ry=r){
    c.save();c.translate(x,y);c.scale(1,ry/r);
    const g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');dot(0,0,r,g);c.restore();
  }
  rect(0,0,W,H,'#080c22');
  rect(0,0,W,181,gradient(0,180,'#070e29','#352070','#dd5483','#ffad73'));
  halo(800,120,450,'#ff766dba',180);
  for(let i=0;i<280;i++)dot(random()*W,random()*135,random()*1.5,'#ffe5faab');
  c.save();c.beginPath();c.arc(800,116,96,0,tau);c.clip();
  rect(702,18,196,179,gradient(18,175,'#fff6a4','#ffab53','#ff3068'));
  for(let j=0;j<9;j++)rect(700,76+j*11,200,1+j*.8,'#983774');
  c.restore();
  for(let layer=0;layer<3;layer++){
    let pts=[[0,180]];
    for(let x=0;x<1650;x+=34)pts.push([x,124+layer*18-Math.abs(x-800)*.075-random()*35+Math.sin(x/50)*13]);
    path([...pts,[1650,190]],['#542674','#331e65','#191741'][layer]);
  }
  for(let side of [-1,1]){
    const color=side===-1?cyan:pink;
    for(let i=0;i<75;i++){
      let u=random(),x=800+side*(101+u*709),w=9+random()*39,y=155-(.2+random())*(15+u*128);
      rect(x-w/2,y,w,190-y,'#10112c');rect(x-w/2,y,w,2,color+'80');
      if(i%3===0){rect(x,y-18,2,18,'#131436');dot(x,y-18,2,pink)}
      for(let r=y+6;r<168;r+=7)for(let h=x-w/2+3;h<x+w/2-3;h+=6)if(random()<.32)rect(h,r,3,2,random()<.6?color+'99':'#ffc69e99');
    }
    for(let i=0;i<11;i++){
      const x=800+side*(80+i*73);
      rect(x,147,46,6,color);halo(x+23,149,56,color+'66',22);
    }
  }
  rect(0,160,W,H-160,gradient(160,H,'#171838','#08091b','#14132c'));
  const floor=[point(-.4,-.35),point(20.4,-.35),point(20.4,24.4),point(-.4,24.4)];
  path(floor,gradient(160,645,'#241b47','#101531','#0b1129'));
  c.save();c.clip();
  halo(800,166,590,'#ff558131',320);
  for(let x=-1;x<22;x++)path([point(x,-1),point(x,25)],'#776fbd29',1.5);
  for(let y=0;y<=24;y+=2)path([point(-1,y),point(21,y)],'#7974ce36',1.5);
  for(let i=0;i<150;i++){
    const x=800+(random()-.5)*240,y=170+random()*175;
    rect(x,y,random()*38,1.2,'#ff977518');
  }
  for(let side of [0,1]){
    const color=side?pink:cyan;
    halo(side?1500:100,410,495,color+'30',430);
    for(let x of [2,18])path([point(x,0),point(x,24)],'#999aea33',2);
    for(let j=0;j<4;j++){
      const x=side?1320+j*24:280-j*24,d=side?-1:1;
      path([[x,376],[x+d*15,404],[x,432]],color+'41',5);
    }
  }
  c.setLineDash([10,12]);path([point(10,0),point(10,24)],'#c4baf880',3);c.setLineDash([]);
  for(let r of [107,120]){
    c.beginPath();c.ellipse(800,404,r,r*.72,0,0,tau);
    c.strokeStyle='#a899ff6b';c.lineWidth=2;c.stroke();
  }
  c.restore();
  for(let [y,d] of [[0,-1],[24,1]]){
    const [x,h]=point(0,y);
    rect(x-22,h+(d<0?-15:0),1644-2*x,15,'#282b49');
    for(let i=0;i<20;i++){
      const a=point(i,y)[0],b=point(i+1,y)[0],col=i<10?cyan:pink;
      path([[a+2,h],[b-2,h]],col,4,15);rect(a+5,h+7*d,b-a-10,2,col+'55');
    }
  }
  for(let i=0;i<2;i++){
    const x=i*20,col=i?pink:cyan,d=i?1:-1;
    for(let j=0;j<24;j++){
      const [a,b]=point(x,j);
      path([[a+d*14,b+2],[a+d*21,b+16]],col+'80',4);
    }
    path([point(x,0),point(x,24)],col+'80',2,9);
    for(let j=0;j<8;j++)rect(790+d*(140+j*25),663,17,4,col+'70');
  }
  c.fillStyle='#aaaac8';c.textAlign='center';c.font='italic 900 17px Arial';c.fillText('R A L L Y   /   Z E R O',800,672);
  c=ctx;
  let particles=[],trail=[];
  function burst(x,y,color){
    const [a,b]=point(x,y);
    for(let i=0;i<23;i++)particles.push({x:a,y:b,dx:(Math.random()-.5)*520,dy:(Math.random()-.5)*390,life:.25+Math.random()*.24,color});
  }
  function paddle(x,y,col){
    let [a,b]=point(x,y),k=x?1:-1;
    halo(a,b,135,col+'67',104);
    const ends=[point(x,y-2.5),point(x,y+2.5)];
    c.lineCap='round';
    path(ends.map(([X,Y])=>[X,Y+7]),'#060721',29);
    path(ends,col,25,25);path(ends,'#fff',11,10);
    path(ends.map(([X,Y])=>[X+k*9,Y]),'#172144',4);
    c.lineCap='butt';
  }
  return {
    burst,clear(){trail=[];particles=[]},
    frame(x,y,left,right,dt,mode,time){
      c.drawImage(base,0,0);
      paddle(0,left,cyan);paddle(20,right,pink);
      const [a,b]=point(x,y),col=mode===1?cyan:mode===-1?pink:'#ffca65';
      trail=trail.filter(t=>(t.life-=dt)>0);
      if(mode)trail.push({x:a,y:b,life:.18});
      for(const t of trail){c.globalAlpha=t.life*3;dot(t.x,t.y,75*t.life,col)}
      c.globalAlpha=1;
      halo(a,b,mode?65:80+9*Math.sin(time/300),col+'bc');
      dot(a,b+12,21,'#08081e80',6);dot(a,b,18,col);dot(a,b,13,'#fffff4');
      if(!mode){
        c.strokeStyle='#ffdb80aa';c.lineWidth=3;c.beginPath();
        for(let i=0;i<4;i++){let t=time*.001+i*Math.PI/2;c.moveTo(a+36*Math.cos(t),b+36*Math.sin(t));c.arc(a,b,36,t,t+.85)}
        c.stroke();
      }
      particles=particles.filter(t=>(t.life-=dt)>0);
      for(const t of particles){t.x+=t.dx*dt;t.y+=t.dy*dt;t.dy+=330*dt;c.globalAlpha=Math.min(1,t.life*5);path([[t.x,t.y],[t.x+t.dx*.042,t.y+t.dy*.042]],t.color,3)}
      c.globalAlpha=1;
    }
  };
}

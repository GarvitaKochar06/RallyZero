const fs=require('node:fs'),assert=require('node:assert/strict');
const {move,index,advance,shot,rng,size}=require('./physics');
const q=new Float32Array(size*3), visits=new Uint32Array(size*3);
const seed=71923,rand=rng(seed), episodes=800000;
function best(i){
  const k=i*3;
  return q[k+1]>=q[k] && q[k+1]>=q[k+2] ? 0 : q[k]>q[k+2]?-1:1;
}
function play(random,train,epsilon){
  const s=shot(random);let p=s.p;
  for(;;){
    const i=index(s,p);
    assert(i>=0&&i<size);
    const a=train&&random()<epsilon?Math.floor(random()*3)-1:best(i);
    const k=i*3+a+1;
    p=move(p,a);advance(s);
    const d=Math.abs(s.y-p);
    if(train){
      const j=index(s,p)*3;
      const target=s.t===0?(d<=2?1:-1)-.01*d:
        -.001*d+.965*Math.max(q[j],q[j+1],q[j+2]);
      q[k]+=(target-q[k])*Math.max(.12,1/Math.sqrt(++visits[k]));
    }
    if(!s.t)return d<=2;
  }
}
const history=[],policies=[];
const checkpoints=[0,5000,20000,50000,100000,200000,300000,400000,500000,600000,700000,800000];
const count=5000;
function measure(n){
  const r=rng(9981);let hits=0;
  for(let i=0;i<count;i++)hits+=Number(play(r,false,0));
  history.push({n,hits});
  if([0,20000,200000,episodes].includes(n)){
    const policy=Array.from({length:size},(_,i)=>best(i)+1);
    const packed=Buffer.alloc(size/4);
    policy.forEach((a,i)=>packed[i>>2]|=a<<(2*(i%4)));
    policies.push({n,bytes:packed.toString('base64')});
  }
}
measure(0);
for(let n=1;n<=episodes;n++){
  play(rand,true,.1+.8*(1-n/episodes));
  if(checkpoints.includes(n))measure(n);
}
assert(history.at(-1).hits>history[0].hits);
const result={history,policies,seed,count,episodes,states:size,visited:visits.filter(n=>n>0).length};
fs.writeFileSync(__dirname+'/model.js','window.TRAINING='+JSON.stringify(result)+';\n');
console.table(history);

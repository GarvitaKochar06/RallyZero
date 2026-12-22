const test=require('node:test');
const assert=require('node:assert/strict');
const {shot,move,index,advance,rng,size}=require('./physics');
global.window={};
require('./model');
const data=window.TRAINING;
test('Every state has a unique in-bounds key and a legal next position',()=>{
  const keys=new Set();
  for(let t=1;t<=20;t++)for(let y=0;y<=24;y++)for(const v of [-2,-1,1,2]){
    const s={t,y,v};
    for(let p=2;p<=22;p++)keys.add(index(s,p));
    advance(s);
    assert(s.y>=0&&s.y<=24&&s.t===t-1);
  }
  assert.equal(keys.size,size);
  assert.equal(Math.min(...keys),0);assert.equal(Math.max(...keys),size-1);
  assert.equal(move(2,-1),2);assert.equal(move(22,1),22);
});
for(const policy of data.policies)test('Replay policy '+policy.n,()=>{
  const r=rng(9981),bytes=Buffer.from(policy.bytes,'base64');
  assert.equal(bytes.length*4,size);
  let hits=0;
  for(let i=0;i<data.count;i++){
    const s=shot(r);let p=s.p;
    while(s.t){
      const k=index(s,p),a=((bytes[k>>2]>>(2*(k%4)))&3)-1;
      assert([-1,0,1].includes(a));
      p=move(p,a);advance(s);
    }
    if(Math.abs(s.y-p)<=2)hits++;
  }
  assert.equal(hits,data.history.find(h=>h.n===policy.n).hits);
});

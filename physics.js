/* Shared deterministic physics. One tick moves the disc one court column. */
(function(N) {
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
  function rng(seed) {
    return ()=>{ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; };
  }
  function advance(s){
    s.y+=s.v;
    if(s.y<=0){s.y=-s.y;s.v=Math.abs(s.v)}
    if(s.y>=24){s.y=48-s.y;s.v=-Math.abs(s.v)}
    s.t--;
  }
  function move(p,a){return clamp(p+a,2,22)}
  function index(s,p){return (((s.t-1)*25+s.y)*4+(s.v<0?s.v+2:s.v+1))*21+p-2}
  function shot(rand){
    const v=[-2,-1,1,2][Math.floor(rand()*4)];
    return {t:1+Math.floor(rand()*20),y:Math.floor(rand()*25),v,p:2+Math.floor(rand()*21)}
  }
  Object.assign(N,{clamp,rng,advance,move,index,shot,size:20*25*4*21});
})(typeof module==='object'?module.exports:window.Arena={});

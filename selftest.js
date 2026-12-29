/* Used by the automated app check only (page opened with #selftest): plays a tune through the real listening path */
(async()=>{const log=(k,v)=>console.info('SELFTEST '+k+' '+v);
  try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop());log('mic','ok')}catch(e){log('mic','FAIL '+e.name)}
  try{const p=LIB.find(x=>x.id==='mary');prep(p);const oc=new OfflineAudioContext(1,44100*20,44100),buf=await oc.decodeAudioData(await(await fetch('piano/Ds4.mp3')).arrayBuffer());
    for(const e of p.hands[0])for(const n of e.notes){const b=oc.createBufferSource(),g=oc.createGain(),t=.5+e.b*.55;b.buffer=buf;b.playbackRate.value=2**((n.m-63)/12);g.gain.setValueAtTime(.7,t);g.gain.setTargetAtTime(0,t+e.d*.5,.08);b.connect(g).connect(oc.destination);b.start(t);b.stop(t+e.d*.5+.6)}
    const x=(await oc.startRendering()).getChannelData(0),rs=new Resampler(44100),L=new Listener();for(let i=0;i<x.length;i+=65536)L.add(rs.push(x.subarray(i,i+65536)));
    while(!window.tf)await new Promise(r=>setTimeout(r,200));await loadModel();const t0=performance.now(),ns=await L.analyse(),r=identify(ns,LIB,{});log('engine',tf.getBackend()+' '+Math.round(performance.now()-t0)+'ms');log('piece',r&&r.sure?r.best.p.id+' ok='+r.best.passes[0].c.ok:'FAIL')}catch(e){log('piece','FAIL '+e)}
  log('done','1')})();

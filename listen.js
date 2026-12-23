/* Audio -> notes. Runs Spotify's Basic Pitch model (Apache-2.0) in overlapping 2 s windows, so it can be fed live. */
const SR=22050,WIN=43844,HOP=36164,PAD=3840,FHOP=256;
let modelP=null;
function loadModel(progress=()=>{}){return modelP||=(async()=>{
  const get=async(u,a,b)=>{const r=await fetch(u);if(!r.ok)throw Error(u);progress(b);return r.json()};
  const g=await get('model/graph.json',0,.4),w=await get('model/weights.json',.4,.8);
  const s=atob(w.b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  await tf.ready();
  const m=await tf.loadGraphModel(tf.io.fromMemory({modelTopology:g.modelTopology,signature:g.signature,weightSpecs:g.weightSpecs,weightData:u.buffer}));
  const x=tf.zeros([1,WIN,1]),o=m.execute(x,['Identity_1','Identity_2']);await o[0].data();tf.dispose([x,o]);progress(1);return m})().catch(e=>{modelP=null;throw e})}

/* Streaming windowed-sinc resampler to 22.05 kHz */
class Resampler{constructor(rate){this.r=rate/SR;this.buf=new Float32Array(0);this.pos=0;this.h=Math.ceil(12*Math.max(1,this.r));}
  push(x){const b=new Float32Array(this.buf.length+x.length);b.set(this.buf);b.set(x,this.buf.length);const{r,h}=this,c=.94*Math.min(1,1/r),out=[];let p=this.pos;
    for(;p+h+1<b.length;p+=r){const n=Math.floor(p);let s=0;for(let i=Math.max(0,n-h+1);i<=n+h;i++){const d=i-p,a=Math.PI*d*c,w=.5+.5*Math.cos(Math.PI*d/(h+1));s+=b[i]*(Math.abs(a)<1e-6?1:Math.sin(a)/a)*w}out.push(s*c)}
    const cut=Math.max(0,Math.floor(p)-h-1);this.buf=b.slice(cut);this.pos=p-cut;return Float32Array.from(out)}}

class Listener{
  constructor(){this.a=new Float32Array(SR*30);this.n=0;this.done=[]}
  add(x){if(this.n+x.length>this.a.length){const b=new Float32Array(Math.max(this.a.length*2,this.n+x.length));b.set(this.a.subarray(0,this.n));this.a=b}this.a.set(x,this.n);this.n+=x.length}
  get audio(){return this.a.subarray(0,this.n)}
  async run(w){const m=await loadModel(),s=w*HOP-PAD,x=new Float32Array(WIN),src=this.audio;const a=Math.max(0,s),b=Math.min(this.n,s+WIN);if(b>a)x.set(src.subarray(a,b),a-s);
    const t=tf.tensor3d(x,[1,WIN,1]),o=m.execute(t,['Identity_1','Identity_2']);const[f,on]=await Promise.all([o[0].data(),o[1].data()]);tf.dispose([t,o]);
    return{f:f.slice(15*88,157*88),o:on.slice(15*88,157*88)}}
  /* Analyse everything heard so far; full windows are cached */
  async analyse(progress){const all=[];const N=Math.max(1,Math.ceil(this.n/HOP));
    for(let w=0;w<N;w++){if(!this.done[w]){const full=w*HOP-PAD+WIN<=this.n,r=await this.run(w);if(full)this.done[w]=r;all.push(r);progress&&progress((w+1)/N)}else all.push(this.done[w])}
    return this.notes(all)}
  notes(wins){
    const F=142*wins.length,T=new Float32Array(F),f=new Float32Array(F*88),o=new Float32Array(F*88);
    wins.forEach((r,w)=>{f.set(r.f,w*142*88);o.set(r.o,w*142*88);for(let i=0;i<142;i++)T[w*142+i]=(w*HOP+i*FHOP)/SR});
    this.post={T,f,o,F};const TH=.42,FT=.27,out=[];let om=0,dm=1e-6;for(const v of o)if(v>om)om=v;
    const df=new Float32Array(F*88);for(let i=2;i<F;i++)for(let k=0;k<88;k++){const v=Math.min(f[i*88+k]-f[(i-1)*88+k],f[i*88+k]-f[(i-2)*88+k]);if(v>0){df[i*88+k]=v;if(v>dm)dm=v}}
    const E=f.slice(),A=(i,k)=>Math.max(o[i*88+k],Math.min(om,.9)*df[i*88+k]/dm*.9);
    const e=this.energy(),mx=e.max;
    for(let i=F-2;i>=0;i--)for(let k=87;k>=0;k--){const v=A(i,k);if(v<TH)continue;if(i&&A(i-1,k)>=v||A(i+1,k)>v)continue;
      let j=i+1,z=0;while(j<F-1&&z<11){z=E[j*88+k]<FT?z+1:0;j++}j-=z;if(j-i<=6)continue;
      let s=0;for(let q=i;q<j;q++){s+=f[q*88+k];E[q*88+k]=0;if(k<87)E[q*88+k+1]=0;if(k)E[q*88+k-1]=0}
      const t=T[i],l=e.at(t);if(l<.0012||l<mx*.03)continue;
      out.push({t,d:T[j]-t,m:k+21,a:s/(j-i),p:v})}
    out.sort((a,b)=>a.t-b.t||a.m-b.m);
    return out.filter(n=>!out.some(q=>q!==n&&(q.m===n.m&&n.t>q.t&&n.t-q.t<.09||Math.abs(q.m-n.m)===1&&Math.abs(q.t-n.t)<.04&&n.a<q.a*.75)));
  }
  /* Faint evidence that pitch m started near time t: [onset strength, rise in level] */
  probe(m,t,r=.075){const p=this.post,k=m-21;if(!p||k<0||k>87)return[0,0];let a=0,b=p.F-1;while(a<b){const c=a+b>>1;p.T[c]<t-r?a=c+1:b=c}let on=0,hi=0,lo=1;
    for(let i=a;i<p.F&&p.T[i]<=t+r;i++)on=Math.max(on,p.o[i*88+k]);for(let i=a;i<p.F&&p.T[i]<=t+r+.05;i++)hi=Math.max(hi,p.f[i*88+k]);for(let i=Math.max(0,a-4);i<a+6&&i<p.F;i++)lo=Math.min(lo,p.f[i*88+k]);return[on,hi-lo]}
  energy(){const B=1024,a=this.audio,n=Math.ceil(a.length/B),r=new Float32Array(n);let max=0;for(let i=0;i<n;i++){let s=0;for(let j=i*B;j<Math.min(a.length,(i+1)*B);j++)s+=a[j]*a[j];r[i]=Math.sqrt(s/B);if(r[i]>max)max=r[i]}
    return{max,at:t=>{const i=Math.floor(t*SR/B);return Math.max(r[i]||0,r[i+1]||0,r[i+2]||0)}}}
  /* How far the instrument is from A = 440 Hz, in cents (median over clear notes) */
  tuning(notes){const a=this.audio,c=[];for(const n of notes){if(n.m<55||n.m>88||n.d<.22||n.a<.4)continue;if(c.length>60)break;const s=Math.floor((n.t+.05)*SR),L=Math.min(9000,Math.floor((n.d-.05)*SR));if(s+L>a.length||L<3500)continue;
      const mag=ct=>{const w=2*Math.PI*440*2**((n.m-69+ct/100)/12)/SR;let x=0,y=0;for(let i=0;i<L;i+=2){const h=.5-.5*Math.cos(2*Math.PI*i/L),v=a[s+i]*h;x+=v*Math.cos(w*i);y+=v*Math.sin(w*i)}return Math.hypot(x,y)};
      let b=-1,bc=0;for(let q=-60;q<=60;q+=6){const v=mag(q);if(v>b){b=v;bc=q}}if(Math.abs(bc)>=60)continue;const l=mag(bc-6),r=mag(bc+6),den=l-2*b+r;c.push(bc+(den?3*(l-r)/den:0))}
    if(c.length<4)return null;c.sort((x,y)=>x-y);return c[c.length>>1]}
}

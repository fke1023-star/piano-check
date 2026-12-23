/* Staff engraving to SVG: each system pairs the standard staff with the staff of what was played. */
const G=c=>String.fromCodePoint(c);
const HEAD={1:0xE0A2,2:0xE0A3},REST={1:0xE4E3,2:0xE4E4,4:0xE4E5,8:0xE4E6,16:0xE4E7,32:0xE4E8},ACC={'1':0xE262,'-1':0xE260,'0':0xE261,'2':0xE263,'-2':0xE264};
const TOP=[38,26];
function drawScore(p,o){
  /* o: width, hands:[0,1], pass, k, t(label fn), bar0, bar1 */
  const W=o.width,sp=W<520?7.6:9,HW=1.18*sp,hs=o.hands,pass=o.pass,L=p.ts[0]*4/p.ts[1],out=[];
  const f=n=>Math.round(n*10)/10,gl=(c,x,y,cls='',z=1)=>`<text class="g ${cls}" x="${f(x)}" y="${f(y)}" font-size="${f(sp*4*z)}">${G(c)}</text>`;
  /* played events, grouped by the reference event they answer */
  const mine={},extras=[],flags=[];
  if(pass){for(const x of pass.items){if(x.ref){const k=x.ref.h+'_'+x.ref.e;(mine[k]||=[]).push(x)}else extras.push(x)}
    for(const q of pass.pairs)if(q.f)flags.push(q)}
  const bad=new Set();pass&&pass.items.forEach(x=>{if(x.ref&&(x.s==='wrong'||x.s==='miss'))bad.add(x.ref.h+'_'+x.ref.e+'_'+x.ref.n)});
  const evs=hs.map(h=>p.hands[h].map((e,i)=>({...e,i,h,notes:e.notes.map((n,ni)=>({...n,c:n.tie?'tied':bad.has(h+'_'+i+'_'+ni)?'tgt':'',id:null}))})));
  const played=pass?hs.map(h=>p.hands[h].map((e,i)=>{const xs=mine[h+'_'+i];if(e.rest||!xs)return null;
    return{...e,i,h,notes:xs.map(x=>{const n=x.s==='wrong'?spell(x.n.m-o.k,keyAt(p,e.bar)):p.hands[h][i].notes[x.ref.n];return{...n,c:x.s,id:pass.items.indexOf(x)}})}}).filter(Boolean)):[];
  /* columns and bar widths */
  const b0=o.bar0??0,b1=o.bar1??p.bars.length-2,cols=[];
  for(let b=b0;b<=b1;b++){const s=[p.bars[b]];evs.forEach(E=>E.forEach(e=>{if(e.bar===b)s.push(e.b)}));const c=s.sort((x,y)=>x-y).filter((x,i)=>!i||x-s[i-1]>.008),end=p.bars[b+1];
    const acc=c.map(x=>evs.some(E=>E.some(e=>Math.abs(e.b-x)<.008&&e.notes.some(n=>n.alt!==keyAlt(keyAt(p,b),((n.step%7)+7)%7)))));
    const gr=c.map(x=>Math.max(0,...evs.map(E=>{const e=E.find(e=>Math.abs(e.b-x)<.008);return e?.gr?e.gr.length*.95+.5:0})));const g=c.map((x,i)=>sp*(1.75+2.5*Math.sqrt((c[i+1]??end)-x))+(acc[i+1]?sp*.9:0)+(gr[i+1]||0)*sp);cols.push({b,c,g,w:g.reduce((a,v)=>a+v,0)+sp*(1.6+(acc[0]?1:0)+gr[0]),a0:(acc[0]?1:0)+gr[0]})}
  const left=8,headOf=b=>left+sp*3.6+Math.abs(keyAt(p,b))*sp*.95;
  const sys=[];let cur=null;for(const c of cols){if(cur&&(cur.w+c.w>W-cur.hd-6||keyAt(p,c.b)!==keyAt(p,c.b-1))){cur=null}if(!cur){cur={w:0,cs:[],hd:headOf(c.b)+(sys.length?0:sp*(p.ts[0]>9?3.9:2.7))};sys.push(cur)}cur.cs.push(c);cur.w+=c.w}
  let Y=8;const geo=[];
  sys.forEach((S,si)=>{
    const key=keyAt(p,S.cs[0].b),head=headOf(S.cs[0].b),avail=W-S.hd-6,last=si===sys.length-1,scale=last&&S.w<avail*.7?1.15:avail/S.w,X=[];let x=S.hd;const barX=[];
    S.cs.forEach(c=>{x+=sp*(.9+c.a0)*scale;c.c.forEach((b,i)=>{X.push([b,x]);x+=c.g[i]*scale});x+=sp*.0;const e=S.cs[S.cs.length-1]===c;x=Math.min(x+sp*.7*scale,W-4);if(e&&!last)x=W-4;barX.push(x);});
    const endB=p.bars[S.cs[S.cs.length-1].b+1],startB=p.bars[S.cs[0].b],right=barX[barX.length-1];X.push([endB,right]);
    const xAt=b=>{let i=0;while(i<X.length-1&&X[i+1][0]<=b+.002)i++;const a=X[i],c=X[i+1];return c?a[1]+(c[1]-a[1])*Math.max(0,b-a[0])/(c[0]-a[0]):a[1]};
    const inS=e=>e.b>=startB-.001&&e.b<endB-.001;
    const xEv=b=>{const c=X.find(q=>Math.abs(q[0]-b)<.009);return c?c[1]:xAt(b)};
    const ex=extras.filter(inS).map(x=>{const n=spell(x.n.m-o.k,key),h=hs.length<2?hs[0]:n.m>=60?0:1;return{x,n:{...n,c:'extra',id:pass.items.indexOf(x)},h,px:xEv(x.b)+(X.some(q=>Math.abs(q[0]-x.b)<.15)?HW*1.15:0)}});
    const rows=[...hs.map((h,i)=>({h,E:evs[i].filter(inS),me:0,ex:[]})),...(pass?hs.map((h,i)=>({h,E:played[i].filter(inS),me:1,ex:ex.filter(q=>q.h===h)})):[])];
    /* pick the clef that suits this line: left hand may sit high, right hand low */
    const clef={};hs.forEach((h,i)=>{const a=evs[i].filter(inS).flatMap(e=>e.notes.map(n=>n.step)),m=a.reduce((x,y)=>x+y,0)/(a.length||1);clef[h]=!a.length?h:h?(m>29.5?0:1):(m<25.5?1:0)});rows.forEach(r=>r.cl=clef[r.h]);
    const sysTop=Y;let bandTop=0;Y+=sp*1.2;
    rows.forEach((r,ri)=>{const T=TOP[r.cl],mid=T-4;let up=1.4,dn=1.4;
      const all=r.E.flatMap(e=>e.notes.map(n=>[n.step,e.type>1])).concat(r.ex.map(q=>[q.n.step,false]));
      r.E.forEach(e=>{if(e.gr&&!r.me)up=Math.max(up,(Math.max(...e.gr.map(n=>n.step))-T)/2+2.8);if(e.tr)up=Math.max(up,5)});
      for(const[s,st]of all){const a=(s-T)/2,b=(T-8-s)/2;up=Math.max(up,a+(st&&s<mid?3.7:1.1));dn=Math.max(dn,b+(st&&s>=mid?3.7:1.1))}
      const bg={};r.E.forEach(e=>{if(e.type>=8)e.notes.forEach(n=>(bg[Math.floor((e.b-p.bars[1]+.001)/(p.ts[1]===8?1.5:1))]||=[]).push(n.step))});
      for(const a of Object.values(bg)){if(a.length<2)continue;if(a.reduce((x,y)=>x+y,0)/a.length<mid)up=Math.max(up,(Math.max(...a)-T)/2+4.6);else dn=Math.max(dn,(T-8-Math.min(...a))/2+4.6)}
      if(r.me&&(ri===0||!rows[ri-1].me)){Y+=sp*.9;bandTop=Y;Y+=sp*2.6}
      else if(ri===0)Y+=sp*1.1;
      Y+=up*sp;r.y=Y;Y+=4*sp+dn*sp;if(ri<rows.length-1&&rows[ri+1].me===r.me)Y+=sp*.2});
    const labY=Y;
    /* labels under the played staves */
    const labs=[];if(pass){const push=(px,s,c,id)=>labs.push({px,s,c,id});
      rows.filter(r=>r.me).forEach(r=>r.E.forEach(e=>e.notes.forEach(n=>{if(n.c==='wrong')push(xEv(e.b),o.t('lw')+' '+nameOf(p.hands[r.h][e.i].notes[pass.items[n.id].ref.n]),'wrong',n.id);if(n.c==='miss')push(xEv(e.b),o.t('lm')+' '+nameOf(n),'miss',n.id)})));
      ex.forEach(q=>push(q.px,o.t('lx')+' '+nameOf(q.n),'extra',q.n.id));
      flags.filter(inS).forEach(q=>push(xEv(q.b),o.t(q.f),'time',null))}
    labs.sort((a,b)=>a.px-b.px);const lanes=[];labs.forEach(l=>{const w=[...l.s].reduce((a,c)=>a+(c.charCodeAt(0)>255&&c!=='♯'&&c!=='♭'?13:7.6),0)+6;l.px=Math.min(l.px,W-w);let i=0;while(lanes[i]>l.px)i++;lanes[i]=l.px+w;l.i=i});
    if(pass)Y+=lanes.length*16+(lanes.length?6:0)+sp*.6;
    const yB=Y;let s='';
    if(pass)s+=`<rect class="band" x="0" y="${f(bandTop)}" width="${W}" height="${f(yB-bandTop)}" rx="6"/><text class="who me" x="${left}" y="${f(bandTop+sp*1.7)}">${o.t('mine')}</text>`;
    s+=`<text class="who" x="${left}" y="${f(sysTop+sp*1.5)}">${o.t('std')}<tspan class="bn" dx="10">${o.t('bar',S.cs[0].b+(p.bars[1]-p.bars[0]<L-.01?0:1)||1)}</tspan></text>`;
    const grp=[rows.filter(r=>!r.me),rows.filter(r=>r.me)];
    grp.forEach(g=>{if(!g.length)return;const a=g[0].y,b=g[g.length-1].y+4*sp;s+=`<path class="ln" d="M${left} ${f(a)}V${f(b)}"/>`;if(g.length>1)s+=`<path class="brace" d="M${left-3} ${f(a)}V${f(b)}"/>`;
      barX.forEach((x,i)=>{const fin=last&&i===barX.length-1&&S.cs[i].b===p.bars.length-2;s+=`<path class="${fin?'fin':'ln'}" d="M${f(x-(fin?1.5:0))} ${f(a)}V${f(b)}"/>`;if(fin)s+=`<path class="ln" d="M${f(x-6)} ${f(a)}V${f(b)}"/>`})});
    for(const r of rows){const y=r.y,T=TOP[r.cl],yS=st=>y+(T-st)*sp/2;let d='';for(let i=0;i<5;i++)d+=`M${left} ${f(y+i*sp)}H${f(right)}`;s+=`<path class="st" d="${d}"/>`;
      s+=r.cl?gl(0xE062,left+sp*.5,y+sp):gl(0xE050,left+sp*.5,y+3*sp);
      const ks=key>0?[38,35,39,36,33,37,34]:[34,37,33,36,32,35,31];for(let i=0;i<Math.abs(key);i++)s+=gl(key>0?0xE262:0xE260,left+sp*3.5+i*sp*.95,yS(ks[i]-(r.cl?14:0)));
      if(!si){const n=String(p.ts[0]),m=String(p.ts[1]),tx=head+sp*(n.length>1?1:.4);[...n].forEach((c,i)=>s+=gl(0xE080+ +c,tx+i*sp*1.6-(n.length>1?sp*.6:0),y+sp));[...m].forEach((c,i)=>s+=gl(0xE080+ +c,tx+i*sp*1.6,y+3*sp))}
      s+=staff(r,yS,xEv,p,L,sp,HW,gl,f,o,key);
    }
    labs.forEach(l=>s+=`<text class="lab ${l.c}"${l.id!=null?` data-i="${l.id}"`:''} x="${f(l.px)}" y="${f(labY+12+l.i*16)}">${l.s}</text>`);
    out.push(s);geo.push({y:sysTop,h:yB-sysTop,b0:startB,b1:endB,xAt});Y+=sp*2.6;
  });
  return{svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${f(Y)}" width="${W}" height="${f(Y)}" role="img">${out.join('')}<rect id="cur" width="${f(HW+6)}" height="0" rx="3"/></svg>`,geo,HW};
}
function staff(r,yS,xEv,p,L,sp,HW,gl,f,o,key){
  const T=TOP[r.cl],mid=T-4;let s='',bar=-1,mem={},last={};
  const items=r.E.map(e=>({e,x:xEv(e.b)}));
  const ledger=(x,st,w=HW)=>{let d='';for(let q=T+2;q<=st;q+=2)d+=`M${f(x-sp*.4)} ${f(yS(q))}h${f(w+sp*.8)}`;for(let q=T-10;q>=st;q-=2)d+=`M${f(x-sp*.4)} ${f(yS(q))}h${f(w+sp*.8)}`;return d?`<path class="st led" d="${d}"/>`:''};
  const acc=(n,x)=>{const l=((n.step%7)+7)%7,c=mem[n.step]??keyAlt(key,l);if(c===n.alt)return'';mem[n.step]=n.alt;return gl(ACC[n.alt],x-sp*1.25,yS(n.step),n.c)};
  /* beam groups */
  const gs=[];let g=null;
  for(const it of items){const e=it.e;const solid=!e.rest&&e.notes.some(n=>n.c!=='miss');it.solid=solid;
    if(e.type>=8&&solid){const bs=p.bars[e.bar],be=p.bars[e.bar+1],off=e.b-(be-bs<L-.01&&e.bar===0?be-L:bs),u=p.ts[1]===8?1.5:1,key=e.bar+'_'+Math.floor((off+.001)/u);
      if(g&&g.key===key&&Math.abs(g.end-e.b)<.01)g.it.push(it);else{g={key,it:[it]};gs.push(g)}g.end=e.b+e.d}else g=null}
  gs.forEach(q=>{if(q.it.length>1)q.it.forEach(i=>i.g=q)});
  const range=e=>{const a=e.notes.filter(n=>n.c!=='miss').map(n=>n.step);return[Math.min(...a),Math.max(...a)]};
  gs.forEach(q=>{if(q.it.length<2)return;const all=q.it.flatMap(i=>range(i.e));q.up=all.reduce((a,b)=>a+b,0)/all.length<mid;const dir=q.up?-1:1,sx=i=>q.up?i.x+HW-.6:i.x+.6;
    const tip=i=>{const[a,b]=range(i.e);return yS(q.up?b:a)+dir*3.4*sp},A=q.it[0],B=q.it[q.it.length-1],xa=sx(A),xb=sx(B);let sl=(tip(B)-tip(A))/Math.max(1,xb-xa);const mx=sp*.9/Math.max(1,xb-xa);sl=Math.max(-mx,Math.min(mx,sl*.5));
    let c=q.up?Infinity:-Infinity;for(const i of q.it){const v=tip(i)-sl*(sx(i)-xa);c=q.up?Math.min(c,v):Math.max(c,v)}q.yAt=x=>c+sl*(x-xa);
    const th=sp*.48*-dir,bm=(x1,x2,lv)=>{const k=lv*sp*.75*-dir;s+=`<path class="bm" d="M${f(x1)} ${f(q.yAt(x1)+k)}L${f(x2)} ${f(q.yAt(x2)+k)}V${f(q.yAt(x2)+k+th)}L${f(x1)} ${f(q.yAt(x1)+k+th)}Z"/>`};
    bm(xa-.6,xb+.6,0);for(let lv=1;lv<3;lv++){const ty=8*2**lv;q.it.forEach((i,n)=>{if(i.e.type<ty)return;const nx=q.it[n+1],pv=q.it[n-1];if(nx&&nx.e.type>=ty)bm(sx(i)-.6,sx(nx)+.6,lv);else if(!(pv&&pv.e.type>=ty)){nx&&!pv?bm(sx(i),sx(i)+sp,lv):bm(sx(i)-sp,sx(i),lv)}})}
    if(A.e.trip&&q.it.length>2&&Math.abs((A.e.f||.667)-.5)>.01){const x=(xa+xb)/2;s+=`<text class="tr" x="${f(x)}" y="${f(q.yAt(x)+(q.up?-sp*.5:sp*1.6))}">${q.it.length}</text>`}});
  const exq=r.ex.slice().sort((a,b)=>a.x.b-b.x.b);
  for(const it of items){const e=it.e;let x=it.x;if(e.bar!==bar){bar=e.bar;mem={}}
    if(e.rest){const c=e.type===1&&e.b===p.bars[e.bar]?0xE4E3:REST[e.type],ry=yS(e.type===1?mid+2:mid);if(e.d>=L-.01)s+=gl(0xE4E3,x+sp*2,yS(mid+2),'rs');else{s+=gl(c,x,ry,'rs');if(e.dots)s+=`<circle class="dot" cx="${f(x+sp*1.5)}" cy="${f(yS(mid+1))}" r="${f(sp*.2)}"/>`}continue}
    if(e.gr&&!r.me){const z=.62,G0=x-sp*(e.gr.length*.95+.35)-(e.notes.some(n=>n.alt!==keyAlt(key,((n.step%7)+7)%7))?sp:0),top=yS(Math.max(...e.gr.map(n=>n.step)))-sp*2.3;
      e.gr.forEach((n,i)=>{const gx=G0+i*sp*.95,y=yS(n.step);s+=ledger(gx,n.step,HW*z)+(n.alt!==keyAlt(key,((n.step%7)+7)%7)?gl(ACC[n.alt],gx-sp*.75,y,'',z):'')+gl(0xE0A4,gx,y,'',z)+`<path class="sm" d="M${f(gx+HW*z-.5)} ${f(y)}V${f(top)}"/>`});
      if(e.gr.length>1)s+=`<path class="bm" d="M${f(G0+HW*z-1)} ${f(top)}H${f(G0+(e.gr.length-1)*sp*.95+HW*z)}v${f(sp*.35)}H${f(G0+HW*z-1)}Z"/>`}
    if(e.tr)s+=`<text class="tr" x="${f(x+HW/2)}" y="${f(Math.min(yS(T),yS(Math.max(...e.notes.map(n=>n.step))))-sp*3.2)}">tr</text>`;
    const hc=HEAD[e.type]||0xE0A4,hw=e.type===1?1.69*sp:HW,ns=[...e.notes].sort((a,b)=>a.step-b.step);let pv=-99,po=false;
    for(const n of ns){let nx=x;if(n.step-pv<=1&&!po){nx+=hw;po=true}else po=false;pv=n.step;const y=yS(n.step);
      if(n.tie){const px=last[n.step]!=null?last[n.step]+hw:nx-sp*2,dn=n.step<mid?1:-1,ty=y+dn*sp*.75;s+=`<path class="tie" d="M${f(px+1)} ${f(ty)}Q${f((px+nx)/2)} ${f(ty+dn*sp*1.1)} ${f(nx-1)} ${f(ty)}"/>`}
      last[n.step]=nx;s+=`<g class="n ${n.c}"${n.id!=null?` data-i="${n.id}"`:` data-r="${r.h}_${e.i}"`}>`+ledger(nx,n.step,hw)+(n.c==='tgt'?`<circle class="ring" cx="${f(nx+hw/2)}" cy="${f(y)}" r="${f(sp*1.05)}"/>`:'')+acc(n,x);
      if(n.c==='miss')s+=`<ellipse class="gh" cx="${f(nx+hw/2)}" cy="${f(y)}" rx="${f(sp*.62)}" ry="${f(sp*.46)}"/>`;else s+=gl(hc,nx,y,n.c);
      if(e.dots)s+=`<circle class="dot ${n.c}" cx="${f(nx+hw+sp*.55)}" cy="${f(n.step%2===T%2?y-sp/2:y)}" r="${f(sp*.2)}"/>`;
      s+=`<rect class="hit" x="${f(nx-5)}" y="${f(y-sp)}" width="${f(hw+10)}" height="${f(sp*2)}"/></g>`}
    if(e.type>1&&it.solid){const[a,b]=range(e);const up=it.g?it.g.up:(a+b)/2<mid,sx=up?x+HW-.6:x+.6;let ty;if(it.g)ty=it.g.yAt(sx);else{ty=up?yS(b)-3.5*sp:yS(a)+3.5*sp;if(up&&ty>yS(mid))ty=yS(mid);if(!up&&ty<yS(mid))ty=yS(mid)}
      s+=`<path class="sm" d="M${f(sx)} ${f(yS(up?a:b)+(up?-1:1)*sp*.15)}V${f(ty)}"/>`;if(!it.g&&e.type>=8)s+=gl({8:0xE240,16:0xE242,32:0xE244}[e.type]+(up?0:1),up?sx-.6:sx-.6,ty)}
  }
  for(const q of exq){mem={};const n=q.n;s+=`<g class="n extra" data-i="${n.id}">`+ledger(q.px,n.step)+(n.alt!==keyAlt(key,((n.step%7)+7)%7)?gl(ACC[n.alt],q.px-sp*1.1,yS(n.step),'extra'):'')+gl(0xE0A4,q.px,yS(n.step),'extra')+`<rect class="hit" x="${f(q.px-4)}" y="${f(yS(n.step)-sp)}" width="${f(HW+8)}" height="${f(sp*2)}"/></g>`}
  return s;
}

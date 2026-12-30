/* Music core: piece library, score import (MIDI / MusicXML), identification and alignment. No DOM drawing here. */
const LET='cdefgab', SEMI=[0,2,4,5,7,9,11];
const pitchOf=s=>{const m=/^([a-g])(#|b|n)?(\d)$/.exec(s);if(!m)throw Error('pitch '+s);const l=LET.indexOf(m[1]),alt=m[2]==='#'?1:m[2]==='b'?-1:0;return{m:12*(+m[3]+1)+SEMI[l]+alt,step:+m[3]*7+l,alt}};
const keyAlt=(fifths,l)=>{const sh=[3,0,4,1,5,2,6];if(fifths>0)return sh.slice(0,fifths).includes(l)?1:0;return sh.slice().reverse().slice(0,-fifths).includes(l)?-1:0};
/* Spell a MIDI number in a key: diatonic if possible, else sharp or flat by key side */
function spell(m,fifths=0){
  const pc=((m%12)+12)%12;let best=null;
  for(let l=0;l<7;l++)for(const alt of[0,1,-1]){if(((SEMI[l]+alt+12)%12)!==pc)continue;
    const k=keyAlt(fifths,l);let c=k===alt?0:alt===0?1:(fifths<0?alt<0:alt>0)?2:3;if((l===2||l===6)&&alt===1&&k!==1)c+=3;if((l===0||l===3)&&alt===-1&&k!==-1)c+=3;
    if(!best||c<best.c)best={c,l,alt}}
  return{m,step:Math.floor((m-best.alt)/12-1)*7+best.l,alt:best.alt};
}
const nameOf=n=>LET[((n.step%7)+7)%7].toUpperCase()+['♭♭','♭','','♯','×'][n.alt+2]+Math.floor(n.step/7);

/* Key signature in force at a bar (kc: [[bar,fifths],...]) */
const keyAt=(p,bar)=>{let f=p.key;for(const[b,x]of p.kc||[])if(bar>=b)f=x;return f};
/* Text notation: pitch[+pitch]/value  (~a,b grace notes, ^ trill)  ('.' dotted, 't' triplet); value carries over; r = rest; | = bar */
function parseHand(str){
  const ev=[],bars=[0];let b=0,v='4';
  for(const k of str.trim().split(/\s+/)){
    if(k==='|'){bars.push(b);continue}
    const tr=k.includes('^'),[k0,gr]=k.replace('^','').split('~'),[p,dv]=k0.split('/');if(dv)v=dv;
    const type=parseInt(v),dots=v.includes('.')?1:0,trip=v.includes('t');
    const d=4/type*(dots?1.5:1)*(trip?2/3:1);
    ev.push({b,d,type,dots,trip,rest:p==='r',notes:p==='r'?[]:p.split('+').map(pitchOf),bar:bars.length-1,...(gr?{gr:gr.split(',').map(pitchOf)}:{}),...(tr?{tr}:{})});b+=d;
  }
  bars.push(b);return{ev,bars};
}
const rep=(s,n=2)=>Array(n).fill(s).join(' | ');
const hanon=o=>{const S=i=>LET[((i%7)+7)%7]+(o+Math.floor(i/7));return Array.from({length:7},(_,k)=>[0,2,3,4,5,4,3,2].map(x=>S(k+x)+'/16').join(' ')).join(' | ')+` | ${S(7)}/2`};
const scale=(o)=>{const S=i=>LET[((i%7)+7)%7]+(o+Math.floor(i/7));const u=[...Array(15).keys()],q=u.concat(u.slice(0,14).reverse()).map(i=>S(i)+'/8');const out=[];for(let i=0;i<28;i+=8)out.push(q.slice(i,i+8).join(' '));out[3]=q.slice(24,28).join(' ')+' '+S(0)+'/2';return out.join(' | ')};

const LIB=[
{id:'twinkle',zh:'小星星',en:'Twinkle, Twinkle, Little Star',by:'Trad.',key:0,ts:[4,4],bpm:96,
 rh:`c4/4 c4 g4 g4 | a4 a4 g4/2 | f4/4 f4 e4 e4 | d4 d4 c4/2 | g4/4 g4 f4 f4 | e4 e4 d4/2 | g4/4 g4 f4 f4 | e4 e4 d4/2 | c4/4 c4 g4 g4 | a4 a4 g4/2 | f4/4 f4 e4 e4 | d4 d4 c4/2`,
 lh:`c3/2 e3 | f3 e3 | d3 c3 | g2 c3 | e3 d3 | c3 g2 | e3 d3 | c3 g2 | c3 e3 | f3 e3 | d3 c3 | g2 c3`},
{id:'ode',zh:'欢乐颂',en:'Ode to Joy',by:'Beethoven',key:0,ts:[4,4],bpm:108,
 rh:`e4/4 e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | e4/4. d4/8 d4/2 | e4/4 e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | d4/4. c4/8 c4/2 | d4/4 d4 e4 c4 | d4 e4/8 f4 e4/4 c4 | d4 e4/8 f4 e4/4 d4 | c4 d4 g3/2 | e4/4 e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | d4/4. c4/8 c4/2`,
 lh:`c3/1 | g3 | c3 | g3 | c3 | g3 | c3 | g3/2 c3 | g3/1 | g3 | g3 | a3/2 g3 | c3/1 | g3 | c3 | g3/2 c3`},
{id:'mary',zh:'玛丽有只小羊羔',en:'Mary Had a Little Lamb',by:'Trad.',key:0,ts:[4,4],bpm:108,
 rh:`e4/4 d4 c4 d4 | e4 e4 e4/2 | d4/4 d4 d4/2 | e4/4 g4 g4/2 | e4/4 d4 c4 d4 | e4 e4 e4 e4 | d4 d4 e4 d4 | c4/1`},
{id:'tigers',zh:'两只老虎',en:'Frère Jacques',by:'Trad.',key:0,ts:[4,4],bpm:112,
 rh:`c4/4 d4 e4 c4 | c4 d4 e4 c4 | e4 f4 g4/2 | e4/4 f4 g4/2 | g4/8 a4 g4 f4 e4/4 c4 | g4/8 a4 g4 f4 e4/4 c4 | c4 g3 c4/2 | c4/4 g3 c4/2`},
{id:'jingle',zh:'铃儿响叮当',en:'Jingle Bells (chorus)',by:'Pierpont',key:0,ts:[4,4],bpm:132,
 rh:`e4/4 e4 e4/2 | e4/4 e4 e4/2 | e4/4 g4 c4/4. d4/8 | e4/1 | f4/4 f4 f4/4. f4/8 | f4/4 e4 e4 e4/8 e4 | e4/4 d4 d4 e4 | d4/2 g4 | e4/4 e4 e4/2 | e4/4 e4 e4/2 | e4/4 g4 c4/4. d4/8 | e4/1 | f4/4 f4 f4/4. f4/8 | f4/4 e4 e4 e4/8 e4 | g4/4 g4 f4 d4 | c4/1`},
{id:'birthday',zh:'生日快乐',en:'Happy Birthday',by:'Hill',key:0,ts:[3,4],bpm:104,
 rh:`g4/8 g4 | a4/4 g4 c5 | b4/2 g4/8 g4 | a4/4 g4 d5 | c5/2 g4/8 g4 | g5/4 e5 c5 | b4 a4 f5/8 f5 | e5/4 c5 d5 | c5/2.`},
{id:'silent',zh:'平安夜',en:'Silent Night',by:'Gruber',key:0,ts:[6,8],bpm:60,
 rh:rep('g4/8. a4/16 g4/8 e4/4.')+` | d5/4 d5/8 b4/4. | c5/4 c5/8 g4/4. | a4/4 a4/8 c5/8. b4/16 a4/8 | g4/8. a4/16 g4/8 e4/4. | a4/4 a4/8 c5/8. b4/16 a4/8 | g4/8. a4/16 g4/8 e4/4. | d5/4 d5/8 f5/8. d5/16 b4/8 | c5/4. e5 | c5/8 g4 e4 g4/8. f4/16 d4/8 | c4/2.`},
{id:'london',zh:'伦敦桥',en:'London Bridge',by:'Trad.',key:0,ts:[4,4],bpm:112,
 rh:`g4/4. a4/8 g4/4 f4 | e4 f4 g4/2 | d4/4 e4 f4/2 | e4/4 f4 g4/2 | g4/4. a4/8 g4/4 f4 | e4 f4 g4/2 | d4 g4 | e4/4 c4/2.`},
{id:'jasmine',zh:'茉莉花',en:'Jasmine Flower (Mo Li Hua)',by:'江苏民歌',key:0,ts:[4,4],bpm:80,
 rh:`e4/4 e4/8 g4 a4 c5 c5 a4 | g4/4 g4/8 a4 g4/2 | e4/4 e4/8 g4 a4 c5 c5 a4 | g4/4 g4/8 a4 g4/2 | g4/4 g4 g4 e4/8 g4 | a4/4 a4 g4/2 | e4/4 d4/8 e4 g4/4 e4/8 d4 | c4/4 c4/8 d4 c4/2 | e4/8 d4 c4 e4 d4/4. e4/8 | g4/4 a4/8 c5 g4/2 | d4/4 e4/8 g4 d4 e4 c4 a3 | g3/2 a3/4 c4 | d4/4. e4/8 c4 d4 c4 a3 | g3/1`},
{id:'songbie',zh:'送别',en:'Song Bie (Dreaming of Home and Mother)',by:'Ordway / 李叔同',key:0,ts:[4,4],bpm:84,
 rh:(()=>{const A=`g4/4 e4/8 g4 c5/2 | a4/4 c5 g4/2 | `,E=`g4/4 e4/8 g4 c5/4. b4/8 | a4/4 c5 g4/2 | g4/4 d4/8 e4 f4/4. b3/8 | c4/1`,B=`g4/4 c4/8 d4 e4/4 d4/8 c4 | d4/1 | `;return A+B+E+` | a4/4 c5 c5/2 | b4/4 a4/8 b4 c5/2 | a4/8 b4 c5 a4 a4 g4 e4 c4 | d4/1 | `+E})()},
{id:'auld',zh:'友谊地久天长',en:'Auld Lang Syne',by:'Trad.',key:-1,ts:[4,4],bpm:92,
 rh:`c4/4 | f4/4. f4/8 f4/4 a4 | g4/4. f4/8 g4/4 a4 | f4/4. f4/8 a4/4 c5 | d5/2. d5/4 | c5/4. a4/8 a4/4 f4 | g4/4. f4/8 g4/4 a4 | f4/4. d4/8 d4/4 c4 | f4/2. d5/4 | c5/4. a4/8 a4/4 f4 | g4/4. f4/8 g4/4 d5 | c5/4. a4/8 a4/4 c5 | d5/2. d5/4 | c5/4. a4/8 a4/4 f4 | g4/4. f4/8 g4/4 a4 | f4/4. d4/8 d4/4 c4 | f4/2.`},
{id:'green',zh:'绿袖子',en:'Greensleeves',by:'Trad.',key:0,ts:[6,8],bpm:72,
 rh:`a4/8 | c5/4 d5/8 e5/8. f5/16 e5/8 | d5/4 b4/8 g4/8. a4/16 b4/8 | c5/4 a4/8 a4/8. g#4/16 a4/8 | b4/4 g#4/8 e4/4 a4/8 | c5/4 d5/8 e5/8. f5/16 e5/8 | d5/4 b4/8 g4/8. a4/16 b4/8 | c5/8. b4/16 a4/8 g#4/8. f#4/16 g#4/8 | a4/4. a4`},
{id:'minuet',zh:'G大调小步舞曲',en:'Minuet in G (BWV Anh. 114)',by:'Petzold',key:1,ts:[3,4],bpm:112,
 rh:(()=>{const a=`d5/4 g4/8 a4 b4 c5 | d5/4 g4 g4 | e5 c5/8 d5 e5 f#5 | g5/4 g4 g4 | c5 d5/8 c5 b4 a4 | b4/4 c5/8 b4 a4 g4 | `;return a+`f#4/4 g4/8 a4 b4 g4 | a4/2. | `+a+`a4/4 b4/8 a4 g4 f#4 | g4/2.`})(),
 lh:`g3+b3+d4/2 a3/4 | b3/2. | c4 | b3 | a3 | g3 | d4/4 b3 g3 | d4 d3/8 c4 b3 a3 | b3/2 a3/4 | g3 b3 g3 | c4/2. | b3/4 c4/8 b3 a3 g3 | a3/2 f#3/4 | g3/2 b3/4 | c4 d4 d3 | g3/2 g2/4`},
{id:'canon',zh:'卡农（主题）',en:'Canon in D (theme)',by:'Pachelbel',key:2,ts:[4,4],bpm:72,
 rh:`f#5/2 e5 | d5 c#5 | b4 a4 | b4 c#5 | d5/4 f#5 a5 g5 | f#5 d5 f#5 e5 | d5 b4 d5 a5 | g5 b5 a5 g5`,
 lh:rep(`d3/2 a2 | b2 f#2 | g2 d2 | g2 a2`)},
{id:'hanon',zh:'哈农第1条（上行）',en:'Hanon No. 1 (ascending)',by:'Hanon',key:0,ts:[2,4],bpm:72,rh:hanon(4),lh:hanon(3)},
{id:'scale',zh:'C大调音阶（两个八度）',en:'C major scale (two octaves)',by:'',key:0,ts:[4,4],bpm:96,rh:scale(4),lh:scale(2)},
];
/* Library format: '>x' moves to beat x of the bar, '_' marks a tied note (drawn, not played again), ':f' is a tuplet factor */
const pcache={};
function pt(s){return pcache[s]||=(()=>{const m=/^([a-g])(#+|b+)?(\d)$/.exec(s),l=LET.indexOf(m[1]),alt=m[2]?(m[2][0]==='#'?1:-1)*m[2].length:0;return Object.freeze({m:12*(+m[3]+1)+SEMI[l]+alt,step:+m[3]*7+l,alt})})()}
function parseExt(str,bars){const ev=[];let bar=0,b=0,v='4',type=4,dots=0,f=1,d=1;
  for(let k of str.split(' ')){if(!k)continue;if(k==='|'){b=bars[++bar];continue}if(k[0]==='>'){b=bars[bar]+ +k.slice(1);continue}
    const tr=k.endsWith('^');if(tr)k=k.slice(0,-1);const[k0,gr]=k.split('~'),[q,dv]=k0.split('/');
    if(dv){const m=/^(\d+)(\.*)(t|:[\d.]+)?$/.exec(dv);type=+m[1];dots=m[2].length;f=!m[3]?1:m[3]==='t'?2/3:+m[3].slice(1);d=4/type*(2-2**-dots)*f}
    const e={b,d,type,dots:dots?1:0,trip:f!==1,f,rest:q==='r',notes:q==='r'?[]:q.split('+').map(x=>x[0]==='_'?{...pt(x.slice(1)),tie:1}:pt(x)),bar};if(gr)e.gr=gr.split(',').map(pt);if(tr)e.tr=1;ev.push(e);b+=d}
  return ev}
function prep(p){if(p.hands)return p;if(p.bl){p.bars=[0];for(const[l,n]of p.bl)for(let i=0;i<n;i++)p.bars.push(p.bars[p.bars.length-1]+l);p.hands=[parseExt(p.rh,p.bars),parseExt(p.lh,p.bars)];return p}const r=parseHand(p.rh);p.hands=[r.ev,p.lh?parseHand(p.lh).ev:[]];p.bars=r.bars;return p}
LIB.forEach(prep);

/* ---------- Import ---------- */
const VALS=[[4,1,0],[3,2,1],[2,2,0],[1.5,4,1],[1,4,0],[.75,8,1],[2/3,4,0,1],[.5,8,0],[.375,16,1],[1/3,8,0,1],[.25,16,0],[1/6,16,0,1],[.125,32,0]];
const VBIN=VALS.filter(v=>!v[3]);
/* hands: [[{b,d,m,step?,alt?}],[...]] ; bars: start beats incl. final end */
function buildPiece(meta,hands,bars){
  const Q=x=>Math.round(x*24)/24;
  const out=hands.map(ns=>{
    const g=new Map();for(const n of ns){const b=Q(n.b);if(!g.has(b))g.set(b,[]);const a=g.get(b);if(!a.some(x=>x.m===n.m))a.push(n)}
    const on=[...g.keys()].sort((a,b)=>a-b),ev=[];let bar=0;
    const rests=(from,to)=>{let b=from;while(to-b>.12){const v=VBIN.find(v=>v[0]<=to-b+.01);if(!v)break;ev.push({b,d:v[0],type:v[1],dots:v[2],trip:false,rest:true,notes:[],bar});b+=v[0]}};
    let k=0;if(!on.length)return[];
    for(bar=0;bar<bars.length-1;bar++){let cur=bars[bar];const end=bars[bar+1];
      while(k<on.length&&on[k]<end-.01){const b=on[k],nx=Math.min(end,on[k+1]??end);if(b-cur>.12)rests(cur,b);
        let d=Math.min(nx-b,Math.max(...g.get(b).map(n=>n.d)));if(d>.6*(nx-b))d=nx-b;
        const v=VALS.find(v=>v[0]<=d+.02)||VALS[VALS.length-1];
        ev.push({b,d:v[0],type:v[1],dots:v[2],trip:!!v[3],rest:false,bar,notes:g.get(b).map(n=>n.step!=null?{m:n.m,step:n.step,alt:n.alt}:spell(n.m,meta.key)).sort((a,b)=>a.m-b.m)});
        cur=b+v[0];k++}
      if(end-cur>.12)rests(cur,end)}
    return ev});
  return{...meta,custom:true,hands:out,bars};
}
function importMidi(buf,name){
  const d=new DataView(buf);let p=0;const u8=()=>d.getUint8(p++),u16=()=>{p+=2;return d.getUint16(p-2)},u32=()=>{p+=4;return d.getUint32(p-4)},vl=()=>{let v=0,c;do{c=u8();v=v<<7|c&127}while(c&128);return v};
  if(u32()!==0x4d546864)throw Error('midi');const hl=u32();u16();const nt=u16(),div=u16();p=8+hl;if(div&0x8000)throw Error('smpte');
  const tracks=[];let ts=null,key=0,us=null;
  for(let t=0;t<nt&&p<d.byteLength;t++){const id=u32(),len=u32(),end=p+len;if(id!==0x4d54726b){p=end;continue}
    let tick=0,run=0;const on={},ns=[];
    while(p<end){tick+=vl();let s=u8();if(s<128){p--;s=run}else if(s<0xf0)run=s;
      if(s===0xff){const ty=u8(),l=vl(),q=p;if(ty===0x58&&!ts)ts=[d.getUint8(q),2**d.getUint8(q+1)];if(ty===0x59)key=key||d.getInt8(q);if(ty===0x51&&!us)us=d.getUint8(q)<<16|d.getUint16(q+1);p=q+l}
      else if(s===0xf0||s===0xf7){const l=vl();p+=l}
      else{const h=s>>4,a=u8(),b=h===12||h===13?0:u8(),k=(s&15)*128+a;
        if(h===9&&b){on[k]=tick}else if((h===8||h===9)&&on[k]!=null){if((s&15)!==9)ns.push({b:on[k]/div,d:Math.max(.125,(tick-on[k])/div),m:a});delete on[k]}}}
    p=end;if(ns.length)tracks.push(ns)}
  if(!tracks.length)throw Error('empty');ts=ts||[4,4];
  const avg=a=>a.reduce((s,n)=>s+n.m,0)/a.length;let h;
  if(tracks.length>=2){const[a,b]=tracks;h=avg(a)>=avg(b)?[a,b]:[b,a]}else h=[tracks[0].filter(n=>n.m>=60),tracks[0].filter(n=>n.m<60)];
  if(!h[0].length)h=[h[1],[]];
  const L=ts[0]*4/ts[1],end=Math.max(...h.flat().map(n=>n.b+n.d)),bars=[];for(let b=0;b<end+L-.05;b+=L)bars.push(b);if(bars.length<2)bars.push(L);
  return buildPiece({id:'u'+Date.now(),zh:name,en:name,by:'',key,ts,bpm:us?Math.round(6e7/us):96},h,bars);
}
function importXml(txt,name){
  const x=new DOMParser().parseFromString(txt,'text/xml');if(x.querySelector('parsererror')||!x.querySelector('score-partwise'))throw Error('xml');
  const T=(e,s)=>e.querySelector(s)?.textContent;const h=[[],[]],parts=[...x.querySelectorAll('score-partwise > part')].slice(0,2);let ts=null,key=null,bars=[0],bpm=96;
  parts.forEach((pt,pi)=>{let div=1,b0=0;const bs=[0],tie={};
    for(const me of pt.children){let b=b0,mx=b0,last=b0;
      for(const e of me.children){
        if(e.tagName==='attributes'){div=+T(e,'divisions')||div;if(key===null&&T(e,'fifths')!=null)key=+T(e,'fifths');if(!ts&&T(e,'beats'))ts=[+T(e,'beats'),+T(e,'beat-type')]}
        else if(e.tagName==='direction'){const s=e.querySelector('sound[tempo]');if(s)bpm=Math.round(+s.getAttribute('tempo'))}
        else if(e.tagName==='backup')b-=+T(e,'duration')/div;else if(e.tagName==='forward'){b+=+T(e,'duration')/div;mx=Math.max(mx,b)}
        else if(e.tagName==='note'){if(e.querySelector('grace'))continue;const d=(+T(e,'duration')||0)/div,ch=e.querySelector('chord'),at=ch?last:b;
          const pi_=e.querySelector('pitch');if(pi_){const l=LET.indexOf(T(e,'step').toLowerCase()),o=+T(e,'octave'),alt=Math.round(+(T(e,'alter')||0)),m=12*(o+1)+SEMI[l]+alt;
            const hand=parts.length>1?pi:(+(T(e,'staff')||1)>1?1:0),stop=e.querySelector('tie[type=stop]'),k=hand+'_'+m;
            if(stop&&tie[k])tie[k].d+=d;else{const n={b:at,d,m,step:o*7+l,alt};h[hand].push(n);tie[k]=n}
            if(!e.querySelector('tie[type=start]'))delete tie[k]}
          if(!ch){last=b;b+=d}mx=Math.max(mx,b)}}
      b0=mx;bs.push(b0)}
    if(bs.length>bars.length)bars=bs});
  if(!h[0].length&&!h[1].length)throw Error('empty');if(!h[0].length)h.reverse();
  const title=T(x,'work-title')||T(x,'movement-title')||name;
  return buildPiece({id:'u'+Date.now(),zh:title,en:title,by:T(x,'creator')||'',key:key||0,ts:ts||[4,4],bpm},h,bars);
}
async function importMxl(buf,name){ /* compressed MusicXML: read the zip directory, inflate the score */
  const d=new DataView(buf),u=new Uint8Array(buf);let e=buf.byteLength-22;while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('zip');
  let q=d.getUint32(e+16,true);const n=d.getUint16(e+10,true);
  for(let i=0;i<n;i++){const me=d.getUint16(q+10,true),cs=d.getUint32(q+20,true),nl=d.getUint16(q+28,true),xl=d.getUint16(q+30,true),cl=d.getUint16(q+32,true),lo=d.getUint32(q+42,true),fn=new TextDecoder().decode(u.subarray(q+46,q+46+nl));q+=46+nl+xl+cl;
    if(/^META-INF|\/$/.test(fn)||!/\.(musicxml|xml)$/i.test(fn))continue;
    const s=lo+30+d.getUint16(lo+26,true)+d.getUint16(lo+28,true),raw=u.slice(s,s+cs);
    const out=me===0?raw:new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    return importXml(new TextDecoder().decode(out),name)}
  throw Error('mxl');
}

/* ---------- Matching ---------- */
const med=a=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y);return s[s.length>>1]};
function refEvents(p,mode){ /* mode: both | rh | lh */
  prep(p);const all=[];p.hands.forEach((h,hi)=>{if(mode==='rh'&&hi||mode==='lh'&&!hi)return;h.forEach((e,ei)=>{if(!e.rest)all.push([e,hi,ei])})});all.sort((a,b)=>a[0].b-b[0].b);
  const r=[];for(const[e,hi,ei]of all){const ns=[];e.notes.forEach((n,ni)=>{if(!n.tie)ns.push({m:n.m,h:hi,e:ei,n:ni})});if(!ns.length)continue;
    let c=r[r.length-1];if(!c||e.b-c.b>.008){c={b:e.b,bar:e.bar,ns:[],opt:null};r.push(c)}c.ns.push(...ns);
    if(e.gr||e.tr){c.opt||=new Set();e.gr?.forEach(n=>c.opt.add(n.m));if(e.tr)e.notes.forEach(n=>{for(let q=-2;q<3;q++)c.opt.add(n.m+q)})}}
  r.forEach(e=>{e.s=new Set(e.ns.map(n=>n.m))});return r;
}
/* ---------- Melody index: finds likely pieces fast, so only a few need full alignment ---------- */
const GR=49*49*49,gkey=(a,b,c,d)=>{const x=b-a,y=c-b,z=d-c;return x<-24||x>24||y<-24||y>24||z<-24||z>24||(!x&&!y&&!z)?-1:((x+24)*49+y+24)*49+z+24};
function linesOf(p){const L=[],hi=R=>R.map(e=>Math.max(...e.s)),lo=R=>R.map(e=>Math.min(...e.s));const b=refEvents(p,'both');L.push(hi(b));if(p.hands[1].length){L.push(lo(b));const r=refEvents(p,'rh'),l=refEvents(p,'lh');if(r.length)L.push(hi(r));if(l.length)L.push(hi(l),lo(l))}return L}
/* Fingerprint: one bit for every pair of notes heard together, and one for every note followed by another in the next onset */
const FP=242*2,pbit=(B,o,x,y,set)=>{const i=x*88+y,w=o+(i>>5);if(set)B[w]|=1<<(i&31);else return B[w]>>>(i&31)&1};
function pairs(cl,add){for(let i=0;i<cl.length;i++){const a=cl[i].slice(0,8),b=(cl[i+1]||[]).slice(0,8);for(const x of a){for(const y of a)if(x<y)add(0,x,y);for(const y of b)add(242,x,y)}}}
function byFingerprint(ix,notes,max){
  const Q=new Map();pairs(cluster(notes).map(c=>c.ns.map(n=>n.m-21).filter(m=>m>=0&&m<88)),(o,x,y)=>{const k=o*8000+x*88+y;Q.set(k,(Q.get(k)||0)+1)});
  let q=[...Q].sort((a,b)=>b[1]-a[1]).slice(0,260).map(([k,c])=>{const o=k>=242*8000?242:0,r=k-o*8000;return[o,Math.floor(r/88),r%88,Math.min(2,Math.sqrt(c))]});if(q.length<5)return[];
  const T=q.reduce((s,x)=>s+x[3],0),out=[],H=new Float32Array(41);
  for(let p=0;p<ix.pieces.length;p++){const o0=p*FP;let sum=0,best=-1,bk=0;
    for(let k=-20;k<=20;k++){let h=0;for(const[o,x,y,w]of q){const a=x-k,b=y-k;if(a>=0&&b>=0&&a<88&&b<88){const i=a*88+b;if(ix.fp[o0+o+(i>>5)]>>>(i&31)&1)h+=w}}H[k+20]=h;sum+=h;if(h>best+(k?.01*T:0)||(!k&&h>=best-.01*T)){best=h;bk=k}}
    /* compare with how often this piece would match by chance (other keys) */
    const r=Math.min(.6,Math.max(.01,(sum-best)/40/T)),f=best/T;let k2=0,h2=-1;for(let k=-20;k<=20;k++)if(k!==bk&&H[k+20]>h2){h2=H[k+20];k2=k}
    if(f>r)out.push([T*(f*Math.log(.8/r)+(1-f)*Math.log(.2/(1-r))),p,[...new Set([bk,0,...(h2>.85*best?[k2]:[])])]])}
  return out.sort((a,b)=>b[0]-a[0]).slice(0,max).map(([,p,ks])=>({p:ix.pieces[p],ks}))}
/* Parsed notes are dropped again after indexing; they are rebuilt when a piece is needed */
async function buildIndex(pieces,tick){
  const G=[],P=[],fp=new Uint32Array(pieces.length*FP);let t=Date.now();for(let i=0;i<pieces.length;i++){const p=pieces[i],had=p.hands,seen=new Set();for(const l of linesOf(p))for(let j=0;j+3<l.length;j++){const g=gkey(l[j],l[j+1],l[j+2],l[j+3]);if(g<0)continue;const v=i*128+l[j],u=g*400000+v;if(seen.has(u))continue;seen.add(u);G.push(g);P.push(v)}
    pairs(refEvents(p,'both').map(e=>[...e.s].map(m=>m-21).filter(m=>m>=0&&m<88)),(o,x,y)=>pbit(fp,i*FP+o,x,y,1));if(!had&&p.bl)p.hands=null;if(tick&&Date.now()-t>14){await tick(i/pieces.length);t=Date.now()}}
  const st=new Uint32Array(GR+1);for(const g of G)st[g+1]++;for(let i=0;i<GR;i++)st[i+1]+=st[i];const at=st.slice(),po=new Uint32Array(G.length);G.forEach((g,i)=>{po[at[g]++]=P[i]});return{pieces,st,po,fp}}
function candidates(ix,notes,max){
  const C=cluster(notes),V=new Map();const ls=[C.map(c=>Math.max(...c.ns.map(n=>n.m))),C.map(c=>Math.min(...c.ns.map(n=>n.m)))];
  const step=Math.max(1,Math.floor(C.length/500));
  for(const l of ls)for(let j=0;j+3<l.length;j+=step)for(const q of[[0,1,2,3],[0,2,3,4],[0,1,3,4],[0,1,2,4]]){if(j+q[3]>=l.length)continue;const g=gkey(...q.map(x=>l[j+x]));if(g<0)continue;const a=ix.st[g],b=ix.st[g+1];if(b===a)continue;const w=(q[3]===3?1:.4)/Math.sqrt(b-a);
    for(let i=a;i<b;i++){const v=ix.po[i],k=l[j]-(v&127);if(k<-28||k>28)continue;const u=(v>>7)*64+k+32;V.set(u,(V.get(u)||0)+w)}}
  const by=new Map();for(const[u,w]of[...V].sort((a,b)=>b[1]-a[1])){const i=u>>6,k=(u&63)-32;let e=by.get(i);if(!e){if(by.size>=max)continue;by.set(i,e=[])}if(e.length<2)e.push(k)}
  return[...by].map(([i,ks])=>({p:ix.pieces[i],ks}))}
function cluster(notes){const c=[];for(const n of notes){const l=c[c.length-1];if(l&&n.t-l.t<.06&&!l.ns.some(x=>x.m===n.m))l.ns.push(n);else c.push({t:n.t,ns:[n]})}return c}
function simil(R,rn,P,k,opt){let hit=0,free=0;for(const n of P)if(R.has(n.m-k))hit++;else if(opt&&opt.has(n.m-k))free++;const ur=rn-hit,up=P.length-hit-free,s=Math.min(ur,up);
  let sub=.6;if(rn===1&&P.length===1&&!hit){const d=Math.abs(P[0].m-k-[...R][0]);sub=d>12?.95:d>4?.75:.6}
  return hit-sub*s-.5*(ur-s)-.5*(up-s)}
const JUMP=2.6;
/* Sequence alignment. Reference start/end are free; going back (repeat, restart) costs JUMP. */
function align(R,C,k,trace,spb){
  const I=R.length,J=C.length,W=J+1;let prev=new Float32Array(I+1),cur=new Float32Array(I+1),pp=null;
  const tb=trace&&new Int32Array((I+1)*W),lb=trace&&new Float32Array((I+1)*W).fill(-1),lt=trace&&new Float32Array((I+1)*W);
  let bestI=0,bestV=0;const pB=[0],pBI=[0];
  for(let j=1;j<=J;j++){const P=C[j-1].ns,np=P.length,gp=.5*np;
    cur[0]=prev[0]-gp;if(trace){tb[j]=2}
    let bv=cur[0],bi=0;const roll=j>1&&C[j-1].t-C[j-2].t<.22,U=roll&&C[j-2].ns.concat(P),jb=pB[j-1]-JUMP,jbi=pBI[j-1];
    for(let i=1;i<=I;i++){const r=R[i-1],rn=r.ns.length,s=simil(r.s,rn,P,k,r.opt);
      const pen=(pi,pj)=>{if(!spb)return 0;const z=pi*W+pj;if(lb[z]<0)return 0;const db=r.b-lb[z];if(db<=0)return 0;return .3*Math.min(1,Math.abs(Math.log2(Math.max(.02,C[j-1].t-lt[z])/(db*spb))))};
      let v=prev[i-1]+s-(trace?pen(i-1,j-1):0),o=1;
      const a=cur[i-1]-.5*rn;if(a>v){v=a;o=3}
      const e=prev[i]-gp;if(e>v){v=e;o=2}
      if(pp&&roll&&rn>1){const q=pp[i-1]+simil(r.s,rn,U,k,r.opt)-.05;if(q>v){v=q;o=4}}
      const q=jb+s;if(q>v){v=q;o=5+jbi}
      cur[i]=v;if(v>bv+1e-4){bv=v;bi=i}
      if(trace){const z=i*W+j;tb[z]=o;const f=o===3?(i-1)*W+j:o===2?i*W+j-1:-1;if(f>=0){lb[z]=lb[f];lt[z]=lt[f]}else{lb[z]=r.b;lt[z]=C[j-1].t}}
    }
    pB.push(bv);pBI.push(bi);bestV=bv;bestI=bi;const t=pp||new Float32Array(I+1);pp=prev;prev=cur;cur=t;
  }
  if(!trace)return{score:bestV};
  const ops=[];let i=bestI,j=J;
  while(j>0){const o=tb[i*W+j];if(i===0||o===2){ops.push({p:j-1});j--}else if(o===3){ops.push({r:i-1});i--}
    else if(o===1){ops.push({r:i-1,p:j-1});i--;j--}else if(o===4){ops.push({r:i-1,p:j-1,p0:j-2});i--;j-=2}
    else{ops.push({r:i-1,p:j-1,jump:1});i=o-5;j--}}
  return{score:bestV,ops:ops.reverse()};
}
function shiftsFor(R,notes){const h=new Float32Array(128);for(const e of R)for(const n of e.ns)h[n.m]++;const q=[];
  for(let k=-26;k<=26;k++){let s=0;for(const n of notes){s+=h[n.m-k]||0}q.push([s,k])}
  q.sort((a,b)=>b[0]-a[0]||Math.abs(a[1])-Math.abs(b[1]));const o=new Set([0]);for(const[,k]of q){if(o.size>5)break;o.add(k)}return[...o]}
function quick(p,mode,notes,ks){
  const R=p['_'+mode]||=refEvents(p,mode);if(!R.length)return null;
  const lo=mode==='rh'?Math.min(...R.flatMap(e=>e.ns.map(n=>n.m)))-2:-99,hi=mode==='lh'?Math.max(...R.flatMap(e=>e.ns.map(n=>n.m)))+2:999;let best=null;
  for(const k of ks||shiftsFor(R,notes)){
    const ns=notes.filter(n=>n.m-k>=lo&&n.m-k<=hi);if(ns.length<Math.max(3,.3*notes.length))continue;
    const C=cluster(ns),{score}=align(R,C,k);
    let v=score/ns.length-(k?k%12?.03:.015:0)-.12*(1-ns.length/notes.length);
    if(!best||v>best.v)best={v,k,mode,ns,C,R,p};
  }
  return best;
}
/* Notes that are overtones of a stronger sounding note, or a double trigger */
function isGhost(n,all){return all.some(o=>o!==n&&(([12,19,24,28,31,36].includes(n.m-o.m)&&o.t<=n.t+.04&&o.t+o.d>n.t&&n.a<Math.min(.62,o.a*.95))||(o.m===n.m&&n.t>o.t&&(n.t-o.t<.13||n.t-o.t-o.d<.15&&(n.p??1)<.85))))||(n.p??1)<.5||n.a<.4&&(n.p??0)<.9&&n.p!=null}
/* Overtones are dropped up front, unless the piece itself writes that octave (then they may be real) */
const overtone=(n,all)=>all.some(o=>o!==n&&[12,19,24,28,31,36].includes(n.m-o.m)&&o.t<=n.t+.04&&o.t+o.d>n.t&&n.a<Math.min(.62,o.a*.95));
function detail(q,probe){
  const{R,C,k,p}=q;let r=align(R,C,k,true,0);
  const slope=ops=>{const s=[];let l=null;for(const o of ops){if(o.r!=null&&o.p!=null){if(l&&!o.jump&&R[o.r].b>l.b)s.push((C[o.p].t-l.t)/(R[o.r].b-l.b));l={b:R[o.r].b,t:C[o.p].t}}}return med(s)};
  let spb=slope(r.ops);if(spb>0)r=align(R,C,k,true,spb);
  const passes=[];let cur=null,lastR=-1;const all=q.ns;
  const start=()=>{cur={items:[],pairs:[]};passes.push(cur)};start();
  const miss=i=>R[i].ns.forEach(n=>cur.items.push({s:'miss',ref:n,b:R[i].b,ev:i}));
  /* grace notes and trills written near this spot are never mistakes */
  const orn=(n,i)=>{for(let q=Math.max(0,i-2);q<=Math.min(R.length-1,i+2);q++)if(R[q].opt?.has(n.m-k))return true;return false};
  for(const o of r.ops){
    if(o.jump){if(o.r>lastR&&R[o.r].b-(R[lastR]?.b??0)<=8)for(let i=lastR+1;i<o.r;i++)miss(i);else if(lastR>=0)start()}
    if(o.p==null){miss(o.r);lastR=o.r;continue}
    const P=(o.p0!=null?C[o.p0].ns:[]).concat(C[o.p].ns);
    if(o.r==null){P.forEach(n=>{if(!isGhost(n,all)&&!orn(n,Math.max(0,lastR)))cur.items.push({s:'extra',n,t:n.t})});continue}
    const e=R[o.r],un=[];let hit=0,tm=Infinity;const left=e.ns.slice();
    for(const n of P){const i=left.findIndex(x=>x.m===n.m-k);if(i>=0){cur.items.push({s:'ok',ref:left[i],n,b:e.b,ev:o.r,t:n.t});left.splice(i,1);hit++;tm=Math.min(tm,n.t)}else un.push(n)}
    for(const n of un.sort((a,b)=>b.a-a.a)){if(isGhost(n,all)||orn(n,o.r))continue;
      let bi=0;left.forEach((x,i)=>{if(Math.abs(x.m-n.m+k)<Math.abs(left[bi].m-n.m+k))bi=i});
      if(left.length&&Math.abs(left[bi].m-n.m+k)<=9){cur.items.push({s:'wrong',ref:left[bi],n,b:e.b,ev:o.r,t:n.t});left.splice(bi,1);tm=Math.min(tm,n.t)}
      else cur.items.push({s:'extra',n,t:n.t,b:e.b})}
    for(const x of left){const masked=e.ns.some(y=>[12,19,24,x.m<40?-12:12].includes(x.m-y.m)&&!left.includes(y));cur.items.push({s:masked?'unsure':'miss',ref:x,b:e.b,ev:o.r})}
    if(tm<Infinity)cur.pairs.push({b:e.b,t:tm,ev:o.r});lastR=o.r;
  }
  /* a whole stretch left out (a first ending, a cut) is a skip, not a string of missed notes */
  for(const s of passes){const on=new Set(s.pairs.map(x=>x.ev)),L0=p.ts[0]*4/p.ts[1];if(!s.pairs.length)continue;const a=s.pairs[0].ev,z=s.pairs[s.pairs.length-1].ev;
    for(let i=a;i<z;i++){if(on.has(i))continue;let j=i;while(j<z&&!on.has(j))j++;if(j-i>=4&&R[j].b-R[i].b>=L0*.9){const cut=new Set();for(let q=i;q<j;q++)cut.add(q);s.items=s.items.filter(x=>!(x.s==='miss'&&cut.has(x.ev)))}i=j}}
  for(const s of passes)timing(s,spb||60/p.bpm);
  /* chords rolled in with grace notes have no single exact moment: do not judge their timing */
  for(const s of passes)for(const x of s.pairs)if(R[x.ev].opt)x.f=null;
  /* Second listen: a note marked missing or unclear counts as played if the audio shows its onset there */
  if(probe)for(const s of passes)if(s.pairs.length)for(const x of s.items){if(x.s!=='miss'&&x.s!=='unsure')continue;const t=s.tAt(x.b),m=x.ref.m+k,on=probe(m,t)[0];
    if(on>=.4&&on>=.8*Math.max(probe(m-1,t)[0],probe(m+1,t)[0])){x.s='ok';x.t=t;x.n={t,d:.15,m,a:.4,p:on}}}
  const good=passes.filter(s=>s.pairs.length);
  good.forEach(s=>{const c={ok:0,wrong:0,miss:0,extra:0,unsure:0,late:0,early:0};s.items.forEach(x=>{c[x.s]++;});s.pairs.forEach(x=>{if(x.f)c[x.f]++});s.c=c;
    s.pitch=c.ok/Math.max(1,c.ok+c.wrong+c.miss+c.extra);s.rhythm=1-(c.late+c.early)/Math.max(1,s.pairs.length);s.b0=s.pairs[0].b;s.b1=s.pairs[s.pairs.length-1].b});
  return{...q,passes:good,spb,raw:r.score};
}
/* Bring back possible overtones at pitches the score uses: they may be real notes over a held bass */
function restore(q,all){const w=new Set(q.R.flatMap(e=>e.ns.map(n=>n.m+q.k))),ns=all.filter(n=>q.ns.includes(n)||w.has(n.m)&&overtone(n,all));return ns.length===q.ns.length?q:{...q,ns,C:cluster(ns)}}
/* Share of each hand's written notes that were heard */
function handHits(d){const h=[0,0],n=[0,0];d.passes.forEach(s=>s.items.forEach(x=>{if(x.ref){n[x.ref.h]++;if(x.s==='ok'||x.s==='unsure')h[x.ref.h]++}}));return h.map((v,i)=>v/Math.max(1,n[i]))}
/* Local tempo curve by weighted regression; each onset is judged against its neighbours */
function timing(s,spb){
  const P=s.pairs;P.forEach((x,i)=>{let W=0,B=0,T=0,BB=0,BT=0;const span=4.5;
    for(let j=Math.max(0,i-10);j<Math.min(P.length,i+11);j++){if(j===i)continue;const d=Math.abs(P[j].b-x.b)/span;if(d>=1)continue;const w=(1-d**3)**3,b=P[j].b-x.b;W+=w;B+=w*b;T+=w*P[j].t;BB+=w*b*b;BT+=w*b*P[j].t}
    const den=W*BB-B*B;let sl=spb,ic=null;if(W>0){if(den>1e-6&&P.length>4)sl=(W*BT-B*T)/den;if(!(sl>spb*.4&&sl<spb*2.5))sl=spb;ic=(T-sl*B)/W}
    x.sl=sl;x.pt=ic??x.t;x.dev=x.t-x.pt});
  P.forEach((x,i)=>{const th=Math.max(.085,.2*x.sl);const edge=i===0||i===P.length-1;if(P.length>4&&!edge&&Math.abs(x.dev)>th)x.f=x.dev>0?'late':'early'});
  s.spb=med(P.map(x=>x.sl));
  const bAt=t=>{if(!P.length)return 0;let i=0;while(i<P.length-1&&P[i+1].t<=t)i++;const a=P[i],c=P[i+1];if(t<a.t)return a.b-(a.t-t)/s.spb;if(!c)return a.b+(t-a.t)/s.spb;return a.b+(c.b-a.b)*(t-a.t)/Math.max(.01,c.t-a.t)};
  s.bAt=bAt;s.tAt=b=>{if(!P.length)return 0;let i=0;while(i<P.length-1&&P[i+1].b<=b+.001)i++;const a=P[i],c=P[i+1];if(!c||b<a.b)return a.t+(b-a.b)*s.spb;return a.t+(c.t-a.t)*(b-a.b)/(c.b-a.b)};s.items.forEach(x=>{if(x.b==null)x.b=Math.max(0,bAt(x.t))});
}
/* opts: piece ('auto' or id), mode ('auto'|'both'|'rh'|'lh') ; pieces: list */
const shortlist=(ix,notes,n)=>{const L=candidates(ix,notes,n);for(const c of byFingerprint(ix,notes,n)){const e=L.find(x=>x.p===c.p);if(!e)L.push(c);else e.ks=[...new Set([...e.ks,...c.ks])]}return L};
/* scales and exercises are made of patterns found everywhere, so the index alone can overlook them */
const withBasics=(L,pieces)=>L.concat(pieces.filter(p=>(p.id==='scale'||p.id==='hanon')&&!L.some(x=>x.p===p)).map(p=>({p})));
function identify(all,pieces,opts={}){
  /* long recordings: while listening use the latest notes; afterwards identify from excerpts, then align the whole once */
  let plan=null;
  if(all.length>280&&!opts.plan){
    if(opts.live)all=all.slice(-220);
    else{const v=new Map(),N=all.length;for(const f of[0,.45,.8]){const a=Math.min(Math.floor(N*f),N-180),r=identify(all.slice(a,a+180),pieces,{...opts,live:true,plan:1,probe:null});r?.top.forEach(q=>{const k=q.p.id+'|'+q.mode+'|'+q.k,o=v.get(k)||{p:q.p,ks:[q.k],ms:[q.mode],w:0};o.w+=q.conf;v.set(k,o)})}
      plan=[...v.values()].sort((a,b)=>b.w-a.w).slice(0,1).concat([...v.values()].sort((a,b)=>b.w-a.w).slice(1,3).filter((x,i,a)=>x.w>.5*Math.max(...[...v.values()].map(q=>q.w))));if(!plan.length)plan=null}}
  const notes=all.filter(n=>!overtone(n,all));
  if(notes.length<3)return null;
  const one=opts.piece&&opts.piece!=='auto',res=[];
  const list=plan||(one?pieces.filter(p=>p.id===opts.piece).map(p=>({p})):opts.index?withBasics(opts.index.flatMap(ix=>shortlist(ix,notes,opts.live?4:8)),pieces):pieces.map(p=>({p})));
  for(const{p,ks,ms}of list){prep(p);const modes=ms||(!p.hands[1].length?['rh']:opts.mode&&opts.mode!=='auto'?[opts.mode]:['both','rh','lh']);const c={};let b=null;
    for(const m of modes){const q=c[m]=quick(p,m,m==='both'?all:notes,ks);if(q&&m!=='both'&&(!b||q.v>b.v+(m==='lh'?.05:0)))b=q}
    /* both hands count as played only if a good share of each was heard */
    if(c.both&&(!b||modes.length===1))b=c.both;else if(c.both&&c.both.v>.2&&c.both.v>b.v-.45){const h=handHits(detail(c.both));if(Math.min(...h)>=.45)b=c.both}
    if(b)res.push(b)}
  if(!res.length)return null;res.sort((a,b)=>b.v-a.v);if(plan)res.splice(2);
  const top=res.slice(0,4).map(q=>{const d=detail(restore(q,all),opts.probe);const rh=d.passes.reduce((s,x)=>s+x.rhythm*x.pairs.length,0)/Math.max(1,d.passes.reduce((s,x)=>s+x.pairs.length,0));
    d.conf=Math.max(0,Math.min(1,q.v+(q.mode==='both'?.08:0)))*(.8+.2*rh)*Math.min(1,.55+q.ns.length/20)+.06*Math.min(1,d.passes.reduce((s,x)=>Math.max(s,x.c.ok),0)/d.R.reduce((s,e)=>s+e.ns.length,0));return d}).sort((a,b)=>b.conf-a.conf);
  return{best:top[0],top,sure:top[0].conf>=(top[0].mode==='lh'?.66:.42)&&notes.length>=5};
}
if(typeof module!=='undefined')module.exports={prep,buildIndex,candidates,byFingerprint,LIB,identify,parseHand,importMidi,buildPiece,spell,nameOf,refEvents};

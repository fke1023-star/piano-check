{
const $=i=>document.getElementById(i);
const TXT={
zh:{title:'听琴对谱',intro:'弹一段，它会认出是哪首曲子，再把标准谱和你弹的谱上下对齐，逐音标出对错。',upload:'上传录音',demo:'看示例',rec:'开始听',stop:'停止',piece:'曲子',auto:'自动识别',hand:'手',hA:'自动判断',hB:'双手',hR:'右手',hL:'左手',imp:'导入曲谱（MIDI / MusicXML）',del:'删除这份曲谱',
pstd:'听标准',pme:'听我弹的',halt:'停止播放',std:'标准',mine:'你弹的',bar:n=>`第${n}小节`,lw:'应',lm:'漏',lx:'多',late:'晚了',early:'早了',
ok:'弹对',wrong:'弹错',miss:'漏弹',extra:'多弹',unsure:'听不清（不计分）',
fP:'音准',fR:'节奏',fT:'速度（拍/分）',fA:'琴的音高 A4',sample:'示例演奏，不是你的录音',you:'识别结果',noid:'没认出来',found:n=>`找到 ${n} 首`,total:n=>`曲库共 ${n} 首`,findp:'搜索，如 车尔尼、K.545',find:'搜索曲库',gU:'我导入的',gS:'儿歌与基础练习',gA:'初级（约1–3级）',gB:'中级（约4–6级）',gC:'高级（约7–10级）',get:'安装成 APP：',getA:'安卓',getL:'下载 APK',getI:'iPhone：用 Safari 打开本页，点分享按钮，选“添加到主屏幕”',gO:'其他作曲家',credt:'曲谱来源与许可',credp:'以下曲谱改编自 Mutopia Project 和肖邦研究院（NIFC，chopinscores.org），编者与许可如下；改编数据按相同方式共享（CC BY-SA 4.0）。',noid2:'可能不在曲库里。可以在上面手动选曲，或导入它的曲谱。下面是最接近的一首。',ready:'选好的标准谱',shift:n=>`你弹的比标准谱${n>0?'高':'低'}${Math.abs(n)%12?Math.abs(n)+'个半音':Math.abs(n)/12+'个八度'}，已对齐后再比较`,hands:{both:'双手',rh:'右手',lh:'左手'},
cand:'也可能是：',passes:'弹了几遍：',pass:(i,a,b)=>`第${i}遍（${a}–${b}小节）`,lh:n=>n?`要改的地方（${n}）`:'没有弹错的音',lh0:'要改的地方',none:'开始听或上传录音后，这里会列出每个错音。',
at:(b,t)=>`第${b}小节第${t}拍`,eW:(a,b)=>`弹了 ${a}，应为 ${b}`,eM:a=>`漏了 ${a}`,eX:a=>`多弹了 ${a}`,eL:ms=>`晚了约 ${ms} 毫秒`,eE:ms=>`早了约 ${ms} 毫秒`,
loading:p=>`正在加载识别模型 ${p}%`,listening:'正在听……弹完按“停止”',live:n=>`正在听……像是《${n}》`,work:p=>`正在分析 ${p}%`,done:'分析完成',quiet:'声音太小或没听到琴声。把手机或电脑靠近钢琴再试一次。',few:'听到的音太少，至少弹 5 个音。',mic:'这里用不了麦克风。请在电脑或手机浏览器里打开本页并允许麦克风，或先用录音软件录好再上传。',badf:'这个文件读不出声音。请换 mp3、m4a 或 wav。',badm:'这份曲谱读不了。支持 .mid、.musicxml、.xml、.mxl。',mod:'识别模型没加载成功，请检查网络后重试。',imported:n=>`已导入《${n}》`,
tips:'效果最好的做法：设备离琴 1 米内，环境安静，从头弹到尾。踩踏板很多、或和弦很密时，可能会误报个别音。录音只在你的设备上分析，不会上传。'},
en:{title:'Piano check',intro:'Play something. It works out which piece it is, then lines up the standard score with what you played and marks every note.',upload:'Upload a recording',demo:'Show example',rec:'Start listening',stop:'Stop',piece:'Piece',auto:'Recognise automatically',hand:'Hands',hA:'Detect',hB:'Both',hR:'Right',hL:'Left',imp:'Import a score (MIDI / MusicXML)',del:'Delete this score',
pstd:'Play standard',pme:'Play mine',halt:'Stop playback',std:'Standard',mine:'You played',bar:n=>`Bar ${n}`,lw:'want',lm:'missed',lx:'extra',late:'late',early:'early',
ok:'Correct',wrong:'Wrong',miss:'Missed',extra:'Extra',unsure:'Unclear (not scored)',
fP:'Notes',fR:'Rhythm',fT:'Tempo (bpm)',fA:'Piano tuned to A4',sample:'Example performance, not your recording',you:'Recognised',noid:'Not recognised',found:n=>`${n} found`,total:n=>`${n} pieces in the library`,findp:'Search, e.g. Czerny, K. 545',find:'Search the library',gU:'My imports',gS:'Songs and first exercises',gA:'Beginner (about grades 1–3)',gB:'Intermediate (about grades 4–6)',gC:'Advanced (about grades 7–10)',get:'Install as an app:',getA:'Android',getL:'download the APK',getI:'iPhone: open this page in Safari, tap Share, then “Add to Home Screen”',gO:'other composers',credt:'Score sources and licences',credp:'These scores are adapted from the Mutopia Project and the Fryderyk Chopin Institute (NIFC, chopinscores.org); editors and licences are listed. The adapted data is shared alike (CC BY-SA 4.0).',noid2:'It may not be in the library. Pick the piece above, or import its score. The closest match is shown below.',ready:'Standard score',shift:n=>`You played ${Math.abs(n)%12?Math.abs(n)+' semitone'+(Math.abs(n)>1?'s':''):Math.abs(n)/12+' octave'+(Math.abs(n)>12?'s':'')} ${n>0?'higher':'lower'}; lined up before comparing`,hands:{both:'both hands',rh:'right hand',lh:'left hand'},
cand:'Or maybe:',passes:'Attempts:',pass:(i,a,b)=>`Attempt ${i} (bars ${a}–${b})`,lh:n=>n?`What to fix (${n})`:'No wrong notes',lh0:'What to fix',none:'Start listening or upload a recording, and each mistake will be listed here.',
at:(b,t)=>`Bar ${b}, beat ${t}`,eW:(a,b)=>`played ${a}, should be ${b}`,eM:a=>`missed ${a}`,eX:a=>`extra ${a}`,eL:ms=>`about ${ms} ms late`,eE:ms=>`about ${ms} ms early`,
loading:p=>`Loading the listening model ${p}%`,listening:'Listening… press Stop when you finish',live:n=>`Listening… sounds like ${n}`,work:p=>`Analysing ${p}%`,done:'Analysis finished',quiet:'Too quiet, or no piano heard. Move the device closer to the piano and try again.',few:'Too few notes. Play at least 5.',mic:'The microphone is not available here. Open this page in a computer or phone browser and allow the microphone, or record in another app and upload the file.',badf:'No sound could be read from this file. Try mp3, m4a or wav.',badm:'This score could not be read. Use .mid, .musicxml, .xml or .mxl.',mod:'The listening model did not load. Check the connection and try again.',imported:n=>`Imported ${n}`,
tips:'For best results keep the device within 1 metre of the piano, in a quiet room, and play from start to end. Heavy pedal or very dense chords can cause a few false marks. Recordings are analysed on your device and are not uploaded.'}};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('pc_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('pc_'+k,JSON.stringify(v))}catch{}}};
const S={lang:store.get('lang','zh'),piece:store.get('piece','auto'),mode:store.get('mode','auto'),user:store.get('user',[]),notes:null,sample:false,res:null,pick:null,pass:0,L:null,tune:null,rec:null,msg:null};
const t=(k,...a)=>{const v=TXT[S.lang][k];return typeof v==='function'?v(...a):v};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let BIG=[];const all=()=>LIB.concat(BIG,S.user),pn=p=>S.lang==='zh'?p.zh:p.en;
/* the graded repertoire loads after the page; recognition waits for it */
let ix=null,uix=null;const lib=(async()=>{const r=await fetch('library.json');if(!r.ok)throw Error('library');BIG=await r.json();selects();ix=await buildIndex(LIB.concat(BIG),()=>new Promise(r=>setTimeout(r)))})().catch(e=>{console.error(e)});
const uindex=async()=>{uix=S.user.length?await buildIndex(S.user):null};
const say=(k,...a)=>{S.msg=[k,a];$('msg').textContent=k?t(k,...a):''};

/* keyboard */
{let s='',x=0;const W=[],B=[];for(let m=21;m<109;m++){const b=[1,3,6,8,10].includes(m%12);if(b)B.push([m,x-2.9]);else{W.push([m,x]);x+=10}}
 s=W.map(([m,x])=>`<rect class="wk" data-m="${m}" x="${x}" width="10" height="60"/>`).join('')+B.map(([m,x])=>`<rect class="bk" data-m="${m}" x="${x}" width="5.8" height="37"/>`).join('');$('kb').innerHTML=s}
const keyEl={};$('kb').querySelectorAll('rect').forEach(r=>keyEl[r.dataset.m]=r);
const light=(m,ms=350,c='hit')=>{const e=keyEl[m];if(!e)return;e.classList.add(c);clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('hit','good'),ms)};

/* piano sound */
let ac=null,smp=null,playing=null;
const actx=()=>{ac||=new(window.AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac};
const SM={A1:33,Ds2:39,A2:45,Ds3:51,A3:57,Ds4:63,A4:69,Ds5:75,A5:81,Ds6:87,A6:93,Ds7:99};
const samples=()=>smp||=Promise.all(Object.entries(SM).map(async([n,m])=>[m,await actx().decodeAudioData(await(await fetch(`piano/${n}.mp3`)).arrayBuffer())])).catch(e=>{smp=null;throw e});
function tone(sm,m,at,d,out,v=.7){const[b,buf]=sm.reduce((a,c)=>Math.abs(c[0]-m)<Math.abs(a[0]-m)?c:a);const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;s.playbackRate.value=2**((m-b)/12);g.gain.setValueAtTime(v,at);g.gain.setTargetAtTime(0,at+d,.09);s.connect(g).connect(out);s.start(at);s.stop(at+d+.7)}
async function ping(m){actx();light(m,500);const s=await samples();tone(s,m,ac.currentTime+.02,.7,ac.destination)}
function halt(){if(!playing)return;const p=playing;playing=null;cancelAnimationFrame(p.raf);try{p.out.disconnect();p.src?.stop()}catch{}$('cur')?.setAttribute('height',0);labels()}
async function play(kind){
  const was=playing?.kind;halt();if(was===kind)return;const v=view();if(!v.p)return;actx();const rate=+$('rate').value,me={kind};playing=me;labels();
  const real=kind==='me'&&!S.sample&&S.L;let sm;try{sm=real?null:await samples()}catch{playing=null;labels();return}if(playing!==me)return;
  const out=me.out=ac.createGain();out.gain.value=.8;out.connect(ac.destination);const t0=ac.currentTime+.12;let list,end,beat;
  if(kind==='std'){const spb=60/v.p.bpm,b0=v.pass?v.pass.b0:0,b1=v.pass?v.pass.b1+.01:1e9;list=v.hands.flatMap(h=>v.p.hands[h].flatMap(e=>e.b>=b0-.01&&e.b<=b1?e.notes.map(n=>({t:(e.b-b0)*spb,d:e.d*spb*.95,m:n.m})):[]));end=Math.max(...list.map(n=>n.t+n.d));beat=x=>b0+x/spb}
  else{const a=Math.max(0,v.pass.pairs[0].t-.3),z=v.pass.pairs[v.pass.pairs.length-1].t+1.8;list=S.notes.filter(n=>n.t>=a&&n.t<z).map(n=>({...n,t:n.t-a}));end=z-a;beat=x=>v.pass.bAt(x+a);
    if(real){const x=S.L.audio,i0=Math.floor(a*SR),seg=x.slice(i0,Math.min(x.length,Math.floor(z*SR)));let mx=.01;for(const q of seg)if(Math.abs(q)>mx)mx=Math.abs(q);const b=ac.createBuffer(1,Math.max(1,seg.length),SR);b.copyToChannel(seg,0);const s=me.src=ac.createBufferSource();s.buffer=b;s.playbackRate.value=rate;out.gain.value=Math.min(12,.8/mx);s.connect(out);s.start(t0);end=seg.length/SR}}
  if(sm)for(const n of list)tone(sm,n.m,t0+n.t/rate,n.d/rate,out);
  list.sort((a,b)=>a.t-b.t);let i=0;const cur=$('cur');let sysI=-1;
  const step=()=>{if(playing!==me)return;const x=(ac.currentTime-t0)*rate;if(x>end){halt();return}while(i<list.length&&list[i].t<=x){light(list[i].m,Math.min(900,list[i].d*1000/rate));i++}
    const b=beat(Math.max(0,x)),g=geo.findIndex(s=>b>=s.b0&&b<s.b1);if(g>=0&&x>=0){const s=geo[g];cur.setAttribute('x',s.xAt(b)-3);cur.setAttribute('y',s.y);cur.setAttribute('height',s.h);if(g!==sysI){sysI=g;follow(s)}}me.raf=requestAnimationFrame(step)};step();
}
const follow=s=>{const r=$('score').getBoundingClientRect(),y=r.top+s.y;if(y<0||y+s.h>innerHeight)scrollTo({top:scrollY+y-Math.max(20,(innerHeight-s.h)/2),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};

/* view state */
let geo=[];
function view(){const q=S.res?.best;if(q){const ps=q.passes[Math.min(S.pass,q.passes.length-1)];return{p:q.p,q,pass:ps,k:q.k,hands:q.mode==='both'?[0,1]:q.mode==='rh'?[0]:[1]}}
  const p=all().find(p=>p.id===S.piece);if(p)prep(p);return p?{p,hands:S.mode==='rh'?[0]:S.mode==='lh'&&p.hands[1].length?[1]:p.hands[1].length?[0,1]:[0],k:0}:{}}
const barNo=(p,b)=>{let i=0;while(i<p.bars.length-2&&p.bars[i+1]<=b+.01)i++;const pk=p.bars[1]-p.bars[0]<p.ts[0]*4/p.ts[1]-.01;return[i,pk?i:i+1]};
const beatNo=(p,b)=>{const[i]=barNo(p,b),L=p.ts[0]*4/p.ts[1],s=i===0&&p.bars[1]-p.bars[0]<L-.01?p.bars[1]-L:p.bars[i];const x=(b-s)/(4/p.ts[1])+1;return String(Math.round(x*100)/100).replace(/\.\d+$/,m=>Math.abs(+m-.5)<.02?'.5':m)};
function labels(){
  document.documentElement.lang=S.lang==='zh'?'zh-CN':'en';document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));$('lang').textContent=S.lang==='zh'?'English':'中文';
  $('rec').textContent=t(S.rec?'stop':'rec');$('rec').classList.toggle('on',!!S.rec);$('pstd').textContent=t(playing?.kind==='std'?'halt':'pstd');$('pme').textContent=t(playing?.kind==='me'?'halt':'pme');if(S.msg?.[0])$('msg').textContent=t(S.msg[0],...S.msg[1]);
}
const BY={Bach:'巴赫','Bach 笔记本':'巴赫笔记本',Petzold:'佩措尔德',Mozart:'莫扎特',Beethoven:'贝多芬',Haydn:'海顿',Clementi:'克列门蒂',Kuhlau:'库劳',Czerny:'车尔尼',Burgmüller:'布格缪勒',Schumann:'舒曼',Schubert:'舒伯特',Chopin:'肖邦',Tchaikovsky:'柴可夫斯基',Grieg:'格里格',Mendelssohn:'门德尔松',Debussy:'德彪西',Satie:'萨蒂',Liszt:'李斯特',Rachmaninoff:'拉赫玛尼诺夫',Scarlatti:'斯卡拉蒂',Joplin:'乔普林',Brahms:'勃拉姆斯',Scriabin:'斯克里亚宾',Handel:'亨德尔',Dussek:'杜塞克','Rimsky-Korsakov':'里姆斯基-科萨科夫',Mussorgsky:'穆索尔斯基',Verdi:'威尔第',Bizet:'比才',Field:'菲尔德',Benda:'本达',André:'安德烈',Pleyel:'普莱耶尔',Vanhal:'万哈尔',Alkan:'阿尔康',Pejačević:'佩亚切维奇',Gobbaerts:'戈巴茨',Turpin:'特平',Sousa:'苏萨','J. Strauss II':'小约翰·施特劳斯',Hanon:'哈农',Pachelbel:'帕赫贝尔','Trad.':'传统曲调'};
const by=p=>S.lang==='zh'?BY[p.by]||p.by:p.by==='Bach 笔记本'?'Anna Magdalena Bach notebook':p.by;
/* the advanced list is long, so it is split by composer; composers with few pieces share one group */
const advanced=()=>{const m=new Map();for(const p of BIG)if(p.lv==='C'){if(!m.has(p.by))m.set(p.by,[]);m.get(p.by).push(p)}
  const big=[...m].filter(([,L])=>L.length>=5).sort((a,b)=>b[1].length-a[1].length),rest=[...m].filter(([,L])=>L.length<5).flatMap(([,L])=>L);
  const nat=(a,b)=>a.zh.localeCompare(b.zh,'zh',{numeric:true}),op=p=>{const x=/(?:Op\.|BWV )(\d+)(?:[^\d]*(\d+))?/.exec(p.en);return x?+x[1]*100+(+x[2]||0):1e6};
  return[...big.map(([,L])=>[t('gC')+' · '+by(L[0]),L.sort((a,b)=>op(a)-op(b)||nat(a,b))]),[t('gC')+' · '+t('gO'),rest]]};
const label=p=>{const n=pn(p),b=by(p);return n+(b&&!n.includes(b)?' — '+b:'')};
function selects(){const q=$('find').value.trim().toLowerCase().replace(/\s+/g,' '),hit=p=>!q||q.split(' ').every(w=>(p.zh+' '+p.en+' '+p.by+' '+(BY[p.by]||'')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(w.normalize('NFD').replace(/[\u0300-\u036f]/g,'')));
  const groups=[['gU',S.user],['gS',LIB],...['A','B'].map(l=>['g'+l,BIG.filter(p=>p.lv===l)]),...advanced()];let n=0;
  $('piece').innerHTML=`<option value="auto">${t('auto')}</option>`+groups.map(([g,L])=>{const o=L.filter(p=>hit(p)||p.id===S.piece);n+=L.filter(hit).length;return o.length?`<optgroup label="${esc(TXT.zh[g]?t(g):g)}">`+o.map(p=>`<option value="${p.id}">${esc(label(p))}</option>`).join('')+'</optgroup>':''}).join('');
  $('found').textContent=q?t('found',n):t('total',all().length);$('find').placeholder=t('findp');$('piece').value=S.piece;$('mode').value=S.mode;$('del').hidden=!S.user.some(p=>p.id===S.piece)}
function render(live){
  labels();const v=view(),q=v.q,p=v.p,ps=v.pass;$('pstd').disabled=!p||!!S.rec;$('pme').disabled=!ps||!!S.rec;
  if(!p){$('name').textContent='';$('sub').textContent='';$('fig').innerHTML='';$('score').innerHTML='';$('chips').hidden=$('passes').hidden=true;$('key').innerHTML='';$('lh').textContent=t('lh0');$('errs').innerHTML=`<li>${t('none')}</li>`;return}
  const sure=!q||S.res.sure||S.piece!=='auto'||S.pick;
  $('name').textContent=sure?pn(p):t('noid');
  $('sub').textContent=!q?t('ready'):[S.sample&&t('sample'),!sure?t('noid2')+' '+pn(p):pn(p).includes(by(p))?'':by(p),t('hands')[q.mode],q.k&&t('shift',q.k)].filter(Boolean).join(S.lang==='zh'?'，':' · ').replace('，，','，');
  if(ps){const c=ps.c,F=[['fP',Math.round(ps.pitch*100)+'%'],['fR',Math.round(ps.rhythm*100)+'%'],['fT',Math.round(60/ps.spb)]];if(S.tune!=null&&!live)F.push(['fA',(440*2**(S.tune/1200)).toFixed(0)+' Hz']);
    $('fig').innerHTML=F.map(([k,x])=>`<div><dt>${t(k)}</dt><dd>${x}</dd></div>`).join('');
    $('key').innerHTML=['ok','wrong','miss','extra','unsure'].filter(k=>c[k]||k!=='unsure').map(k=>`<span style="color:var(--${{wrong:'bad',unsure:'soft'}[k]||k})"><b>${t(k)}</b> ${c[k]}</span>`).join('');
  }else{$('fig').innerHTML='';$('key').innerHTML=''}
  const alt=q&&S.piece==='auto'&&!live&&!S.sample?S.res.top.filter(x=>x.p!==p&&x.conf>.22).slice(0,3):[];$('chips').hidden=!alt.length;$('chips').innerHTML=t('cand')+alt.map(x=>`<button data-p="${x.p.id}">${esc(pn(x.p))}</button>`).join('');
  const many=q&&q.passes.length>1;$('passes').hidden=!many;if(many)$('passes').innerHTML=t('passes')+q.passes.map((s,i)=>`<button data-n="${i}" aria-pressed="${s===ps}">${t('pass',i+1,barNo(p,s.b0)[1],barNo(p,s.b1)[1])}</button>`).join('');
  /* bars to draw: all of a short piece, else the part that was played */
  let b0=0,b1=p.bars.length-2;if(b1>(ps?40:200)){if(ps){b0=Math.max(0,barNo(p,ps.b0)[0]-1);b1=Math.min(b1,barNo(p,ps.b1)[0]+4)}else b1=199}
  const r=drawScore(p,{width:Math.floor($('score').clientWidth),hands:v.hands,pass:ps,k:v.k,t,bar0:b0,bar1:b1});$('score').innerHTML=r.svg;geo=r.geo;
  if(!ps){$('lh').textContent=t('lh0');$('errs').innerHTML=`<li>${t('none')}</li>`;return}
  if(live){$('errs').innerHTML='';return}
  const E=[];const nm=(m,b)=>nameOf(spell(m,keyAt(p,barNo(p,b)[0]))),rn=x=>nameOf(p.hands[x.ref.h][x.ref.e].notes[x.ref.n]);
  ps.items.forEach((x,i)=>{if(x.s==='wrong')E.push([x.b,i,'bad',t('eW',nm(x.n.m-v.k,x.b),rn(x))]);if(x.s==='miss')E.push([x.b,i,'miss',t('eM',rn(x))]);if(x.s==='extra')E.push([x.b,i,'extra',t('eX',nm(x.n.m-v.k,x.b))])});const nE=E.length;
  ps.pairs.forEach(x=>{if(x.f)E.push([x.b,-1,'soft',t(x.f==='late'?'eL':'eE',Math.round(Math.abs(x.dev)*100)*10)])});E.sort((a,b)=>a[0]-b[0]);
  $('lh').textContent=t('lh',E.length&&nE?E.length:nE);$('errs').innerHTML=E.map(([b,i,c,s])=>`<li><button data-i="${i}" data-b="${b}"><b style="color:var(--${c})">${t('at',barNo(p,b)[1],c==='extra'?beatNo(p,Math.round(b*2)/2):beatNo(p,b))}</b> ${s}</button></li>`).join('');
}
/* while listening, stay with a piece once it is clear; the final result always searches everything again */
function match(live){if(!live)S.lock=null;const id=S.pick||(live&&S.piece==='auto'&&S.lock?.n>1?S.lock.id:S.piece);S.res=S.notes?identify(S.notes,all(),{piece:id,mode:S.mode,live,index:ix?[ix,uix].filter(Boolean):null,probe:S.L&&!S.sample&&S.L.post?(m,t)=>S.L.probe(m,t):null}):null;const q=S.res?.best;
  if(live&&S.piece==='auto'){if(!q||q.conf<.45||S.notes.length<18)S.lock=null;else S.lock=S.lock?.id===q.p.id?{id:q.p.id,n:S.lock.n+1}:{id:q.p.id,n:1}}
  if(q){let b=0;q.passes.forEach((s,i)=>{if(live||s.pairs.length>=q.passes[b].pairs.length)b=i});S.pass=b;if(!q.passes.length)S.res=null}}
function compute(live){match(live);render(live)}

/* example: right notes from the library with a few typical slips */
function demo(){halt();const p=LIB[0],out=[];p.hands.forEach((h,hi)=>h.forEach((e,i)=>e.notes.forEach(n=>{let tt=.5+e.b*.62+Math.sin(e.b*1.7)*.012+Math.sin(i*7.3+hi)*.012,m=n.m;
  if(!hi){if(e.b===9)m=66;if(e.b===13)return;if(e.b===33)tt+=.2;if(e.b===20)m=62;if(e.b===37)out.push({t:tt+.3,d:.2,m:71,a:.6})}else if(e.b===28)m=41;
  out.push({t:tt,d:e.d*.56,m,a:.7})})));S.notes=out.sort((a,b)=>a.t-b.t);S.sample=true;S.L=null;S.tune=null;S.pick='twinkle';S.piece='auto';selects();compute();say(null)}

/* listening */
const tfReady=()=>new Promise((r,j)=>{if(window.tf)return r();const e=$('tfs');e.addEventListener('load',()=>r());e.addEventListener('error',j);setTimeout(()=>window.tf?r():j(Error('tf')),45000)});
async function engine(){await tfReady();await loadModel(p=>{if(!S.rec)say('loading',Math.round(p*100))})}
function fresh(){halt();S.notes=null;S.res=null;S.pick=null;S.sample=false;S.tune=null;S.pass=0;S.L=new Listener()}
async function finish(){
  const L=S.L;say('work',0);try{await engine();S.notes=await L.analyse(p=>say('work',Math.round(p*100)))}catch(e){console.error(e);say('mod');return}
  await lib;if(L!==S.L)return;if(!S.notes.length){S.notes=null;render();say('quiet');return}
  S.tune=L.tuning(S.notes);compute();say(S.notes.length<5||!S.res?'few':'done');
}
async function start(){
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){say('mic');return}
  fresh();const L=S.L,c=new(window.AudioContext||webkitAudioContext)(),src=c.createMediaStreamSource(st),rs=new Resampler(c.sampleRate),R=S.rec={st,c,on:true};c.resume();
  const feed=x=>{if(!R.on)return;L.add(rs.push(x));let m=0;for(const v of x)if(Math.abs(v)>m)m=Math.abs(v);$('lv').firstElementChild.style.width=Math.min(100,Math.sqrt(m)*110)+'%'};
  try{await c.audioWorklet.addModule('mic-worklet.js');const n=new AudioWorkletNode(c,'mic');n.port.onmessage=e=>feed(e.data);src.connect(n)}
  catch{const n=c.createScriptProcessor(4096,1,1);n.onaudioprocess=e=>feed(e.inputBuffer.getChannelData(0).slice());src.connect(n);n.connect(c.destination)}
  $('lv').hidden=false;render();say('listening');
  try{await engine()}catch{stop();say('mod');return}
  let seen=0;
  while(R.on){const t0=performance.now();if(L.n>SR*.8){let ns;try{ns=await L.analyse()}catch{break}if(!R.on)break;
      /* the newest 0.2 s is still settling */
      const lim=L.n/SR-.2;ns=ns.filter(n=>n.t<lim);ns.filter(n=>n.t>seen).forEach(n=>light(n.m,700,'good'));if(ns.length)seen=ns[ns.length-1].t;
      if(ns.length>=4){S.notes=ns;match(true);if(S.res&&(S.res.sure||S.piece!=='auto')){render(true);say('live',pn(S.res.best.p));const b=S.res.best.passes[S.pass].b1,g=geo.find(s=>b>=s.b0&&b<s.b1);if(g)follow(g)}}}
    await new Promise(r=>setTimeout(r,Math.max(250,900-(performance.now()-t0))))}
}
function stop(){const R=S.rec;if(!R)return;R.on=false;R.st.getTracks().forEach(x=>x.stop());R.c.close();S.rec=null;$('lv').hidden=true;labels()}
async function fromFile(f){stop();fresh();const L=S.L;render();try{const b=await actx().decodeAudioData(await f.arrayBuffer()),n=b.numberOfChannels,x=new Float32Array(b.length);for(let c=0;c<n;c++){const d=b.getChannelData(c);for(let i=0;i<x.length;i++)x[i]+=d[i]/n}
    const rs=new Resampler(b.sampleRate);for(let i=0;i<x.length;i+=65536)L.add(rs.push(x.subarray(i,i+65536)));L.add(rs.push(new Float32Array(2000)))}catch(e){say('badf');return}await finish()}

/* events */
$('rec').onclick=()=>{if(S.rec){stop();finish()}else start()};
$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)fromFile(f)};
$('demo').onclick=()=>{stop();demo()};
$('lang').onclick=()=>{S.lang=S.lang==='zh'?'en':'zh';store.set('lang',S.lang);selects();render()};
$('piece').onchange=e=>{halt();S.piece=e.target.value;S.pick=null;store.set('piece',S.piece);if(S.sample&&S.piece!=='auto'){S.notes=null;S.sample=false}else if(S.sample)S.pick='twinkle';$('del').hidden=!S.user.some(p=>p.id===S.piece);compute()};
let ft;$('find').oninput=()=>{clearTimeout(ft);ft=setTimeout(selects,120)};
$('mode').onchange=e=>{halt();S.mode=e.target.value;store.set('mode',S.mode);compute()};
$('impb').onclick=()=>$('imp').click();
$('imp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const b=await f.arrayBuffer(),n=f.name.replace(/\.[^.]+$/,'');const p=/\.midi?$/i.test(f.name)?importMidi(b,n):/\.mxl$/i.test(f.name)?await importMxl(b,n):importXml(new TextDecoder(new Uint8Array(b)[0]===255?'utf-16le':new Uint8Array(b)[0]===254?'utf-16be':'utf-8').decode(b),n);
  S.user.push(p);save();await uindex();halt();S.piece=p.id;store.set('piece',p.id);if(S.sample){S.notes=null;S.sample=false}S.pick=null;selects();compute();say('imported',n)}catch(err){console.error(err);say('badm')}};
const save=()=>store.set('user',S.user.map(({_both,_rh,_lh,...p})=>p));
$('del').onclick=()=>{S.user=S.user.filter(p=>p.id!==S.piece);save();uindex();S.piece='auto';S.res=null;selects();compute()};
$('pstd').onclick=()=>play('std');$('pme').onclick=()=>play('me');$('rate').onchange=halt;
$('chips').onclick=e=>{const b=e.target.closest('[data-p]');if(b){halt();S.pick=b.dataset.p;compute()}};
$('passes').onclick=e=>{const b=e.target.closest('[data-n]');if(b){halt();S.pass=+b.dataset.n;render()}};
$('kb').onpointerdown=e=>{const m=e.target.dataset.m;if(m)ping(+m)};
const sel=i=>{document.querySelectorAll('.n.sel').forEach(x=>x.classList.remove('sel'));document.querySelector(`.n[data-i="${i}"]`)?.classList.add('sel')};
$('score').onclick=e=>{const g=e.target.closest('[data-i],[data-r]');if(!g)return;const v=view();if(g.dataset.r){const[h,i]=g.dataset.r.split('_');v.p.hands[h][i].notes.forEach(n=>ping(n.m));return}const x=v.pass.items[g.dataset.i];sel(g.dataset.i);ping(x.n?x.n.m:v.p.hands[x.ref.h][x.ref.e].notes[x.ref.n].m)};
$('errs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const g=geo.find(s=>+b.dataset.b>=s.b0&&+b.dataset.b<s.b1);if(g)follow(g);if(b.dataset.i>=0)sel(b.dataset.i)};
let lw=0;const ro=new ResizeObserver(()=>{const w=$('score').clientWidth;if(w&&w!==lw){lw=w;halt();render(!!S.rec)}});
function boot(d){selects();if(d?.notes){S.notes=d.notes;S.sample=!!d.sample;S.pick=d.pick;compute()}else if(S.piece!=='auto')render();else demo();labels();lw=0;ro.observe($('score'))}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({notes:S.sample?null:S.notes,pick:S.pick}));
if(hot?.ready)hot.ready(boot);else boot(hot?.data);
uindex();lib.then(()=>{if(S.piece!=='auto'&&!all().some(p=>p.id===S.piece))S.piece='auto';selects();if(S.piece!=='auto'&&!S.rec||S.notes&&!S.sample)compute();
  $('cred').innerHTML=BIG.map(p=>`<li>${esc(p.en)} — ${esc(p.ed||'Mutopia')}, ${esc(p.lic)}, <a href="${p.src.startsWith('nifc:')?'https://github.com/pl-wnifc/humdrum-chopin-first-editions/blob/master/kern/'+encodeURI(p.src.slice(5))+'.krn':'https://github.com/MutopiaProject/MutopiaProject/tree/master/ftp/'+encodeURI(p.src.replace(/#.*/,'').replace(/\.ly$/,''))}">source</a></li>`).join('')});
/* installed app: hide the install note; website: keep a copy for offline use */
const inApp=location.hostname==='appassets.androidplatform.net';
if(inApp||navigator.standalone||matchMedia('(display-mode: standalone)').matches)$('get').hidden=true;
if(!inApp&&'serviceWorker'in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
if(location.hash==='#selftest')document.body.append(Object.assign(document.createElement('script'),{src:'selftest.js'}));
lib.then(()=>console.info('piano-check ready '+all().length));
window.__S=S;
}

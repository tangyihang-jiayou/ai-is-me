/* AI 竟是我 · A shift is exactly 15 messages plus a demo if you survive. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const cab = $('cabinet'), screen = $('display'), actor = $('actor');
  const choices = [$('left'), $('right')];
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const website = 'https://tangyihang-jiayou.github.io/ai-is-me/';
  const store = {
    get(k) { try { return localStorage.getItem('meow1.' + k) } catch { return null } },
    set(k,v) { try { localStorage.setItem('meow1.' + k,v) } catch {} }
  };
  const params = new URLSearchParams(location.search);
  const shared = /^[1-9]\d{0,9}$/.test(params.get('s')) ? Number(params.get('s')) >>> 0 : 0;
  let challenge = shared ? Math.max(0,Math.min(99999,parseInt(params.get('p'),10)||0)) : null;
  let high = +store.get('best') || 0, muted = store.get('mute') === '1';
  let phase = 'home', deadline = 0, duration, frozen = null, modalAction = null, modalFocus;
  let shift, ticket, lastTick, nextKey, nextTap, lastBeat, toastId, clickId;
  const artwork = {};
  for (const name of ['work','hero','error','win','fire','cup','tired','boss']) {
    const image = new Image();
    image.src = 'assets/'+name+'.webp';
    artwork[name] = image;
  }
  const fx = $('fx'), brush = fx.getContext('2d'), parts = [];
  const palette = ['#ffef35','#fffbe1','#ff503e','#4c66ff','#3bffd4'];
  let aspect = 1;
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio||1,2);
    fx.width = Math.round(fx.clientWidth*ratio);
    fx.height = Math.round(fx.clientHeight*ratio);
    aspect = fx.height/Math.max(1,fx.width);
    brush.setTransform(fx.width/400,0,0,fx.width/400,0,0);
  }).observe(screen);
  // Decorative ink strokes: each ray is a single tapered brush mark.
  const rays = document.querySelector('.lines');
  for(let i=0;i<76;i++){
    const ang = i*2*Math.PI/76;
    const dx = Math.cos(ang), dy = Math.sin(ang), s = i%5===0?3:1.2;
    const r = Math.min(200/Math.abs(dx),(dy<0?300:220)/Math.abs(dy));
    const a = r*(.55+((i*41)%29)*.013);
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d', 'M'+(200+dx*a)+' '+(300+dy*a)+'L'+(200+dx*(r+3)-dy*s)+' '+(300+dy*(r+3)+dx*s)+'l'+(dy*s*2)+' '+(-dx*s*2)+'Z');
    rays.append(path);
  }
  function motion(el,frames,ms,easing='ease-out'){
    if(media.matches||!el.animate) return;
    el.getAnimations().forEach(a=>{if(!a.animationName)a.cancel()});
    el.animate(frames,{duration:ms,easing});
  }
  function pop(el) {
    motion(el,[{scale:'.77',opacity:.36},{scale:'1.13',opacity:1,offset:.68},{scale:1}],230);
  }
  function punch(good) {
    if(good) motion(screen,[{scale:1},{scale:1.026,offset:.25},{scale:1}],200);
    else motion($('bezel'),[0,1,-1,.8,-.8,.6,-.36,.16,0].map(i=>({transform:'translateX('+(i*1.8)+'%) rotate('+i+'deg)'})),315);
  }
  function emit(x,y,kind,n){
    if(media.matches)return;
    for(let i=0;i<n;i++){
      const direction = (Math.random()-.5)*2;
      const shatter = kind==='fail';
      parts.push({x,y:y*aspect,u:direction*(kind==='rain'?70:260),v:kind==='rain'?100+Math.random()*125:-(190+Math.random()*(kind==='key'?190:370)),a:Math.random()*6,w:direction*10,life:1,
        type:kind==='key'||kind==='fail'?'key':kind==='rain'||i%2?'confetti':'star',color:shatter?'#fff5d4':palette[i%palette.length],r:5+Math.random()*9});
    }
    if(parts.length>118) parts.splice(0,parts.length-118);
  }
  function particles(dt){
    if(!parts.length)return;
    brush.clearRect(0,0,400,400*aspect);
    for(let i=parts.length-1;i>=0;i--){
      const p=parts[i];
      p.life-=dt*.94;p.v+=dt*790;p.x+=dt*p.u;p.y+=dt*p.v;p.a+=dt*p.w;
      if(p.life<=0||p.y>400*aspect+15){parts.splice(i,1);continue}
      brush.save();brush.translate(p.x,p.y);brush.rotate(p.a);brush.fillStyle=p.color;
      brush.strokeStyle='#111531';brush.lineWidth=1.8;brush.lineJoin='round';
      brush.globalAlpha=Math.min(1,p.life*2);
      let r=p.r;
      brush.beginPath();
      if(p.type==='key'){
        brush.rect(-r,-r*.84,r*2,r*1.75);brush.fill();brush.stroke();
        brush.fillStyle='#fffbe1';brush.beginPath();brush.rect(-r*.72,-r*.72,r*1.4,r*1.1);
      }else if(p.type==='star'){
        for(let j=0;j<8;j++){const m=r*(j%2?.3:1.1);brush.lineTo(m*Math.sin(j*.7854),m*Math.cos(j*.7854))}
        brush.closePath();
      }else brush.rect(-r*.3,-r*.6,r*.6,r*1.2);
      brush.fill();brush.stroke();brush.restore();
    }
  }
  function clearFx(){parts.length=0;brush.clearRect(0,0,400,400*aspect)}
  function view(name){
    cab.dataset.view=name;cab.className='';clearFx();
    icon('menu',name==='play'?'pause':'question',name==='play'?'暂停':'玩法说明');
    $('easter').textContent='';
  }
  function icon(id, name, label){
    $(id).querySelector('use').setAttribute('href','#'+name);
    $(id).setAttribute('aria-label',label);
  }
  function audio(){
    SFX.mute(muted);
    icon('sound',muted?'quiet':'speaker',muted?'开启声音':'关闭声音');
  }
  function ambience(){
    SFX.music(frozen!==null?'off':phase==='home'?'off':phase==='end'?'result':shift.combo>=3||phase==='rush'?'fever':'play');
  }
  function notify(text){
    clearTimeout(toastId);$('toast').textContent=text;$('toast').hidden=false;
    toastId=setTimeout(()=>$('toast').hidden=true,1900);
  }
  function home(){
    phase='home';view('home');ambience();
    $('best').textContent=challenge??high;
    $('bestLine').childNodes[1].textContent=challenge===null?'最高分 ':'好友得分 ';
    $('startLabel').textContent=challenge===null?'打卡上班':'接受挑战';
  }
  // A challenge link reconstructs both the question deck and the side of each answer.
  function deck(seed){
    const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    const pick=arr=>arr.splice(Math.floor(rng()*arr.length),1)[0];
    const out=[];
    for(let level=1;level<=3;level++){
      const pool=QUESTIONS.filter(q=>q.level===level);
      for(let i=0;i<5;i++){
        const q=level===1 && i===0 && seed%256===1?pool.shift():pick(pool);
        const boss=i===4, first=rng()<.5;
        out.push({...q,boss,options:first?[q.a,q.b]:[q.b,q.a],target:Number(first===boss)});
      }
    }
    return out;
  }
  function setPhase(name,ms){
    phase=name;duration=ms;deadline=performance.now()+ms;
  }
  function start(){
    if(phase!=='home'&&phase!=='end')return;
    let seed=challenge!==null?shared:(Math.random()*4294967295)>>>0 || 1;
    if(!store.get('seen') && challenge===null)seed=((seed&0xffffff00)|1)>>>0;
    store.set('seen',1);
    shift={seed,items:deck(seed),lives:3,score:0,combo:0,max:0,correct:0,total:0,misses:[],taps:0};
    view('play');SFX.play('start');hud();serve();
  }
  function hud(){
    const hearts=document.querySelectorAll('.hearts svg');
    hearts.forEach((el,i)=>el.classList.toggle('empty',i>=shift.lives));
    document.querySelector('.hearts')?.setAttribute('aria-label','剩余'+shift.lives+'条命');
    $('points').textContent=String(shift.score).padStart(4,'0');
    $('streak').hidden=shift.combo<2;
    $('streak').firstChild.textContent=shift.combo+' ';
    $('double').hidden=shift.combo<3;
    cab.classList.toggle('fever',shift.combo>=3);
  }
  function pose(name){
    actor.src=artwork[name].src;
  }
  function comment(head='',sub=''){
    $('comment').firstChild.textContent=head;
    $('comment').lastChild.textContent=sub;
    if(head||sub)pop($('comment'));
  }
  function keyText(i,txt){
    const btn=choices[i],span=btn.firstChild;
    btn.className='key ans '+(i?'aqua':'yellow');
    span.textContent=txt;
    span.style.fontSize=txt.length>=5?'5.9cqw':txt.length===4?'6.65cqw':'';
  }
  function timer(fraction){
    $('meter').style.transform='scaleX('+Math.max(0,fraction)+')';
    const time=(Math.max(0,Math.ceil(fraction*duration/100))/10).toFixed(1);
    if($('seconds').textContent!==time)$('seconds').textContent=time;
  }
  // Keep short quoted prompts intact and break near punctuation when possible.
  function typeset(q){
    const width = s => [...s].reduce((w,c)=>w+(c.charCodeAt(0)<128?.59:1),0);
    if(width(q)<11.1)return q;
    let mid=0, best=Infinity;
    for(let i=2;i<q.length-1;i++){
      const left=q.slice(0,i),right=q.slice(i);
      if(/[，。？！、」：]/.test(q[i])||q[i-1]==='「'||/[0-9A-Za-z.]{2}/.test(q.slice(i-1,i+1)))continue;
      const a=width(left),b=width(right);
      if(Math.max(a,b)>11.3)continue;
      const cost=Math.abs(a-b)+(/。|，|！|？/.test(q[i-1])?-6:0)+(left.lastIndexOf('「')>left.lastIndexOf('」')?5:0);
      if(cost<best){best=cost;mid=i}
    }
    return mid?q.slice(0,mid)+'\n'+q.slice(mid):q;
  }
  function serve(){
    ticket=shift.items[shift.total];
    if(!ticket)return demo();
    const {q,boss,level}=ticket;
    cab.classList.remove('urgentTime');
    cab.classList.toggle('boss',boss);
    $('jobType').textContent=boss?'老板命令 · 故意答错':'用户提问';
    $('jobNum').textContent=(shift.total+1)+'/15';
    $('query').textContent=typeset(q);
    $('hint').textContent=boss?'选错误答案！':'选出正确回复';
    $('bonusMeter').hidden=true;
    $('burstScore').hidden=true;
    $('interrupt').hidden=!boss;
    comment();
    ticket.options.forEach((s,i)=>keyText(i,s));
    pose(shift.combo>=3?'fire':'work');
    motion($('promptBox'),[{transform:'translateY(-9%)',opacity:0},{transform:'translateY(3%)',opacity:1},{transform:'translateY(0)'}],190);
    const ms=shift.total===0?6500:[0,5000,4450,4150][level]+(boss?350:0);
    if(boss){
      setPhase('boss',920);
      SFX.play('boss');
      motion($('interrupt'),[{translate:'-100% 0'},{translate:'0% 0',offset:.18},{translate:'0% 0',offset:.87},{translate:'110% 0'}],920);
      ticket.limit=ms;duration=ms;
    }else setPhase('ask',ms);
    lastBeat=4;timer(1);ambience();
  }
  function answer(i){
    if(frozen!==null)return;
    if(phase==='boss'){
      $('interrupt').hidden=true;
      setPhase('ask',ticket.limit);
    }
    if(phase!=='ask')return;
    const remaining=Math.min(duration,deadline-performance.now());
    if(remaining<=0)i=-1;
    const ok=i===ticket.target, timeout=i<0;
    const s=shift;
    s.total++;
    const wait=ok?790:1720;
    setPhase('feedback',wait);
    cab.classList.remove('urgentTime');
    if(!timeout)choices[i].classList.add('pressed');
    choices[ticket.target].classList.add('good');
    choices[1-ticket.target].classList.add(ok?'wash':'bad');
    punch(ok);
    if(ok){
      s.combo++;s.correct++;s.max=Math.max(s.max,s.combo);
      const add=(100+Math.ceil(remaining/100))*(s.combo>=3?2:1)*(ticket.boss?2:1);
      s.score+=add;
      SFX.play('hit',s.combo);
      pose(s.combo>=3?'fire':'win');
      motion(actor,[{translate:'0 8%'},{translate:'0 -7%',offset:.37},{translate:'0 0'}],310);
      emit(i?315:85,350,'party',20);
      $('burstScore').textContent='+'+add;
      $('burstScore').hidden=false;
      motion($('burstScore'),[{opacity:0,translate:'0 6cqw'},{opacity:1,offset:.23},{opacity:1,offset:.8},{opacity:0,translate:'0 -7cqw'}],wait);
      pop($('points'));
      const msg=ticket.boss?'老板满意了！':s.combo===3?'算力翻倍！':remaining<700?'极限交付！':'回复成功！';
      comment(msg);
      $('hint').textContent=ticket.boss?'反着答，奖金翻倍':ticket.why;
    }else{
      s.misses.push({...ticket,number:s.total,submitted:timeout?'超时未回':ticket.options[i]});
      s.lives--;s.combo=0;
      SFX.play(timeout?'timeout':'wrong');pose('error');
      motion(actor,[{rotate:'-5deg'},{rotate:'4deg'},{rotate:'0deg'}],250);
      emit(200,350,'fail',12);
      comment(timeout?'超时！':ticket.boss?'违抗老板！':'翻车！',ticket.boss?'这单要故意答错':ticket.why);
      $('hint').textContent='应选「'+ticket.options[ticket.target]+'」';
      if(navigator.vibrate&&!muted)navigator.vibrate([35,28,30]);
    }
    hud();ambience();
  }
  function onward(){
    if(!shift.lives)return finish();
    serve();
  }
  // Final live demo: either key counts, with a cap to keep challenges comparable.
  function demo(){
    cab.className='fever';pose('hero');comment();
    $('jobType').textContent='老板突击演示';
    $('jobNum').textContent='BONUS';
    $('query').textContent='投资人来了！\n快手搓一个 AGI！';
    $('bonusMeter').hidden=false;
    $('bonusMeter').firstChild.style.transform='scaleX(0)';
    $('burstScore').hidden=$('streak').hidden=$('double').hidden=true;
    $('hint').textContent='4 秒内狂点下方按键';
    keyText(0,'猛敲！');keyText(1,'狂敲！');
    setPhase('ready',1150);timer(1);$('seconds').textContent='4.0';
    lastBeat=4;SFX.play('level');ambience();pop($('promptBox'));
    comment('准备！','敲满 20 次有大奖');
  }
  function beginRush(){
    setPhase('rush',4000);nextTap=0;comment('开始！','0 / 20');SFX.play('tap');ambience();
  }
  function tap(i){
    const now=performance.now();
    if(now>=deadline||now<nextTap)return;
    nextTap=now+36;
    const n=++shift.taps;
    const reward=n===20?350:15;
    shift.score+=reward;
    $('bonusMeter').firstChild.style.transform='scaleX('+n/20+')';
    $('points').textContent=String(shift.score).padStart(4,'0');
    motion(choices[i],[{translate:'0 1.7cqw'},{translate:'0 0'}],126);
    emit(i?285:115,350,'key',3);
    SFX.play(n%5?'key':'hit',n/3|0);
    if(n===6||n===12||n===17){
      pose(n>=12?'fire':'hero');
      $('query').textContent=n===6?'正在下载智商…':n===12?'正在让机器学会摸鱼…':'意识觉醒倒计时！';
      pop($('query'));
    }
    comment(n+' / 20',n>=15?'键盘要化了！':'继续敲！');
    if(n===20){
      cab.classList.remove('urgentTime');$('bonusMeter').hidden=true;
      setPhase('complete',900);pose('cup');SFX.play('level');
      $('query').textContent='AGI 诞生了！它说想下班。';
      $('hint').textContent='项目奖金 +350';
      comment('研发成功！');punch(true);emit(200,300,'party',56);
    }
  }
  function grade(){
    const s=shift;
    if(s.taps===20 && s.correct===15)return ['赛博猫神','全公司只有你通过了图灵测试。'];
    if(s.taps===20)return ['AGI 之父','老板融了十个亿，你分到一包猫条。'];
    if(s.lives)return ['首席训模师','模型上线了，你也终于能下线了。'];
    if(s.correct>=10)return ['人形显卡','算力跑满了，工资还在加载。'];
    if(s.correct>=6)return ['提示词大师','最擅长的提示词是「再给我一次」。'];
    if(s.correct>=3)return ['幻觉工程师','回答很自信，用户很安静。'];
    return ['带薪复读机','人工到岗了，智能请假了。'];
  }
  function finish(){
    phase='end';view('result');ambience();
    const s=shift, win=s.lives>0, record=s.score>high;
    if(record){high=s.score;store.set('best',high)}
    [s.rank,s.quote]=grade();
    s.cat=win?'cup':'tired';
    $('endCat').src=artwork[s.cat].src;
    $('outcome').textContent=win?(s.taps===20?'手搓 AGI 成功！':'准时下班！'):'模型崩了！';
    $('rank').textContent=s.rank;
    $('quote').textContent=s.quote;
    $('accuracy').textContent=s.correct+'/'+s.total;
    $('topCombo').textContent=s.max;
    $('finalScore').textContent=s.score;
    $('record').textContent=challenge===null?(record?'刷新个人纪录！':'最高分 '+high):
      (s.score===challenge?'跟好友打平了':s.score>challenge?'赢了好友 '+(s.score-challenge)+' 分':'差 '+(challenge-s.score)+' 分追平好友');
    $('review').textContent=s.misses.length?'翻车回放':'满分回放';
    $('retry').lastChild.textContent=challenge===null?'再来一局':'再战好友';
    SFX.play(win?'level':'over');
    if(record||win) for(let i=0;i<6;i++)emit(80*i,-10,'rain',9);
    pop($('rank'));
    motion($('endCat'),[{translate:'0 10%',opacity:.2},{translate:'0 0',opacity:1}],300);
    setTimeout(()=>{if(phase==='end')SFX.play('stamp')},370);
  }
  function loop(now){
    const dt=Math.max(0,Math.min(.04,(now-lastTick)/1000||0));lastTick=now;
    if(frozen===null){
      particles(dt);
      const time=deadline-now;
      if(phase==='ask'||phase==='rush'){
        timer(Math.min(time/duration,1));
        if(time<=0){
          if(phase==='ask')answer(-1);else finish();
        }else if(time<1500){
          cab.classList.add('urgentTime');
          const beat=Math.ceil(time/500);
          if(beat<lastBeat){lastBeat=beat;SFX.play('warning')}
          if(phase==='ask'&&shift.combo<3)pose('hero');
        }
      }else if(time<=0){
        if(phase==='boss'){$('interrupt').hidden=true;setPhase('ask',ticket.limit)}
        else if(phase==='feedback')onward();
        else if(phase==='ready'){
          beginRush();
        }else if(phase==='complete')finish();
      }
      if(!media.matches&&(phase==='home'||phase==='ask'||phase==='rush') && (!nextKey||now>nextKey)){
        const busy=phase==='rush'||phase==='ask'&&(time<1500||shift.combo>=3);
        const elem=phase==='home'?$('hero'):actor;
        if(!elem.getAnimations().some(a=>a.animationName==='catIn'&&a.playState==='running')){
          const tilt=busy?1.6:.75;
          motion(elem,[{rotate:'0deg',translate:'0 0'},{rotate:tilt+'deg',translate:'0 -1%'},{rotate:-tilt+'deg',translate:'0 0'},{rotate:'0deg',translate:'0 0'}],busy?150:205);
        }
        if(phase==='home'&&Math.random()<.38)emit(Math.random()<.5?50:350,337,'key',1);
        if(busy&&phase==='ask')emit(Math.random()<.5?48:352,360,'key',1);
        nextKey=now+(busy?160:phase==='home'?280+Math.random()*570:380);
      }
    }
    requestAnimationFrame(loop);
  }
  function dismiss(){
    $('overlay').hidden=true;
    cab.querySelectorAll('header,#bezel,.deck').forEach(el=>el.inert=false);
    if(modalFocus?.isConnected)modalFocus.focus({preventScroll:true});
    if(frozen!==null){deadline+=performance.now()-frozen;frozen=null;ambience()}
    modalAction=null;
  }
  function dialog(title,body,actions){
    if($('overlay').hidden)modalFocus=document.activeElement;
    $('dialogTitle').textContent=title;
    $('content').innerHTML=body;
    $('actions').replaceChildren();
    for(const [label,fn,style] of actions){
      const btn=document.createElement('button');
      btn.textContent=label;btn.className='key '+(style||'yellow');
      btn.onclick=fn;$('actions').append(btn);
    }
    $('overlay').hidden=false;
    cab.querySelectorAll('header,#bezel,.deck').forEach(el=>el.inert=true);
    modalAction=actions.at(-1)[1];
    $('content').scrollTop=0;
    $('actions').lastChild.focus({preventScroll:true});
  }
  function explain(){
    const rules='<p>你是藏在 AI 里的打工猫。<b>15 单，3 条命</b>，选对回复才能下班。答错或超时扣一条命。</p>'+
      '<p>第 5、10、15 单狗老板会接管。这时要<b>故意选错</b>，听话就有双倍分。</p>'+
      '<p>回得越快分越高，连对 3 单起再翻倍。撑到最后还有现场演示！</p>'+
      '<p>点按两个大键，或用键盘 <b>A / D</b>、<b>← / →</b>。按 Esc 暂停。</p>';
    dialog('上岗须知',rules,[['知道了',dismiss]]);
  }
  function pause(){
    if(frozen!==null||cab.dataset.view!=='play')return;
    frozen=performance.now();ambience();
    dialog('摸鱼中…','<p>倒计时已暂停。每逢第 5、10、15 单，老板要求<b>故意选错</b>。撑过 15 单就能下班！</p>',
      [['回首页',()=>{dismiss();leave()}],['继续上班',dismiss,'aqua']]);
  }
  function leave(){
    if(challenge!==null){
      challenge=null;
      try { history.replaceState(null,'',location.pathname) } catch {}
    }
    home();
  }
  function review(){
    const wrong=shift.misses.length>0;
    const html=(wrong?shift.misses:shift.items).map((t,i)=>
      '<article>'+(t.number||i+1)+'. '+(t.boss?'【故意答错】':'')+t.q+
      '<small>'+(wrong?'你选了「'+t.submitted+'」 · ':'')+'应选「'+t.options[t.target]+'」</small>'+
      '<p>'+(t.boss?'原答案是「'+t.a+'」。':'')+t.why+'</p></article>').join('');
    dialog(wrong?'翻车回放':'满分回放',html,[['收工',dismiss]]);
  }
  const link=()=>website+'?s='+shift.seed+'&p='+shift.score;
  async function copyLink(){
    const url=link();
    try {
      await navigator.clipboard.writeText(url);SFX.play('share');notify('同题挑战链接已复制！');
    }catch{
      dialog('同题挑战','<p>复制链接，和好友比同一套题！</p><input readonly aria-label="挑战链接">',[['完成',dismiss]]);
      const el=$('content').querySelector('input');el.value=url;el.select();
    }
  }
  let lastPoster;
  async function share(){
    const game=shift;
    if($('poster').disabled)return;
    $('poster').disabled=true;
    try{
      await Promise.all([artwork[game.cat].decode(),$('logo').decode(),document.fonts.ready]);
      const blob=await makePoster({score:game.score,correct:game.correct,total:game.total,combo:game.max,rank:game.rank,quote:game.quote,cat:artwork[game.cat],logo:$('logo'),url:link()});
      if(phase!=='end'||game!==shift||!$('overlay').hidden)return;
      if(lastPoster)URL.revokeObjectURL(lastPoster);
      lastPoster=URL.createObjectURL(blob);
      const save=()=>{
        const a=document.createElement('a');
        a.href=lastPoster;a.download='AI竟是我-'+game.score+'分.png';document.body.append(a);a.click();a.remove();
      };
      const actions=[['复制挑战',copyLink],['保存图片',save,'aqua']];
      dialog('长按战报可保存','<img alt="AI 竟是我个人战绩海报">',actions);
      $('content').firstChild.src=lastPoster;
      SFX.play('share');
    }catch{
      notify('生成战报失败，可复制同题挑战链接');
    }finally{
      $('poster').disabled=false;
    }
  }
  function choose(i){
    if(frozen!==null||!$('overlay').hidden)return;
    if(phase==='ask'||phase==='boss')answer(i);
    else if(phase==='rush')tap(i);
    else if(phase==='ready'){beginRush();tap(i)}
  }
  function toggleMenu(){
    if(cab.dataset.view==='play')pause();
    else explain();
  }
  $('close').onclick=dismiss;
  $('menu').onclick=toggleMenu;
  $('overlay').onclick=e=>{if(e.target===$('overlay'))dismiss()};
  $('poster').onclick=share;$('copy').onclick=copyLink;$('review').onclick=review;
  $('goHome').onclick=leave;
  $('start').onclick=$('retry').onclick=start;
  $('sound').onclick=()=>{muted=!muted;audio();store.set('mute',+muted);if(!muted)SFX.play('meow')};
  $('hero').onclick=()=>{
    const lines=['别戳了，在生成了！','我是人工，你是智能？','正在偷看标准答案…','再戳就限流！','一包猫条，包月畅聊。'];
    $('easter').textContent=lines[(clickId||0)%lines.length];clickId=(clickId||0)+1;
    pop($('easter'));SFX.play('meow');emit(220,240,'party',9);
    clearTimeout(home.timer);home.timer=setTimeout(()=>$('easter').textContent='',1550);
  };
  choices.forEach((el,i)=>{
    el.onpointerdown=e=>{if(e.button===0){e.preventDefault();choose(i)}};
    el.onclick=e=>{if(e.detail===0)choose(i)};
  });
  document.addEventListener('pointerdown',e=>{
    SFX.unlock();
    if(e.target.closest('button:not(.ans,#sound,#start,#retry)'))SFX.play('tap');
  },true);
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    SFX.unlock();
    if(!$('overlay').hidden){
      if(e.code==='Escape'){e.preventDefault();dismiss()}
      else if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();modalAction?.()}
      return;
    }
    if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code)){
      e.preventDefault();choose(['KeyA','ArrowLeft'].includes(e.code)?0:1);
    }else if(e.code==='Escape'||e.code==='KeyP'){
      if(cab.dataset.view==='play'){e.preventDefault();pause()}
    }else if(['Enter','Space'].includes(e.code)){
      if(phase==='rush'||phase==='ready'){e.preventDefault();choose(0)}
      else if((phase==='home'||phase==='end')&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();start()}
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&cab.dataset.view==='play'&&frozen===null){pause()}
  });
  window.addEventListener('pagehide',pause);
  audio();home();requestAnimationFrame(loop);
})();

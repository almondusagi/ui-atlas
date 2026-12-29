/* UI Atlas — interactive incremental UI studies. All shapes are drawn locally.
   The catalog mounts stills. Only an open detail can run a timer or handle input. */
(function (global) {
  'use strict';
  const studies = {press, hold, foil, digits, bulk, reserve, flow, queue, auto, slots, offline, prestige};
  const num = n => n.toLocaleString('ja-JP');
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const paths = {
    bolt:'M27 3 9 27h13l-2 18 19-26H26Z',
    plus:'M24 12v24M12 24h24',
    bag:'M14 17h20l5 20q-15 9-30 0Zm3-9 7 3 7-3-3 9h-8Zm7 16v10m-5-5h10',
    cog:'M20 5h8l2 6 5 2 6-1 3 7-5 5 1 5 3 5-6 6-6-3-4 1-4 6-8-3v-6l-4-4-6-1v-9l6-2 2-5-1-6Z M31 24a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
    gem:'M4 17 14 6h20l10 11-20 25Z M4 17h40M14 6l2 11 8 25 8-25 2-11M16 17l8-11 8 11',
    ore:'M5 33 9 19l11-6 3-7 14 5 6 16-11 13-17 1Z M9 19l12 4 2-17m-2 17 12 6 4-18M21 23l-6 18m18-12-1 11m1-11 10-2',
    fire:'M26 4C29 20 5 18 11 33c7 16 33 6 26-12l-5-8-1 11c-5-4-2-13-5-20ZM21 39q-4-6 5-13 8 13-5 13Z',
    box:'M5 14 24 5l19 9v21l-19 9-19-9Z M5 14l19 9 19-9m-19 9v21M14 10l20 9v8',
    leaf:'M9 36C1 12 28 16 39 4c4 28-11 39-30 32Zm-3 7 24-24m-14 14V22m6 5h9',
    potion:'M17 6h14v6H17Zm3 6v7C-1 30 12 44 24 43c12 1 25-13 4-24v-7M11 29q6-4 13 0t13 0m-17 6h2',
    star:'m24 3 5 15 15 6-15 5-5 16-5-16-15-5 15-6Z',
    sun:'M24 1 28 13 40 8l-5 12 12 4-12 4 5 12-12-5-4 12-4-12-12 5 5-12-12-4 12-4-5-12 12 5ZM31 24a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
    rewind:'M11 15a16 16 0 1 1-2 15M11 6v11h11'
  };
  const icon = key => `<svg class="ix-icon" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6"><path d="${paths[key]}"/></svg>`;
  const btn = (id, label, cls='') => `<button type="button" data-act="${id}" class="${cls}">${label}</button>`;
  const value = (id, label='') => `<span data-val="${id}">${label}</span>`;
  const buttons = (items, label) => `<div class="ix-group" role="group" aria-label="${label}">${items.map(([key, name])=>btn(key,name)).join('')}</div>`;
  const line = (name, content) => `<div class="ix-line"><span>${name}</span><strong>${content}</strong></div>`;
  const meter = (id, n=0) => `<div class="ix-track" aria-hidden="true"><i data-val="${id}" style="--fill:${n}%"></i></div>`;
  const marks = n => Array.from({length:n}, (_,i)=>`<i style="--i:${i}"></i>`).join('');

  function mount(host, item, live) {
    const key=item.preview.slice('incremental:'.length);
    if (!Object.hasOwn(studies,key)) return;
    const root=document.createElement('div');
    root.className='ix ix-'+key+(live?' ix-live':' ix-still');
    host.replaceChildren(root);
    let dispose;
    function build() {
      dispose?.();
      root.classList.remove('ix-done');
      const controller=new AbortController();
      const listeners=[];
      const action = id => root.querySelector(`[data-act="${id}"]`);
      // Completed actions disable their trigger. Keep keyboard focus in the study.
      const focusRestart = () => {
        if(live) action('restart').focus({preventScroll:true});
      };
      const field = id => root.querySelector(`[data-val="${id}"]`);
      const set = (id, text) => {field(id).textContent=text};
      const status = text => {if (live) set('status',text)};
      const on = (el,type,fn) => {if (live) el.addEventListener(type,fn,{signal:controller.signal})};
      const click = (id, fn) => on(action(id),'click',fn);
      const select = (group,id) => group.forEach(k=>action(k).setAttribute('aria-pressed',String(k===id)));
      const show = (html, message) => {
        // Only static templates and numeric demo state enter HTML. Catalog strings use textContent.
        root.innerHTML=`<div class="ix-scene">${html}</div>`+
          (live?`<div class="ix-footer"><span data-val="status" role="status" aria-atomic="true"></span>${btn('restart',icon('rewind')+'リセット','ix-reset')}</div>`:'');
        status(message);
      };
      const animate = (el, frames, duration, easing='ease-out') => {
        if (!live || reduced()) return;
        el.getAnimations().filter(a=>a.id==='feedback').forEach(a=>a.cancel());
        el.animate(frames,{id:'feedback',duration,easing});
      };
      const pulse = el => animate(el,[{transform:'scale(1)'},{transform:'scale(1.07)',offset:.33},{transform:'scale(1)'}],195);
      const cleanup = fn => listeners.push(fn);
      dispose=()=>{
        controller.abort();
        listeners.forEach(fn=>fn());
        root.getAnimations({subtree:true}).forEach(anim=>anim.cancel());
      };
      studies[key]({root,live,show,field,set,status,on,action,click,select,animate,pulse,cleanup,focusRestart});
      click('restart',()=>{
        if (!live) return;
        build();
        action('restart').focus({preventScroll:true});
      });
    }
    build();
    return ()=>{dispose();root.remove()};
  }

  function press({root,show,field,set,status,action,click,select,animate,pulse}) {
    const spec = {
      resin:['樹脂',4,190,1.042], metal:['金属',2,110,1.012], rubber:['ゴム',6,300,1.078]
    };
    let material='resin', count=0;
    show(`<div class="ix-console">
      <div class="ix-engraved">PUSH <b>01</b></div>
      ${btn('strike',`<span class="ix-cap">${icon('bolt')}</span>`,'ix-key')}
      <div class="ix-digital">${value('hits','000')}</div>
    </div>
    <div class="ix-only">${buttons(Object.entries(spec).map(([k,v])=>[k,v[0]]),'ボタンの材質')}</div>`,'');
    const key=action('strike'), cap=root.querySelector('.ix-cap');
    key.setAttribute('aria-label','押す');
    function change(k){
      material=k;
      root.dataset.material=k;
      root.style.setProperty('--travel',spec[k][1]+'px');
      select(Object.keys(spec),k);
      status(`${spec[k][0]} · 沈み ${spec[k][1]}px / 戻り ${spec[k][2]}ms`);
    }
    Object.keys(spec).forEach(k=>click(k,()=>change(k)));
    change(material);
    click('strike',()=>{
      const [,travel,ms,rebound]=spec[material];
      set('hits',String(++count).padStart(3,'0'));
      status(`${spec[material][0]} · ${count}回 / 戻り ${ms}ms`);
      animate(cap,[{transform:`translateY(${travel}px) scale(.975)`},{transform:`translateY(-1px) scale(${rebound})`,offset:.55},{transform:'none'}],ms);
      pulse(field('hits'));
    });
  }

  function hold({live,show,field,set,status,on,action,click,pulse,animate,cleanup}) {
    const crystal=`<svg viewBox="0 0 124 128" aria-hidden="true" class="ix-crystal">
      <path fill="#06598d" d="m17 60 28-42 39-6 23 34-10 49-40 25-33-23Z"/>
      <path fill="#80fcfc" d="m17 60 28-42 39-6-23 32Z"/>
      <path fill="#d8ffff" d="m17 60 30-36 37-12-39 6Z"/>
      <path fill="#00b0ed" d="m61 44 23-32 23 34Z"/>
      <path fill="#0998ce" d="m17 60 44-16-18 37Z"/>
      <path fill="#35f3eb" d="m43 81 18-37 46 2-27 30Z"/>
      <path fill="#1083ec" d="m80 76 27-30-10 49-40 25Z"/>
      <path fill="#009caf" d="m43 81 37-5-23 44Z"/>
      <path fill="#91ffff" d="M43 81 61 44l46 2-42 2Z"/>
      <path fill="#cefaff" d="m81 21 5 10 10 3-10 2-3 12-4-11-10-3 10-3Z"/>
    </svg>`;
    let total=0, repeat=0, delay=0, pointer=null, key='', held=false, autoOn=false;
    show(`<div class="ix-miner">
      ${btn('mine',crystal+'<span class="ix-spark">+1</span>','ix-stone')}
      <div class="ix-level"><div class="ix-label">CRYSTAL</div><strong>${value('amount','0')}</strong>
        <div class="ix-ticks">${marks(10)}</div></div>
    </div><div class="ix-only">${btn('repeat','自動採掘を開始','ix-main')}</div>`,'結晶をタップ、または長押し');
    const mine=action('mine'), repeatBtn=action('repeat');
    mine.setAttribute('aria-label','結晶を採掘');
    repeatBtn.setAttribute('aria-pressed','false');
    if (!live) {
      set('amount','128');
      [...field('amount').closest('.ix-level').querySelectorAll('i')].slice(0,8).forEach(x=>x.classList.add('lit'));
      return;
    }
    const bars=[...mine.nextElementSibling.querySelectorAll('i')];
    function gain(){
      set('amount',num(++total));
      bars.forEach((el,i)=>el.classList.toggle('lit',i<(total-1)%10+1));
      pulse(mine.firstElementChild);
      animate(mine.lastElementChild,[{transform:'translateY(6px)',opacity:1},{transform:'translateY(-14px)',opacity:0}],210);
    }
    function end(){
      clearTimeout(delay);
      clearInterval(repeat);
      delay=repeat=0;
      pointer=null;
      key='';
      held=false;
      autoOn=false;
      mine.classList.remove('ix-held');
      repeatBtn.textContent='自動採掘を開始';
      repeatBtn.setAttribute('aria-pressed','false');
      status(`停止中 · ${num(total)} 個`);
    }
    function begin(){
      mine.classList.add('ix-held');
      delay=setTimeout(()=>{
        held=true;
        gain();
        status('連続採掘中 · 離すと停止');
        repeat=setInterval(gain,125);
      },320);
    }
    function release(){
      if (!held) gain();
      end();
    }
    function inside(e){
      const b=mine.getBoundingClientRect();
      return e.clientX>=b.left && e.clientX<=b.right && e.clientY>=b.top && e.clientY<=b.bottom;
    }
    on(mine,'pointerdown',e=>{
      if (!e.isPrimary || e.button!==0 || pointer!==null || key) return;
      if (autoOn) end();
      pointer=e.pointerId;
      mine.setPointerCapture(pointer);
      begin();
    });
    on(mine,'pointermove',e=>{if (pointer===e.pointerId && !inside(e)) end()});
    on(mine,'pointerup',e=>{if (pointer===e.pointerId) inside(e)?release():end()});
    ['pointercancel','lostpointercapture'].forEach(name=>on(mine,name,e=>{if(pointer===e.pointerId) end()}));
    on(mine,'contextmenu',e=>e.preventDefault());
    on(mine,'keydown',e=>{
      if (![' ','Enter'].includes(e.key)) return;
      e.preventDefault();
      if (e.repeat || key || pointer!==null) return;
      if (autoOn) end();
      key=e.key;
      begin();
    });
    on(mine,'keyup',e=>{if (e.key===key){e.preventDefault();release()}});
    on(mine,'blur',()=>{if (key || pointer!==null) end()});
    // Screen readers can activate the button with just a click.
    click('mine',e=>{if (e.detail===0 && !key && pointer===null){end();gain();end()}});
    click('repeat',()=>{
      if (autoOn) return end();
      end();
      autoOn=true;
      gain();
      repeat=setInterval(gain,125);
      repeatBtn.textContent='自動採掘を停止';
      repeatBtn.setAttribute('aria-pressed','true');
      status('自動採掘中 · 毎秒8個');
    });
    on(window,'blur',end);
    on(document,'visibilitychange',()=>{if (document.hidden) end()});
    cleanup(end);
  }

  function foil({root,live,show,action,on,click,status,select,cleanup}) {
    const crest=`<svg class="ix-crest" viewBox="0 0 160 130" aria-hidden="true" fill="none" stroke="currentColor">
      <g transform="translate(80 65)" stroke-width=".65">
        ${Array.from({length:20},(_,i)=>`<ellipse rx="61" ry="19" transform="rotate(${i*9})"/>`).join('')}
        <circle r="49"/><circle r="43" stroke-dasharray="1 4"/><circle r="33" fill="#211446"/>
        <path fill="currentColor" d="M-2-24a24 24 0 1 0 24 33A25 25 0 0 1-2-24Z"/>
        <path fill="currentColor" d="m11-21 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z"/>
      </g><path d="m9 65h10m122 0h10M5 60l5 5-5 5m150-10-5 5 5 5"/>
    </svg>`;
    show(`${btn('turn',`<span class="ix-foil-face"><span class="ix-foil-label">SELENE　 /　 07</span>${crest}<b>月の護符</b><span>採掘効率 +15%</span></span>`,'ix-talisman')}
      <div class="ix-only">${buttons([['gold','金箔'],['iris','虹箔'],['matte','マット']],'表面仕上げ')}</div>`,'札にポインターを重ねるか、押して角度を変更');
    const card=action('turn'), face=card.firstElementChild;
    let frame=0, step=0;
    card.setAttribute('aria-label','月の護符・採掘効率 +15%　反射の角度を切り替える');
    function light(x,y){
      const xx=clamp(x,0,1), yy=clamp(y,0,1);
      face.style.setProperty('--glint-x',xx*100+'%');
      face.style.setProperty('--glint-y',yy*100+'%');
      face.style.setProperty('--tilt-x',(0.5-yy)*18+'deg');
      face.style.setProperty('--tilt-y',(xx-0.5)*24+'deg');
    }
    function material(k){
      root.dataset.finish=k;
      select(['gold','iris','matte'],k);
    }
    material('iris');
    light(.32,.28);
    if (!live) return;
    ['gold','iris','matte'].forEach(k=>click(k,()=>{material(k);status(`仕上げ · ${action(k).textContent}`)}));
    on(card,'pointermove',e=>{
      if (e.pointerType==='touch' || reduced()) return;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const b=card.getBoundingClientRect();
        light((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height);
      });
    });
    on(card,'pointerleave',e=>{
      cancelAnimationFrame(frame);
      if (e.pointerType!=='touch' && !reduced()) light(.32,.28);
    });
    click('turn',()=>{
      cancelAnimationFrame(frame);
      step=(step+1)%3;
      light(...[[.32,.28],[.78,.57],[.24,.82]][step]);
      status(['左上から照射','右から照射','左下から照射'][step]);
    });
    cleanup(()=>cancelAnimationFrame(frame));
  }

  function digits({root,live,show,field,click,status,animate}) {
    let current=998;
    const amounts=[['minus','−1',-1],['one','+1',1],['hundred','+100',100]];
    show(`<div class="ix-machine"><div class="ix-label">TOTAL　 /　 獲得数</div>
      <div class="ix-reels" data-val="counter" role="img">${Array.from({length:6},()=>'<span><b></b><i></i></span>').join('')}</div>
      <div class="ix-stamp">${icon('cog')} NO. 008</div></div>
      <div class="ix-only">${buttons(amounts,'獲得数の変更')}</div>`,'+1を2回押すと、千の位へ繰り上がります');
    const reels=[...root.querySelectorAll('.ix-reels span')];
    function paint(n, first=false){
      const chars=String(n).padStart(6,'0');
      const sign=n>=current?1:-1;
      field('counter').setAttribute('aria-label','獲得数 '+num(n));
      reels.forEach((slot,i)=>{
        const before=slot.firstElementChild, next=slot.lastElementChild;
        if (chars[i]===next.textContent) return;
        before.textContent=next.textContent;
        next.textContent=chars[i];
        slot.classList.toggle('ix-dim',i<6-String(n).length);
        if (!first){
          animate(before,[{opacity:1,transform:'translateY(0)'},{opacity:.3,transform:`translateY(${-sign*100}%)`}],160);
          animate(next,[{transform:`translateY(${sign*100}%)`},{transform:'translateY(0)'}],160);
        }
      });
      current=n;
    }
    paint(live?current:12847,true);
    amounts.forEach(([id,label,x])=>click(id,()=>{
      paint(clamp(current+x,0,999999));
      status(`獲得数 ${num(current)}${current===0?' · 最小値':current===999999?' · 上限':''}`);
    }));
  }

  function bulk({show,set,field,action,click,select,status,pulse}) {
    let coins=1200, count=7, mode='next';
    const price = n => Math.ceil(50*1.12**n);
    const income = n => n*(1+Math.floor(n/10));
    // Preview and commit share the exact integer prices. MAX never rounds upward.
    function quote(){
      const limit=mode==='max'?Infinity:mode==='next'?10-count%10:1;
      let cost=0, n=0;
      while(n<limit){
        const unit=price(count+n);
        if (mode==='max' && cost+unit>coins) break;
        cost+=unit;
        n++;
      }
      return {cost,n};
    }
    show(`<div class="ix-purchase">
      <div class="ix-product"><span class="ix-medal">${icon('cog')}</span>
        <div><div class="ix-label">採掘機</div><strong>${value('owned')}</strong></div>
        <span class="ix-coin">${icon('bag')}${value('wallet')}</span></div>
      ${meter('milestone')}
      ${line('毎秒の産出',value('per'))}
      ${buttons([['one','1台'],['next','次の10'],['max','MAX']],'購入数')}
    </div><div class="ix-only ix-col">${btn('buy','','ix-main')}${btn('earn','資金を足す　+500')}</div>`,'');
    function update(){
      const {cost,n}=quote();
      const ok=n>0 && coins>=cost;
      select(['one','next','max'],mode);
      set('owned',num(count)+' 台');
      set('wallet',num(coins)+' G');
      set('per',num(income(count))+' → '+num(income(count+n)));
      field('milestone').style.setProperty('--fill',(count%10)*10+'%');
      const buy=action('buy');
      buy.textContent=n?`${n}台を購入　${num(cost)} G`:'購入できる台数なし';
      buy.disabled=!ok;
      status(ok?`購入後の残高 ${num(coins-cost)} G`:`あと ${num((n?cost:price(count))-coins)} G 必要`);
    }
    ['one','next','max'].forEach(k=>click(k,()=>{mode=k; update()}));
    click('earn',()=>{coins+=500; update();pulse(field('wallet'))});
    click('buy',()=>{
      const {cost,n}=quote();
      if (!n || cost>coins) return;
      coins-=cost;
      count+=n;
      update();
      pulse(field('owned'));
      status(`${n}台購入 · 残高 ${num(coins)} G${action('buy').disabled?' · 次は資金不足':''}`);
    });
    update();
  }

  function reserve({show,set,field,on,click,status}) {
    let stock=60, low=30, high=80;
    const slider=(id,label,n)=>`<label>${label}<input data-val="${id}" type="range" min="0" max="100" step="5" value="${n}">${value(id+'N',n)}</label>`;
    show(`<div class="ix-gauge">
      <div class="ix-label">倉庫　/　自動調整</div>
      <strong>${value('stock')} <small>/ 100</small></strong>
      <div class="ix-rail" data-val="range"><i></i><b></b></div>
      <div class="ix-legend">${value('bounds')}</div></div>
      <div class="ix-only ix-col ix-settings">${slider('low','補充線',low)}${slider('high','搬出線',high)}
        ${buttons([['use','使用　−20'],['make','生産　+20']],'倉庫を動かす')}</div>`,'');
    function update(delta=0){
      const requested=stock+delta;
      stock=clamp(requested,low,high);
      set('stock',stock);
      set('lowN',low);
      set('highN',high);
      field('low').value=low;
      field('high').value=high;
      const rail=field('range');
      rail.style.setProperty('--low',low+'%');
      rail.style.setProperty('--high',high+'%');
      rail.style.setProperty('--stock',stock+'%');
      set('bounds',`${low} 未満で補充　/　${high} 超で搬出`);
      status(requested<low?`自動補充 +${low-requested}`:requested>high?`自動搬出 −${requested-high}`:'範囲内 · 自動調整なし');
    }
    on(field('low'),'input',e=>{low=Math.min(Number(e.target.value), high-5); update()});
    on(field('high'),'input',e=>{high=Math.max(Number(e.target.value), low+5); update()});
    click('use',()=>update(-20));
    click('make',()=>update(20));
    update();
  }

  function flow({show,field,set,action,click,select,status,pulse}){
    const stages=[['ore','採掘'],['fire','精錬'],['box','出荷']];
    let levels=[9,5,8], choice=1;
    const columns=stages.map(([id,name])=>btn(id,`${icon(id)}<span>${name}</span><b>${value(id)}</b>${meter(id+'Bar')}<small>${value(id+'Tag')}</small>`)).join('');
    show(`<div class="ix-factory">
      ${line('出荷量 / 秒',value('total'))}
      <div class="ix-stages" role="group" aria-label="強化する工程">${columns}</div></div>
      <div class="ix-only">${btn('boost','','ix-main')}</div>`,'');
    function update(){
      const before=Math.min(...levels);
      const after=Math.min(...levels.map((n,i)=>i===choice?Math.min(15,n+3):n));
      set('total',`${before} → ${after}`);
      stages.forEach(([id,name],i)=>{
        const limited=levels[i]===before && before<15;
        set(id,levels[i]);
        set(id+'Tag',limited?'詰まり':levels[i]===15?'上限':'余力');
        field(id+'Bar').style.setProperty('--fill',levels[i]*100/15+'%');
        action(id).classList.toggle('ix-limit',limited);
        action(id).setAttribute('aria-label',`${name} 毎秒${levels[i]} ${field(id+'Tag').textContent}`);
      });
      select(stages.map(([id])=>id), stages[choice][0]);
      const change=Math.min(3,15-levels[choice]);
      action('boost').disabled=!change;
      action('boost').textContent=stages[choice][1]+(change?`を強化　+${change}`:'は上限です');
      status(before===15?'全工程が上限に到達':after>before?`強化すると毎秒 +${after-before} 出荷`:'この工程だけでは出荷量は変わりません');
    }
    stages.forEach(([id],i)=>click(id,()=>{choice=i;update()}));
    click('boost',()=>{
      levels[choice]=Math.min(15,levels[choice]+3);
      update();
      pulse(field(stages[choice][0]));
    });
    update();
  }

  // Only run frames during an active cycle. A hidden tab pauses the demo clock.
  function ticker({on,cleanup},step){
    let frame=0, last=0, running=false;
    function cancel(){cancelAnimationFrame(frame);frame=last=0}
    function tick(now){
      frame=0;
      if (!running || document.hidden) return;
      const dt=last?Math.min(100,Math.max(0,now-last)):0;
      last=now;
      if (step(dt) && running) frame=requestAnimationFrame(tick);
      else {running=false;last=0}
    }
    function start(){
      running=true;
      if (!frame && !document.hidden) frame=requestAnimationFrame(tick);
    }
    on(document,'visibilitychange',()=>{if (document.hidden) cancel();else if (running) start()});
    cleanup(()=>{running=false;cancel()});
    return {start,pause(){running=false;cancel()}};
  }

  function queue(ctx){
    const {live,show,set,field,action,click,status,pulse}=ctx;
    let pending=live?0:2, made=0, elapsed=live?0:1500, paused=false;
    const duration=2400;
    const cards=[0,1,2].map(i=>btn('slot'+i,`${icon('star')}${value('label'+i)}`)).join('');
    show(`<div class="ix-workbench">
      ${line('星の工房',`完成 ${value('made',0)}`)}
      <div class="ix-jobs">${cards}</div>
      ${meter('progress')}
      ${line('使用できる素材',value('stock'))}
    </div><div class="ix-only ix-col">${btn('add','星を作る　素材 −1','ix-main')}${btn('pause','一時停止')}</div>`,'');
    function paint(){
      const pct=100*elapsed/duration;
      field('progress').style.setProperty('--fill',(reduced()?Math.floor(pct/25)*25:pct)+'%');
    }
    function update(){
      set('stock',6-made-pending+' / 6');
      set('made',made);
      action('add').disabled=pending===3 || made+pending===6;
      action('pause').disabled=!pending;
      action('pause').textContent=paused?'再開':'一時停止';
      for (let i=0;i<3;i++){
        const b=action('slot'+i);
        b.disabled=i===0 || i>=pending;
        b.classList.toggle('ix-filled',i<pending);
        const label=i>=pending?'空き':i?'取消':paused?'停止中':'制作中';
        b.setAttribute('aria-label',`${i+1}枠目　${label}`);
        set('label'+i,label);
      }
      paint();
    }
    const clock=ticker(ctx,dt=>{
      elapsed+=dt;
      if(elapsed<duration){paint();return true}
      made++;
      pending--;
      elapsed=pending?elapsed-duration:0;
      update();
      pulse(field('made'));
      status(`星が完成 · 合計 ${made} 個${made===6?' · 素材切れ':''}`);
      return pending>0;
    });
    click('add',()=>{
      if(pending===3 || made+pending>=6) return;
      pending++;
      update();
      if (!paused) clock.start();
      status(pending===3?'満席 · 待ち枠は取り消せます':`${pending} / 3 枠を使用中`);
    });
    ['slot1','slot2'].forEach((id,i)=>click(id,()=>{
      if (pending<=i+1) return;
      pending--;
      update();
      status('予約を取り消し · 素材を1個返却');
    }));
    click('pause',()=>{
      paused=!paused;
      if(paused) clock.pause();else clock.start();
      update();
      status(paused?'制作を一時停止':'途中から再開');
    });
    update();
    status('制作は1個 2.4秒 · 予約は3枠');
  }

  function auto(ctx){
    const {live,show,set,field,action,click,status,pulse}=ctx;
    let elapsed=live?0:1200, count=live?0:24, enabled=false, running=false;
    const duration=1800;
    show(`<div class="ix-engine">
      <div class="ix-dial" data-val="dial"><div>${icon('cog')}<b>${value('count',count)}</b><small>個完成</small></div></div>
      ${btn('toggle','<i></i>'+value('mode','手動'),'ix-switch')}</div>
      <div class="ix-only">${btn('cycle','1個作る','ix-main')}</div>`,'自動に切り替えると連続運転');
    const toggle=action('toggle');
    toggle.setAttribute('role','switch');
    toggle.setAttribute('aria-label','自動運転');
    toggle.setAttribute('aria-checked','false');
    function paint(){
      const ratio=elapsed/duration;
      field('dial').style.setProperty('--arc',(reduced()?Math.floor(ratio*4)*90:ratio*360)+'deg');
    }
    const clock=ticker(ctx,dt=>{
      elapsed+=dt;
      if(elapsed>=duration){
        set('count',num(++count));
        pulse(field('count'));
        elapsed=enabled?elapsed-duration:0;
        if (!enabled){
          running=false;
          action('cycle').disabled=false;
          action('cycle').textContent='1個作る';
          status(`完成 · 合計 ${num(count)} 個`);
        }
      }
      paint();
      return running;
    });
    function start(){
      if(running) return;
      running=true;
      action('cycle').disabled=true;
      action('cycle').textContent='制作中';
      clock.start();
    }
    click('toggle',()=>{
      enabled=!enabled;
      toggle.setAttribute('aria-checked',String(enabled));
      set('mode',enabled?'自動':'手動');
      if(enabled) start();
      status(enabled?'自動運転中 · 1.8秒ごとに1個':'今の1個が完成したら停止');
    });
    click('cycle',()=>{start();status('1個だけ制作中 · 途中で自動に切替可')});
    paint();
  }

  function slots({show,field,set,action,click,status,pulse}){
    const stock=[['potion','薬液',2],['leaf','薬草',1],['gem','結晶',3]];
    show(`<div class="ix-tray">
      <div class="ix-label">QUICK USE　 /　 道具袋</div>
      <div class="ix-items">${stock.map(([id,name],i)=>btn(id,`<small>0${i+1}</small>${icon(id)}<b>${name}</b>${value(id)}`)).join('')}</div>
    </div><div class="ix-only">${btn('restock','全種類を1個ずつ補充','ix-main')}</div>`,'使い切っても、道具の位置はそのまま');
    function update(){
      stock.forEach(([id,name,n])=>{
        action(id).disabled=!n;
        action(id).setAttribute('aria-label',`${name} 残り${n}個を1個使う`);
        set(id,n?'×'+num(n):'空');
      });
    }
    stock.forEach(row=>click(row[0],()=>{
      if (!row[2]) return;
      row[2]--;
      update();
      pulse(field(row[0]));
      status(`${row[1]}を使用 · 残り${num(row[2])}個`);
    }));
    click('restock',()=>{
      stock.forEach(row=>row[2]++);
      update();
      status('元の位置に1個ずつ補充');
    });
    update();
  }

  function offline({focusRestart,show,field,action,click,set,status,animate,pulse}){
    let claimed=false;
    const elapsed=90, rate=3, extra=90, reward=elapsed*rate+extra;
    show(`<div class="ix-paper">
      <div class="ix-receipt-top">${icon('sun')}<div><b>留守中の収益</b><span>1 時間 30 分</span></div></div>
      <div class="ix-only" data-val="items" hidden>
        ${line('90分 × 毎分3 G','270 G')}${line('設備ボーナス','90 G')}
      </div>
      <div class="ix-sum">${value('total','+360')} <small>G</small></div>
      ${line('所持金',value('wallet','840 G'))}
    </div><div class="ix-only ix-col">${btn('detail','内訳を開く')}${btn('claim','まとめて受け取る','ix-main')}</div>`,'離席90分を想定したサンプル');
    const details=action('detail');
    details.setAttribute('aria-expanded','false');
    click('detail',()=>{
      const rows=field('items');
      rows.hidden=!rows.hidden;
      details.textContent=rows.hidden?'内訳を開く':'内訳を閉じる';
      details.setAttribute('aria-expanded',String(!rows.hidden));
      if (!rows.hidden) animate(rows,[{opacity:.3,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],160);
    });
    click('claim',()=>{
      if (claimed) return;
      claimed=true;
      action('claim').disabled=true;
      action('claim').textContent='受取済み';
      set('wallet',num(840+reward)+' G');
      pulse(field('wallet'));
      focusRestart();
      status('360 G を加算 · 残高 1,200 G');
    });
  }

  function prestige({focusRestart,show,root,field,action,click,set,status,pulse}){
    let state='preview';
    show(`<div class="ix-orbit">
      <div class="ix-seal"><div>${icon('sun')}</div></div>
      <div class="ix-label">${value('loop','次の周回での倍率')}</div>
      <strong>${value('effect','×1.0 → ×1.6')}</strong>
    </div>
    <div class="ix-only ix-col">
      <div class="ix-ledger">${line('所持金',value('gold','2,400 G → 0 G'))}${line('採掘機',value('rig','12台 → 0台'))}${line('引き継ぎ',value('keep','星の欠片 2 → 5個'))}</div>
      <div class="ix-confirm">${btn('advance','内容を確認','ix-main')}${btn('confirm','転生を確定')}</div>
    </div>`,'今の状態と転生後を比較できます');
    const review=action('advance'), ok=action('confirm');
    ok.disabled=true;
    click('advance',()=>{
      if (state==='done') return;
      const checking=state==='preview';
      state=checking?'confirm':'preview';
      review.textContent=checking?'戻る':'内容を確認';
      review.classList.toggle('ix-main',!checking);
      ok.classList.toggle('ix-main',checking);
      ok.disabled=!checking;
      status(checking?'所持金と採掘機がリセットされます':'取り消しました · 増減なし');
      review.focus({preventScroll:true});
    });
    click('confirm',()=>{
      if (state!=='confirm') return;
      state='done';
      ok.disabled=true;
      ok.textContent='転生済み';
      review.disabled=true;
      review.textContent='確認済み';
      root.classList.add('ix-done');
      set('loop','周回 2　/　生産倍率');
      set('effect','×1.6');
      set('gold','0 G');
      set('rig','0台');
      set('keep','星の欠片 5個');
      pulse(field('effect'));
      focusRestart();
      status('転生完了 · 欠片を3個獲得');
    });
  }

  global.AtlasIncremental={mount};
})(window);

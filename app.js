'use strict';
const $=id=>document.getElementById(id); let data=[],selected=null,timer;
const guide="このサイトをUIデザイン図鑑に追加してください。URL：[ここに貼る]。デザイン名・ID、共通基盤／スタイル／操作パターン／ゲームUI、テキスト／画像／動画／データ主体等の分類、視覚・余白・文字・配色・レイアウト、操作と状態、動き・レスポンシブ・アクセシビリティを分析。実際の観察と推定・未確認を分離し、元サイトの素材・コードをコピーせず独自の操作デモ（動きが重要なら無音の短い動画も）と再現用プロンプトを用意。UI Atlasのデータを更新し、動作確認して公開してください。";
function flash(message){clearTimeout(timer);$('toast').textContent=message;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,3000)}
async function copy(text){try{await navigator.clipboard.writeText(text)}catch{const el=document.createElement('textarea');el.value=text;el.style.position='fixed';el.style.left='-9999px';document.body.append(el);el.select();const ok=document.execCommand('copy');el.remove();if(!ok){flash('コピーできませんでした。本文を選択してコピーしてください。');return}}flash('コピーしました')}
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
const render={foundation:'<div class="mini"><div class="foundation-grid"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="token-row"><i style="background:#126453"></i><i style="background:#182431"></i><i style="background:#f4f6f8"></i><i style="background:#fff"></i><strong>4px / 12列</strong></div></div>',mori:'<div class="mini"><div class="mori-shell"><div class="mori-nav"><i></i><i></i><i></i></div><div class="mori-main"><div class="met"><span>進捗</span><strong>60%</strong></div><div class="mori-bars"><span style="height:40%"></span><span style="height:65%"></span><span style="height:35%"></span><span style="height:100%"></span><span style="height:60%"></span></div><div>今日の目標</div></div></div></div>',filter:'<div class="mini"><div class="sample-list"><div class="mini-search">検索： すべて</div><span>スケジュール　完了</span><span>復習ノート　未完了</span><span>デザイン確認　未完了</span></div></div>',morph:'<div class="mini morph-demo"><div class="shape"></div><div class="demo-message">素材 → 完成形</div></div>',type:'<div class="mini type-demo"><div class="type-word">MAKE<br><span>IT.</span></div></div>',line:'<div class="mini line-demo"><div class="line-element"></div></div>',journey:'<div class="mini journey-demo"><svg class="journey-svg" viewBox="0 0 280 112" aria-hidden="true"><path d="M18 94 L18 42 Q18 21 40 21 L103 21 Q125 21 125 44 L125 72 Q125 94 148 94 L260 94" fill="none" stroke="#9bafd9" stroke-width="12" stroke-linecap="round"/><path d="M18 94 L18 42 Q18 21 40 21 L103 21 Q125 21 125 44 L125 72 Q125 94 148 94 L260 94" fill="none" stroke="#344d77" stroke-dasharray="4 8" stroke-width="2" class="journey-path"/><circle class="journey-marker" cx="18" cy="94" r="9"/><circle cx="260" cy="94" r="6" fill="#344d77"/></svg><div class="demo-message">旅の途中 · 0%</div></div>'};
render.juice='<div class="mini game-stage"><p class="game-label">CLICK FEEDBACK</p><p class="game-counter">0</p><button class="game-click" type="button">CLICK!</button><div class="game-fx" aria-hidden="true"></div></div>';render.reward='<div class="mini game-stage"><p class="game-label">REWARD REVEAL</p><div class="game-crystal" aria-hidden="true">◈</div><div class="game-fx" aria-hidden="true"></div><div class="reward-text" role="status">報酬を開封</div><button class="game-click" type="button">OPEN</button></div>';
// Keep selections independent of catalog filtering and detail navigation.
const comboIds=new Set();let comboPrimary='';
const presets=[
  {
    "id": "practical",
    "title": "整理された実用アプリ",
    "kind": "Web・学習・管理",
    "goal": "学習、家計、在庫などのダッシュボード",
    "ids": [
      "foundation-01",
      "mori-01",
      "filter-01",
      "ref-toggle",
      "ref-columns"
    ],
    "primary": "mori-01",
    "lead": "落ち着いた配色と検索、状態切替。情報を見つけやすく。",
    "note": "一覧と設定はMORIを主軸に、検索はFILTER、表示密度はCOUPLED SWITCH。カード配分の変化は局所の詳細表示に限定し、過剰な演出を避ける。"
  },
  {
    "id": "media",
    "title": "リッチなメディアUI",
    "kind": "Web・スマホ",
    "goal": "音楽・映画・アニメなどのメディア閲覧アプリ",
    "ids": [
      "ref-nav",
      "ref-expand",
      "ref-spacing",
      "ref-toggle",
      "ref-columns"
    ],
    "primary": "ref-expand",
    "lead": "光るナビ、連続するカードの展開、選択に連動した配置。",
    "note": "LUMINOUS NAVはナビゲーション、EXPANDING CARDは同じカードの詳細展開、他は余白と密度の連動に限定。同一レイアウトで別々のグリッドを混用しない。"
  },
  {
    "id": "story",
    "title": "映像的なブランドサイト",
    "kind": "Web・作品紹介",
    "goal": "商品や作品の世界観を伝える紹介サイト",
    "ids": [
      "type-01",
      "morph-01",
      "journey-01",
      "line-01"
    ],
    "primary": "type-01",
    "lead": "文字と素材の変化、スクロールで進む物語。",
    "note": "入口はLINE GATE、見出しはKINETIC TYPE、工程は素材モーフ、区間の進捗はJOURNEY。基本のナビと内容は演出無しでも利用できるようにする。"
  },
  {
    "id": "fantasy",
    "title": "幻想的なゲームタイトル",
    "kind": "ゲーム・タイトル",
    "goal": "ファンタジーゲームの起動画面・メインメニュー",
    "ids": [
      "da-logo",
      "da-wind",
      "da-parallax",
      "da-pulse",
      "da-boot",
      "da-play",
      "da-wipe",
      "da-panels",
      "da-quality"
    ],
    "primary": "da-panels",
    "lead": "風で組み上がるロゴ、鼓動する光、奥行きと開始演出。",
    "note": "起動はLOADING RITUAL、タイトルはWIND LETTERS・BREATHING WIND・PARALLAX・WORLD PULSE、開始操作はPULSE CTAからGUST WIPE。常時背景と一時的演出の強弱を分ける。"
  },
  {
    "id": "click",
    "title": "押すだけで気持ちいい操作",
    "kind": "ゲーム・クリック",
    "goal": "クリッカーや反応の良いカジュアルゲーム",
    "ids": [
      "juice-01",
      "threshold-01",
      "da-hit",
      "dp-pattern",
      "dp-deviation",
      "dp-decay",
      "da-quality"
    ],
    "primary": "juice-01",
    "lead": "押下の反発・粒子・数値、節目だけ大きな衝撃。",
    "note": "通常クリックは軽く明確に反応し、節目の達成だけTHRESHOLDとIMPACT PHYSICSを強く使う。基本動作は予測可能にし、変化は演出の範囲に限定。意図した終了を妨げない。"
  },
  {
    "id": "reward",
    "title": "アイテム獲得・開封演出",
    "kind": "ゲーム・コレクション",
    "goal": "アイテム獲得、宝箱、報酬確定の演出",
    "ids": [
      "impact-01",
      "da-chest",
      "da-reveal",
      "da-suck",
      "dp-anticip",
      "dp-release",
      "dp-decay"
    ],
    "primary": "impact-01",
    "lead": "予兆から中央への収束、衝撃、余韻、収納まで滑らかに。",
    "note": "予兆→開封→連動衝撃→結果確定→収納という一本のタイムラインに統合。衝撃は到着と同期し、別々の爆発を重ねない。明示的なスキップ・終了を用意し、課金や反復を誘導しない。"
  },
  {
    "id": "battle",
    "title": "見やすく手応えのある戦闘",
    "kind": "ゲーム・戦闘HUD",
    "goal": "RPG・アクションゲームの戦闘とHUD",
    "ids": [
      "da-panels",
      "da-hp",
      "da-cooldown",
      "da-hit",
      "da-notice",
      "da-quality",
      "da-landscape"
    ],
    "primary": "da-panels",
    "lead": "HP残像、準備完了、ヒット衝撃、重要度別通知。",
    "note": "HUDの数値と実際のゲーム状態を優先。減少残像・準備完了・通知・ヒット反応は別レイヤーに分離。負荷と可読性に応じて演出を減らす。"
  },
  {
    "id": "growth",
    "title": "成長・スキルツリー",
    "kind": "ゲーム・育成",
    "goal": "育成・合成・スキル解放画面",
    "ids": [
      "skill-01",
      "da-starpath",
      "da-fusion",
      "da-cards",
      "da-xp",
      "da-results",
      "da-hold"
    ],
    "primary": "da-starpath",
    "lead": "経路の点灯、素材の吸着、段階的な達成の可視化。",
    "note": "成長の通常進捗はALMOST THERE、スキル解放はSTAR TRACEとLINK UNLOCKをひとつの反応に。FUSION COREは合成、STAGGER CARDSは選択、RESULT COUNT-UPは結果に使い、消費操作は長押し確認。"
  },
  {
    "id": "incremental",
    "title": "指に馴染むインクリゲーム",
    "kind": "ゲーム・採掘と強化",
    "goal": "手動の採掘からまとめ買い・生産の自動化まで進むインクリメンタルゲーム",
    "ids": [
      "inc-press",
      "inc-hold",
      "inc-digits",
      "inc-bulk",
      "inc-auto"
    ],
    "primary": "inc-press",
    "lead": "押し心地を選び、連打から自動運転まで同じテンポで。",
    "note": "採掘はPRESSの押し面とHOLDの入力処理を1個のボタンに統合し、手動の1回を二重計上しない。所持金はDIGITS、強化はBULK、設備の周回はAUTOに任せる。手動採掘と設備の収入は別々に記録し、表示だけをまとめる。"
  },
  {
    "id": "factory",
    "title": "生産ラインの最適化",
    "kind": "ゲーム・工場と物流",
    "goal": "どこを強化するか見て判断できる放置工場",
    "ids": [
      "inc-flow",
      "inc-reserve",
      "inc-queue",
      "inc-slots"
    ],
    "primary": "inc-flow",
    "lead": "詰まりを見抜き、在庫の範囲と生産の順番を整える。",
    "note": "FLOWで流量を比較し、RESERVEは倉庫の範囲指定、QUEUEは制作予約、SLOTSは消耗品の固定位置に使う。倉庫と予約の在庫は別枠にして二重に引かない。"
  },
  {
    "id": "return",
    "title": "放置からの復帰と転生",
    "kind": "ゲーム・長期育成",
    "goal": "離席中の成果を受け取り、次の周回を選ぶ育成ゲーム",
    "ids": [
      "inc-offline",
      "inc-foil",
      "inc-prestige",
      "da-quality"
    ],
    "primary": "inc-offline",
    "lead": "明細を確かめ、特別な報酬を眺めてから次の周回へ。",
    "note": "復帰はOFFLINEの明細と受取だけで完結させる。FOILは本人が選んだ報酬の鑑賞用に限定。転生は別画面に分け、PRESTIGEの比較後にだけ確定する。負荷と動きの軽減設定に応じて反射を静止させる。"
  }
];
function exactPreset(rows){const ids=new Set(rows.map(d=>d.id));return presets.find(p=>p.ids.length===ids.size&&p.ids.every(id=>ids.has(id)))}
function applyPreset(p){if(!$('preset-merge').checked)comboIds.clear();p.ids.filter(id=>data.some(d=>d.id===id)).forEach(id=>comboIds.add(id));comboPrimary=p.primary;showCombo();}
function renderPresets(){
 $('preset-total').textContent=presets.length+'種類';
 $('preset-grid').replaceChildren(...presets.map(p=>{
  const b=node('button','preset-card');b.type='button';b.dataset.preset=p.id;b.setAttribute('aria-pressed','false');
  b.append(node('span','preset-kind',p.kind),node('strong','preset-title',p.title),node('span','preset-lead',p.lead),node('span','preset-count',p.ids.length+'件を選択 →'));
  b.addEventListener('click',()=>applyPreset(p));return b;
 }));
}
function showCombo(){if(comboIds.size<2)return;$('combo-panel').hidden=false;$('combo-generate').setAttribute('aria-expanded','true');syncCombo();$('combo-title').focus({preventScroll:true});$('combo-panel').scrollIntoView({block:'start'})}

function combinePrompt(rows, project, primaryId){
 if(!rows.length)return '';
 const primary=rows.find(d=>d.id===primaryId)||rows[0];
 const scope={'共通基盤':'全体の設計規約','デザインスタイル':'画面の見た目・情報階層','操作パターン':'該当の操作や状態遷移','ゲームUI':'該当するゲーム内の操作・演出'};
 const preset=exactPreset(rows);
 const goal=project.trim()||('[制作したいサイト・ゲームの概要を記入]'+(preset?'（用途例：'+preset.goal+'）':''));
 const header=[
  '【制作対象】'+goal,
  'UI Atlasの次の'+rows.length+'種類を組み合わせ、単一の一貫したUIを設計・実装してください。',
  '【統合方針】',
  ...(preset?['・選択テンプレート：'+preset.title+'。'+preset.note]:[]),
  '・共通UI基盤（FOUNDATION-01）：4px基準の余白トークンを統一し、PC/タブレット/スマホの4/8/12列、可読性、WCAG 2.2 AA、キーボード・フォーカス、主要操作48px以上、動きの軽減設定を優先する。ゲームは入力方式・プラットフォームに合わせる。',
  '・主軸：'+primary.name+'（'+primary.id.toUpperCase()+'）。同じ画面・部品で視覚や動きの規則が競合するときは、共通基盤と制作目的を優先した上で、この主軸を参考にする。',
  '・各デザインの適用先（画面・部品・状態・演出のタイミング）を整理し、矛盾する特徴を同じ箇所に無理に重ねない。主軸以外の特徴も適した箇所で活かす。不要な競合が残る場合は選択理由を示す。',
  '・以下の個別仕様は上の制作対象に読み替える。個別に別作品を作らず、元作品の素材やコードを無断転載しない。既存作品の機能と世界観を維持する。'
 ];
 const parts=rows.map((d,i)=>[
  '【'+(i+1)+'. '+d.name+'（'+d.id.toUpperCase()+'）】',
  '適用の目安：'+(scope[d.kind]||d.kind)+'／'+d.why,
  '特徴：'+d.lead,
  ...d.features.map(([k,v])=>'・'+k+'：'+v),
  '個別の設計指示：'+d.prompt,
  '参考の限界：'+d.limits,
  '図鑑：https://almondusagi.github.io/ui-atlas/#'+d.id
 ].join('\n'));
 return [...header,'',...parts.map(p=>p+'\n'),'【合格条件】選んだ各デザインがどこに反映されたか一覧で示す。余白・色・文字・状態とモーションの競合をレビューし、PC/スマホ、キーボード、動きの軽減、主要操作と既存機能の回帰を確認。未確認事項は正直に明記する。'].join('\n');
}
function comboRows(){return [...comboIds].map(id=>data.find(d=>d.id===id)).filter(Boolean)}
function syncCombo(){
 const rows=comboRows();const n=rows.length;const preset=exactPreset(rows);
 document.querySelectorAll('.preset-card').forEach(e=>{const on=e.dataset.preset===preset?.id;e.classList.toggle('preset-active',on);e.setAttribute('aria-pressed',String(on))});
 if(!rows.some(d=>d.id===comboPrimary))comboPrimary=rows[0]?.id||'';
 $('combo-count').textContent=n+'件選択中';$('combo-generate').disabled=n<2;$('combo-clear').disabled=n===0;$('combo-copy').disabled=n<2;
 document.querySelectorAll('.combo-check').forEach(e=>{e.checked=comboIds.has(e.value);e.closest('.card')?.classList.toggle('combo-picked',e.checked)});
 $('detail-combo-check').checked=!!selected&&comboIds.has(selected.id);
 const chips=rows.map(d=>{const chip=node('button','combo-chip',d.name+' ×');chip.type='button';chip.dataset.comboRemove=d.id;chip.setAttribute('aria-label',d.name+'を選択解除');chip.addEventListener('click',()=>{setCombo(d.id,false);($('combo-selected').querySelector('button')||$('combo-close')).focus()});return chip});$('combo-selected').replaceChildren(...chips);
 if(!n)$('combo-selected').append(node('p','small','図鑑のチェックボックスで2件以上選択してください。'));
 const sel=$('combo-primary');sel.replaceChildren(...rows.map(d=>{const o=node('option','',d.name);o.value=d.id;return o}));sel.value=comboPrimary;sel.disabled=n<2;
 $('combo-output').value=n>=2?combinePrompt(rows,$('combo-project').value,comboPrimary):'';
 try{localStorage.setItem('ui-atlas-combo-v1',JSON.stringify({ids:[...comboIds],primary:comboPrimary}))}catch{}
}
function setCombo(id,on){if(!data.some(d=>d.id===id))return;if(on)comboIds.add(id);else comboIds.delete(id);syncCombo()}
function makeComboChoice(d){const l=node('label','combo-choice');const c=node('input','combo-check');c.type='checkbox';c.value=d.id;c.checked=comboIds.has(d.id);c.setAttribute('aria-label',d.name+'を組み合わせに追加');c.addEventListener('change',()=>setCombo(d.id,c.checked));l.append(c,node('span','','組み合わせに追加'));return l}
function restoreCombo(){try{const v=JSON.parse(localStorage.getItem('ui-atlas-combo-v1')||'null');if(Array.isArray(v?.ids))v.ids.filter(id=>data.some(d=>d.id===id)).forEach(id=>comboIds.add(id));if(typeof v?.primary==='string')comboPrimary=v.primary}catch{}}
function makeCard(d){const a=node('article','card');const preview=node('div','card-preview');preview.setAttribute('aria-hidden','true');preview.innerHTML='<div class="render">'+(render[d.preview]||'')+'</div>';preview.inert=true;
if(d.preview==='motion:impact'){const img=node('img','motion-poster');img.src='videos/impact.jpg';img.alt='';preview.querySelector('.render').append(img)}
else if(d.preview.startsWith('motion:'))AtlasMotion.mount(preview.querySelector('.render'),d,false);
else if(d.preview.startsWith('incremental:'))AtlasIncremental.mount(preview.querySelector('.render'),d,false);
a.append(preview);const c=node('div','card-content');const tags=node('div','tags');tags.append(node('span','tag kind',d.kind));d.media.forEach(x=>tags.append(node('span','tag',x)));c.append(tags,node('h3','',d.name),node('p','',d.lead),node('span','status',d.status+' · '+d.id.toUpperCase()));if(d.video)c.append(node('span','motion-badge','モーション動画あり'));const link=node('a','button outline','詳細・操作デモ');link.href='#'+d.id;c.append(makeComboChoice(d),link);a.classList.toggle('combo-picked',comboIds.has(d.id));a.append(c);return a}
function list(){const q=$('q').value.trim().toLowerCase();const k=$('kind').value,m=$('media').value,source=$('source').value;const found=data.filter(d=>(source==='all'||(source==='incremental'&&d.id.startsWith('inc-'))||(source==='divinity'&&d.id.startsWith('da-'))||(source==='click'&&['juice-01','reward-01','threshold-01','skill-01','impact-01'].includes(d.id))||(source==='web'&&d.kind!=='ゲームUI'&&!d.id.startsWith('ref-'))||(source==='reward'&&d.id.startsWith('dp-'))||(source==='reference6'&&d.id.startsWith('ref-')))&&(k==='all'||k===d.kind)&&(m==='all'||d.media.includes(m))&&[d.id,d.name,d.kind,d.lead,d.origin,...d.tags,...d.media].join(' ').toLowerCase().includes(q));$('cards').replaceChildren(...found.map(makeCard));$('result-count').textContent=found.length+' / '+data.length+' 件';$('empty').hidden=found.length!==0}
function addControls(host){const c=node('div','controls');host.append(c);return c}
function slider(parent,label,onInput){const l=node('label','',label);const range=node('input');range.type='range';range.min='0';range.max='100';range.value='0';range.setAttribute('aria-label',label);const counter=node('span','small','0%');l.append(range);parent.append(l,counter);const run=()=>{counter.textContent=range.value+'%';onInput(Number(range.value)/100)};range.addEventListener('input',run);run();return range}
let disposeDemo;
function leaveDemo(){
  disposeDemo?.();
  disposeDemo=undefined;
  $('ix-nav').hidden=true;
}
function incrementalNav(d){
  const group=data.filter(row=>row.id.startsWith('inc-'));
  const i=group.indexOf(d);
  const nav=$('ix-nav');
  const link=(id,label)=>{
    const a=node('a','',label);
    a.href='#'+id;
    return a;
  };
  nav.replaceChildren(
    link(group[(i+group.length-1)%group.length].id,'← 前へ'),
    link('incremental','インクリ一覧 '+(i+1)+' / '+group.length),
    link(group[(i+1)%group.length].id,'次へ →')
  );
  nav.hidden=false;
}
function demo(d){const host=$('live-demo');host.replaceChildren();const visual=node('div','render');visual.innerHTML=render[d.preview]||'';host.append(visual);if(d.preview==='motion:impact'){visual.replaceChildren();const img=node('img','motion-poster');img.src='videos/impact.jpg';img.alt='カードと周囲が衝撃で揺れる瞬間';const msg=node('p','impact-note','採用された60fps版を下の動画で再生できます。');visual.append(img,msg)}
else if(d.preview.startsWith('motion:')){visual.replaceChildren();AtlasMotion.mount(visual,d,true);}
else if(d.preview.startsWith('incremental:')){
  incrementalNav(d);
  disposeDemo=AtlasIncremental.mount(visual,d,true);
}
$('demo-note').textContent=d.try || (d.id.startsWith('ref-')?'参考録画の動きを独自の素材とモーションで再現したスタディです。元映像の素材やコードは使用していません。':d.id.startsWith('dp-')?'研究と参考動画の考え方を視覚化したオリジナルデモです。ドーパミンの実測ではありません。':d.status==='記事参考・独自デモ'?'このデモは記事に記載された発想を独自に実装したものです。元サイトの挙動・素材のコピーではありません。':(d.kind==='ゲームUI'?'元作品の動きを設計の単位に分けた独自サンプルです。素材はオリジナル。':'共通仕様の考え方を体験する独自のサンプルです。'));
const video=$('motion-video');video.pause();$('video-panel').hidden=!d.video;if(d.video){video.src=d.video;video.load()}else video.removeAttribute('src');
if(d.preview==='juice'||d.preview==='reward'){const stage=visual.querySelector('.game-stage');const btn=stage.querySelector('.game-click');const fx=stage.querySelector('.game-fx');let count=0,busy=false,bounce=null,shake=null;const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;const pop=(label)=>{if(reduced())return;while(fx.children.length>36)fx.firstElementChild.remove();const n=node('span','fx-number',label);fx.append(n);n.animate([{transform:'translate(-50%,0)',opacity:1},{transform:'translate(-50%,-56px)',opacity:0}],{duration:560,easing:'ease-out'}).onfinish=()=>n.remove();for(let i=0;i<10;i++){const e=node('i','fx');fx.append(e);const a=i*Math.PI*2/10;const r=48+(i%3)*12;e.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) rotate(120deg) scale(.4)',opacity:0}],{duration:520,easing:'ease-out'}).onfinish=()=>e.remove()}};const pulse=()=>{if(reduced())return;bounce?.cancel();shake?.cancel();bounce=btn.animate([{transform:'translateY(5px) scale(.9)'},{transform:'translateY(-4px) scale(1.10)',offset:.35},{transform:'translateY(0) scale(1)'}],{duration:300,easing:'cubic-bezier(.2,.65,.35,1)'});shake=stage.animate([{transform:'translateX(-2px)'},{transform:'translateX(2px)'},{transform:'translateX(0)'}],{duration:100})};btn.addEventListener('click',()=>{if(d.preview==='juice'){count++;stage.querySelector('.game-counter').textContent=count;pulse();pop('+1');return}if(busy)return;busy=true;btn.disabled=true;const gem=stage.querySelector('.game-crystal'),msg=stage.querySelector('.reward-text');gem.classList.remove('revealed');msg.textContent='開封中…';if(!reduced())gem.animate([{transform:'scale(.80) rotate(-8deg)'},{transform:'scale(1.18) rotate(8deg)',offset:.4},{transform:'scale(1) rotate(0deg)'}],{duration:500});setTimeout(()=>{gem.classList.add('revealed');msg.textContent='スター × 3 を獲得！';pop('+3');btn.disabled=false;btn.textContent='もう一度';busy=false},reduced()?0:420)})}
if(d.preview==='foundation'){const c=addControls(host);const l=node('label','','表示する余白');const sel=node('select');[4,8,12,16,24,32].forEach(n=>{const o=node('option','',n+'px');o.value=String(n);sel.append(o)});sel.value='8';l.append(sel);c.append(l);sel.addEventListener('change',()=>visual.querySelector('.foundation-grid').style.gap=sel.value+'px')}
if(d.preview==='mori'){let dark=false;const c=addControls(host);const b=node('button','button outline','ダーク表示を試す');b.type='button';b.addEventListener('click',()=>{dark=!dark;const shell=visual.querySelector('.mori-shell');shell.style.background=dark?'#1c2a34':'';visual.querySelector('.mini').style.background=dark?'#111b24':'';visual.querySelector('.mori-nav').style.background=dark?'#233d37':'';visual.querySelectorAll('.mori-main>div').forEach(e=>{e.style.background=dark?'#233d37':'';e.style.color=dark?'#edf4f6':''});b.textContent=dark?'ライト表示に戻す':'ダーク表示を試す'});c.append(b)}
if(d.preview==='filter'){visual.replaceChildren();const c=addControls(host);const label=node('label','','タスクを検索');const input=node('input');input.type='search';input.placeholder='例：復習';label.append(input);const stateLabel=node('label','','状態');const select=node('select');['すべて','完了','未完了'].forEach(t=>select.append(node('option','',t)));stateLabel.append(select);const results=node('div','small-list');const count=node('div','small');count.setAttribute('role','status');const clear=node('button','button outline','条件をクリア');clear.type='button';c.append(label,stateLabel,results,count,clear);const records=[['スケジュール作成','完了'],['復習ノート','未完了'],['デザイン確認','未完了']];const sync=()=>{const r=records.filter(([name,state])=>name.includes(input.value.trim())&&(select.value==='すべて'||select.value===state));results.replaceChildren(...r.map(([name,state])=>node('div','',name+' · '+state)));count.textContent=r.length?r.length+' 件':'該当なし。条件をクリアしてください。'};input.addEventListener('input',sync);select.addEventListener('change',sync);clear.addEventListener('click',()=>{input.value='';select.value='すべて';sync();input.focus()});sync()}
if(d.preview==='morph'){const c=addControls(host);const shape=visual.querySelector('.shape'),msg=visual.querySelector('.demo-message');slider(c,'変形の進捗',p=>{const a=[8,25,40,0,84,14,98,60,62,100,5,76],b=[5,5,50,5,95,5,95,95,50,95,5,95],v=a.map((x,i)=>x+(b[i]-x)*p);shape.style.clipPath='polygon('+Array.from({length:6},(_,i)=>v[2*i]+'% '+v[2*i+1]+'%').join(',')+')';shape.style.transform='rotate('+(-18+18*p)+'deg)';shape.style.background='rgb('+Math.round(157+52*p)+','+Math.round(115+51*p)+','+Math.round(83+38*p)+')';msg.textContent=p===1?'完成形':p===0?'素材':'加工中'})}
if(d.preview==='type'){const c=addControls(host),word=visual.querySelector('.type-word');const phrases=['MAKE IT.','SHAPE IT.','FEEL IT.'];let i=0;const b=node('button','button outline','次の言葉');b.addEventListener('click',()=>{i=(i+1)%phrases.length;word.textContent=phrases[i];if(!matchMedia('(prefers-reduced-motion: reduce)').matches)word.animate([{opacity:.15,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'ease-out'})});c.append(b)}
if(d.preview==='line'){const v=visual.querySelector('.mini');v.replaceChildren();const b=node('button','line-button');b.type='button';b.setAttribute('aria-label','一本線の入口を開閉');b.setAttribute('aria-expanded','false');b.append(node('span','line-element'));const reveal=node('div','line-reveal');reveal.append(node('h3','','ここから始まる。'),node('p','','余白の中から、内容が現れる。'));const hint=node('span','small','線をタップして開く');v.append(b,reveal,hint);b.addEventListener('click',()=>{let open=reveal.classList.toggle('open');b.setAttribute('aria-expanded',String(open));hint.textContent=open?'線をタップして閉じる':'線をタップして開く'})}
if(d.preview==='journey'){const c=addControls(host);const path=visual.querySelector('.journey-path'),mark=visual.querySelector('.journey-marker'),msg=visual.querySelector('.demo-message');slider(c,'旅の進捗',p=>{const pt=path.getPointAtLength(path.getTotalLength()*p);mark.setAttribute('cx',pt.x);mark.setAttribute('cy',pt.y);msg.textContent=(p===1?'到着':p===0?'出発':'旅の途中')+' · '+Math.round(p*100)+'%'})}}
function show(id,focus=true){const d=data.find(x=>x.id===id);if(!d){$('detail').hidden=true;selected=null;$('motion-video').pause();return}selected=d;$('detail-combo-check').checked=comboIds.has(d.id);$('detail').hidden=false;$('detail-id').textContent=d.id.toUpperCase()+' / '+d.kind+' / '+d.status;$('detail-title').textContent=d.name;$('detail-lead').textContent=d.lead;$('why').textContent=d.why;$('limits').textContent=d.origin+' '+d.limits;$('feature-list').replaceChildren(...d.features.map(([k,v])=>{const f=node('div','feature');f.append(node('strong','',k),node('p','',v));return f}));const links=d.sources.map(([t,u])=>{const li=node('li');const a=node('a','',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';li.append(a);return li});$('sources').replaceChildren(...links);if(!links.length)$('sources').append(node('li','','独自の設計・実装'));$('prompt').value=d.prompt;$('prompt-note').textContent='制作の指定例：「'+d.name+'（'+d.id.toUpperCase()+'）の設計仕様で、〇〇を作って」';demo(d);if(focus){$('detail-title').focus({preventScroll:true});$('detail').scrollIntoView({block:'start'})}}
function route(){
  leaveDemo();
  const id=decodeURIComponent(location.hash.slice(1));
  if(data.some(d=>d.id===id)){show(id);return}
  $('detail').hidden=true;
  selected=null;
  $('motion-video').pause();
  if(id==='incremental'){
    $('q').value='';
    $('kind').value=$('media').value='all';
    $('source').value='incremental';
    list();
    $('filters').scrollIntoView({block:'start'});
    $('source').focus({preventScroll:true});
  }else if(id==='catalog')$('catalog').scrollIntoView({block:'start'});
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href="#incremental"]');
  if(link&&location.hash===link.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
    e.preventDefault();
    route();
  }
});
function filterCatalog(){
  if(location.hash==='#incremental' && $('source').value!=='incremental'){
    history.replaceState(history.state,'','#catalog');
  }
  list();
}
['q','kind','media','source'].forEach(k=>$(k).addEventListener(k==='q'?'input':'change',filterCatalog));
$('reset').addEventListener('click',()=>{
  $('q').value='';
  $('kind').value=$('media').value=$('source').value='all';
  filterCatalog();
  $('q').focus();
});
$('guide-button').addEventListener('click',()=>copy(guide));$('copy-prompt').addEventListener('click',()=>{if(selected)copy(selected.prompt)});$('combo-generate').addEventListener('click',showCombo);
$('combo-close').addEventListener('click',()=>{$('combo-panel').hidden=true;$('combo-generate').setAttribute('aria-expanded','false');if(!$('combo-generate').disabled)$('combo-generate').focus();else $('q').focus()});
$('combo-clear').addEventListener('click',()=>{comboIds.clear();syncCombo()});
$('combo-project').addEventListener('input',()=>{$('combo-output').value=comboIds.size>=2?combinePrompt(comboRows(),$('combo-project').value,comboPrimary):''});
$('combo-primary').addEventListener('change',()=>{comboPrimary=$('combo-primary').value;syncCombo()});
$('combo-copy').addEventListener('click',()=>{if(comboIds.size>=2)copy($('combo-output').value)});
$('detail-combo-check').addEventListener('change',e=>{if(selected)setCombo(selected.id,e.target.checked)});
window.addEventListener('hashchange',route);
fetch('./designs.json?v=inc1').then(r=>{if(!r.ok)throw Error('load');return r.json()}).then(x=>{
  data=x;
  restoreCombo();
  renderPresets();
  $('count').textContent=data.length;
  // A direct study link needs only its collection, not the other canvas previews.
  if(location.hash.startsWith('#inc-') && data.some(d=>'#'+d.id===location.hash)){
    $('source').value='incremental';
  }
  if(location.hash!=='#incremental') list();
  syncCombo();
  route();
}).catch(()=>{$('result-count').textContent='データの読み込みに失敗しました。再読み込みしてください。'});


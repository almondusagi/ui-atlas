'use strict';
const $ = (id) => document.getElementById(id);
let data = [],
  selected = null,
  timer;
const guide =
  '次の参考資料をUIデザイン図鑑に追加してください。[URL] [気になった場面]。既存IDとの違い、用途・種類・制作物の主体・デモ形式を整理し、実際に確認できた範囲と提案を分けてください。一次資料と確認した版を記録し、独自のデモ、試し方、制作指示、合格条件、使い分けのリンクを用意してください。動きが重要なら独自の無音動画も添え、検索・操作・コピー・狭い画面を検証してください。';
function flash(message) {
  clearTimeout(timer);
  $('toast').textContent = message;
  $('toast').hidden = false;
  timer = setTimeout(() => ($('toast').hidden = true), 3000);
}
async function copy(text, field) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const before = document.activeElement;
    const temp = field || node('textarea');
    if (!field) {
      temp.value = text;
      temp.readOnly = true;
      temp.style.cssText = 'position:fixed;left:-9999px';
      document.body.append(temp);
    }
    temp.focus({ preventScroll: true });
    temp.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {}
    if (!field) temp.remove();
    if (copied || !field) before?.focus({ preventScroll: true });
    if (!copied) {
      if (field) flash('本文を選択しました。端末のコピー操作を使ってください。');
      else window.prompt('依頼文を選択してコピーしてください。', text);
      return;
    }
  }
  flash('コピーしました');
}
function node(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
const render = {
  foundation:
    '<div class="mini"><div class="foundation-grid"><i></i><i></i><i></i><i></i></div><div class="token-row"><i style="background:#126453"></i><i style="background:#182431"></i><i style="background:#f4f6f8"></i><i style="background:#fff"></i><strong>余白 8px / 4列</strong></div></div>',
  mori: '<div class="mini"><div class="mori-shell"><div class="mori-nav"><i></i><i></i><i></i></div><div class="mori-main"><div class="met"><span>進捗</span><strong>60%</strong></div><div class="mori-bars"><span style="height:40%"></span><span style="height:65%"></span><span style="height:35%"></span><span style="height:100%"></span><span style="height:60%"></span></div><div>今日の目標</div></div></div></div>',
  filter:
    '<div class="mini"><div class="sample-list"><div class="mini-search">検索： すべて</div><span>スケジュール作成　完了</span><span>復習ノート　未完了</span><span>デザイン確認　未完了</span></div></div>',
  morph:
    '<div class="mini morph-demo"><div class="shape"></div><div class="demo-message">素材 → 完成形</div></div>',
  type: '<div class="mini type-demo"><div class="type-word">MAKE<br><span>IT.</span></div></div>',
  line: '<div class="mini line-demo"><div class="line-element"></div></div>',
  journey:
    '<div class="mini journey-demo"><svg class="journey-svg" viewBox="0 0 280 112" aria-hidden="true"><path d="M18 94 L18 42 Q18 21 40 21 L103 21 Q125 21 125 44 L125 72 Q125 94 148 94 L260 94" fill="none" stroke="#9bafd9" stroke-width="12" stroke-linecap="round"/><path d="M18 94 L18 42 Q18 21 40 21 L103 21 Q125 21 125 44 L125 72 Q125 94 148 94 L260 94" fill="none" stroke="#344d77" stroke-dasharray="4 8" stroke-width="2" class="journey-path"/><circle class="journey-marker" cx="18" cy="94" r="9"/><circle cx="260" cy="94" r="6" fill="#344d77"/></svg><div class="demo-message">旅の途中 · 0%</div></div>'
};
render.juice =
  '<div class="mini game-stage"><p class="game-label">CLICK FEEDBACK</p><p class="game-counter">0</p><button class="game-click" type="button">CLICK!</button><div class="game-fx" aria-hidden="true"></div></div>';
render.reward =
  '<div class="mini game-stage"><p class="game-label">REWARD REVEAL</p><div class="game-crystal" aria-hidden="true">◈</div><div class="game-fx" aria-hidden="true"></div><div class="reward-text" role="status">報酬を開封</div><button class="game-click" type="button">OPEN</button></div>';
// Keep selections independent of catalog filtering and detail navigation.
const comboIds = new Set();
let comboPrimary = '';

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
    "lead": "進捗を読む → 検索で絞る → 密度を選ぶ",
    "note": "主領域は目標と進捗、補助領域は履歴に使う。全体の列数と三枚のカード内の24分割を区別し、検索や表示密度を変えても選択を保つ。",
    "check": "検索で0件にして解除し、表示密度を往復しても選んだ行が残るか試す。"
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
    "lead": "タブで探す → 一覧から開く → 同じ位置へ戻る",
    "note": "上部ナビは現在地を示す。広い面では隣の幅を譲って詳細を開き、狭い面では下へ開く。行間の変更とホバー時の浮き上がりを別々に扱う。",
    "check": "キーボードで詳細を閉じて元のカードに戻り、表示密度を変えても同じ作品を開けるか試す。"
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
    "lead": "線の入口 → 短い見出し → 工程と道をたどる",
    "note": "入口を一度だけ開き、見出しを読んでから工程へ進む。道の進捗を一つの基準にし、工程の区間内だけ素材を変形する。本文への直接移動も用意する。",
    "check": "途中から戻って同じ位置へ進み、現在地、工程名、形が一致するか試す。"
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
    "lead": "読み込み → タイトル → 開始 → メニュー",
    "note": "読み込み中は進捗を優先。タイトル文字の着地後に開始を目立たせ、風・光・視差は背面で控えめにする。開始後は帯でメニューへ渡し、軽量時は背景から静止させる。",
    "check": "再訪・低速読込・演出省略を試し、準備前の開始と二重遷移が起きないことを確認する。"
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
    "lead": "入力 → 小さな反発 → 節目で強調",
    "note": "通常入力は1回につき数値更新1回と局所反発だけ。節目だけゲージ、命中感、最後の一拍を同じイベントに結び、揺れと粒を重複させない。",
    "check": "単発、連打、一括加算で同じ総量を与え、達成数と残量を比較する。"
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
    "lead": "ためる → 開く → 結果を読む → 収納する",
    "note": "箱を開ける前に内容を確定。単品なら一枚、複数なら最後の注目枠だけを着地の主役にする。光と衝撃を同じ瞬間に集め、収納は結果を読んだ後に行う。",
    "check": "各段階でスキップし、通常再生と同じ所持数・収納先になるか試す。"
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
    "lead": "状態を見る → 命中 → 回復・再使用",
    "note": "体力・残秒・操作面を固定し、反動は戦闘領域内に限定する。通知は操作面を避け、軽量時は装飾から減らす。端末回転時は表示とタッチ座標を一緒に更新する。",
    "check": "回転・低負荷設定・連続被弾を重ねても現在HPと使用可否を判別できるか試す。"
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
    "lead": "経験を積む → 候補を選ぶ → 経路を開く",
    "note": "取得条件を一箇所で判定し、取得済みの枝だけに光を通す。選択、合成、集計を別の段階に置く。取り消せない合成がある場合だけ確認を追加し、通常の取得は短く保つ。",
    "check": "合流条件が一つ足りない時と全て満たした時を比べ、取消時の所持品も確認する。"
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
    "lead": "押す → 採る → 買う → 自動化する",
    "note": "採掘の当たり領域を固定し、押し心地は面、加算は採掘、合計表示は計数器に任せる。連続採掘の代替と設備の自動運転を別の状態で示し、購入時だけ消費する。",
    "check": "単発から長押しへ移り、節目購入後に自動運転を切り替えても二重加算や巻き戻りがないか試す。"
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
    "lead": "詰まりを見つける → 在庫を守る → 制作を予約",
    "note": "能力の試算は在庫に触れない。予約済みの分を利用可能数から外してから搬出を判定する。道具欄の登録と倉庫の数量を分け、取消時だけ確保分を戻す。",
    "check": "下限付近で予約と取消を繰り返し、倉庫・予約・完成品の数量と固定枠を照合する。"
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
    "lead": "明細を読む → 受け取る → 次の周回を選ぶ",
    "note": "復帰時は受取だけで完了できるようにする。札の鑑賞は任意で、軽量時は反射を止める。転生は別画面に分け、受取後の最新値で前後を比較する。",
    "check": "受取後に転生確認を取り消し、報酬が一度だけ残り資産が初期化されていないか試す。"
  },
  {
    "id": "release",
    "title": "新作の紹介ページ",
    "kind": "Web・告知",
    "goal": "新作の特徴を伝え、体験まで案内するページ",
    "ids": [
      "web-hero",
      "type-01",
      "web-path",
      "web-cta"
    ],
    "primary": "web-hero",
    "lead": "冒頭で伝える → 詳細を見る → 試す",
    "note": "冒頭のタイトルを一つにし、主操作と下見を一組にまとめる。詳細を経由する場合も最後の操作名と結果を統一する。",
    "check": "狭い画面で見出しを二行にし、下見から戻って開始しても二重に進まないか試す。",
    "choices": {
      "type-01": "accent",
      "web-hero": "split",
      "web-path": "service",
      "web-cta": "actions"
    }
  },
  {
    "id": "exhibit",
    "title": "作品を見せるギャラリー",
    "kind": "Web・展示",
    "goal": "作品を絞り込み、選んだ作品だけを大きく見せるギャラリー",
    "ids": [
      "filter-01",
      "web-lens",
      "web-depth",
      "da-wipe"
    ],
    "primary": "filter-01",
    "lead": "絞る → 焦点を移す → 単独展示へ",
    "note": "一覧では焦点への反応だけを使い、選んだ後に立体展示を開く。境界の演出は場面の切替時だけにし、同時に三つの動きを走らせない。",
    "check": "動きを抑えた状態とキー操作で同じ作品を選び、閉じた後に絞り込みと位置が残るか試す。",
    "choices": {
      "filter-01": "palette",
      "web-lens": "push",
      "web-depth": "cover",
      "da-wipe": "iris"
    }
  },
  {
    "id": "setup",
    "title": "初回設定とやり直し",
    "kind": "アプリ・設定",
    "goal": "作業時間と表示を最初に設定し、後から変更できるアプリ",
    "ids": [
      "mori-01",
      "web-icon",
      "inc-digits",
      "web-draft"
    ],
    "primary": "mori-01",
    "lead": "段階を示す → 値を選ぶ → 変更を確認",
    "note": "アイコンには操作名を添え、時間の入力は下書きに反映する。適用後だけ設定済みとし、取り消したときは時間と完了数を一緒に戻す。",
    "check": "途中で前の段へ戻り、5分と60分での適用と取り消しを試す。",
    "choices": {
      "mori-01": "steps",
      "web-icon": "tint",
      "inc-digits": "wheel",
      "web-draft": "point"
    }
  },
  {
    "id": "lighthouse",
    "title": "星灯台の夜を組み立てる",
    "kind": "遊べるデモ・インクリゲーム",
    "goal": "星を集めて夜の灯台をともすインクリゲーム",
    "ids": [
      "play-lighthouse",
      "inc-press",
      "inc-hold",
      "inc-digits",
      "inc-bulk",
      "inc-auto",
      "web-icon",
      "web-cta"
    ],
    "primary": "play-lighthouse",
    "lead": "押す → 強化する → 手を離す → 灯台をともす",
    "note": "ゲーム本体の価格と進行を基準にし、個別の例は押下面・桁・運転表示などの部品に使う。単体デモの仮の残高や数量を引き継がず、確認と取消は初期化だけに使う。効果音は本体で一度だけ鳴らし、倍率の案内は固定する。",
    "check": "短押しと長押しの結果を一つの所持数に足し、購入しても累計が戻らず、自動化後も手動の5回目だけが3倍になるか確かめる。",
    "choices": {
      "web-icon": "tint",
      "web-cta": "confirm"
    }
  }
];

// Route, compare and save concrete examples independently of the source catalog.
const choiceMap = new Map(),
  setRoutes = new Map();
let sampleState = {},
  showingSets = false;
const siteNames = [
  'Godly / Recent',
  'Neat Icons',
  'Shotreel',
  'Motion',
  'Modulify',
  'Wedoflow',
  'Landdding',
  'Wonderlist',
  'The Internet Designs',
  'CTA.gallery',
  'Modulify Templates'
];
function defaultKey(d) {
  return d.collection === 'studio' ? d.kit.variants[0].id : '';
}
function validKey(d, key) {
  return d.kit?.variants.some((v) => v.id === key) ? key : defaultKey(d);
}
function optionDesign(d, key) {
  if (!d.kit) return d;
  const k = d.kit,
    v = k.variants.find((item) => item.id === validKey(d, key));
  if (!v) return d;
  const shortName = k.title + '・' + v.label;
  const address = 'set-' + d.id + '-' + v.id;
  const prompt = [
    '[制作する画面]の「' +
      k.scope +
      '」に、' +
      k.title +
      'の「' +
      v.label +
      '」案（' +
      d.id.toUpperCase() +
      '）を取り入れてください。',
    v.rule,
    '表現の例　' + v.visual,
    k.guard,
    '既存の機能と世界観を保ち、独自の素材を使う。狭い画面、キーボード、タッチ、動きの軽減に対応する。',
    '合格条件　' + v.test,
    '反映箇所と実際に試した結果、未確認点を報告してください。',
    '設計例　https://almondusagi.github.io/ui-atlas/#' + address
  ].join('\n');
  const features = [
    ['選ぶ目安', v.use],
    ['組み立て方', v.rule],
    ['見た目と動きの例', v.visual],
    ['崩れやすいところ', k.guard]
  ];
  return {
    ...d,
    ...k,
    id: d.id,
    name: k.title,
    shortName,
    preview: 'kit:' + k.key,
    mode: '操作デモ',
    video: null,
    status: '公開見本と独自案',
    features,
    rule: v.rule,
    visual: v.visual,
    test: v.test,
    variant: v,
    address,
    prompt
  };
}
function selectedDesign(d) {
  return optionDesign(d, choiceMap.get(d.id));
}
function preferKit(d) {
  return optionDesign(d, choiceMap.get(d.id) || d.kit.variants[0].id);
}
function kitSearch(k) {
  if (!k) return '';
  return [
    k.title,
    k.lead,
    k.scope,
    k.purpose,
    k.why,
    k.origin,
    k.try,
    k.guard,
    k.kind,
    k.limits,
    ...k.media,
    ...k.tags,
    ...k.sites.map((n) => siteNames[n - 1]),
    ...k.sources.map((row) => row[0]),
    ...k.variants.flatMap((v) => [v.label, v.use, v.rule, v.visual, v.test])
  ].join(' ');
}
function prepareKits() {
  const kits = data.filter((d) => d.kit);
  for (const d of kits) {
    setRoutes.set('set-' + d.id, { d });
    for (const v of d.kit.variants) setRoutes.set('set-' + d.id + '-' + v.id, { d, key: v.id });
  }
  siteNames.forEach((name, i) => {
    const n = kits.filter((d) => d.kit.sites.includes(i + 1)).length;
    $('set-source').add(new Option(name + '（' + n + '）', String(i + 1)));
  });
}
function variantOptions(d) {
  const opts = d.kit.variants.map((v) => [v.id, v.label]);
  if (d.collection !== 'studio') opts.unshift(['', '元のデモ']);
  return opts;
}
function variantSelect(part, d) {
  const base = byId.get(d.id);
  const label = node('label', 'mix-version', base.kit.title + 'の案');
  const select = node('select');
  select.dataset.version = d.id;
  variantOptions(base).forEach(([key, name]) => select.add(new Option(name, key)));
  select.value = d.variant?.id || '';
  select.addEventListener('change', () => {
    choiceMap.set(d.id, select.value);
    syncCombo();
    for (const newEl of $('compare-list').querySelectorAll('select')) {
      if (newEl.dataset.version === d.id) newEl.focus({ preventScroll: true });
    }
  });
  label.append(select);
  part.append(label);
}
function syncApply() {
  const mismatch =
    selected?.kit &&
    comboIds.has(selected.id) &&
    (selected.variant?.id || '') !== validKey(byId.get(selected.id), choiceMap.get(selected.id));
  $('set-apply').hidden = !mismatch;
  if (selected?.kit) {
    const note = selected.variant ? selected.variant.use : '案を選ぶとデモと制作指示が切り替わります。';
    $('set-use').textContent =
      note +
      (comboIds.has(selected.id)
        ? mismatch
          ? '　組み合わせには別の案が入っています。'
          : '　案を切り替えると組み合わせにも反映されます。'
        : '');
  }
}
function renderOptions(d) {
  const wrap = $('set-options');
  wrap.hidden = !d.kit;
  $('detail').classList.toggle('kit-active', !!d.variant);
  if (!d.kit) return;
  const base = byId.get(d.id),
    k = d.kit;
  $('set-options-title').textContent = d.variant ? '比較する案' : k.title + 'も試す';
  $('set-option-group').replaceChildren(
    ...variantOptions(base).map(([key, label]) => {
      const active = key === (d.variant?.id || '');
      const b = node('button', 'set-tab', label);
      b.type = 'button';
      b.dataset.variant = key;
      b.setAttribute('aria-pressed', String(active));
      b.addEventListener('click', () => {
        if (active) return;
        const version = optionDesign(base, key);
        choiceMap.set(d.id, key);
        leaveDemo();
        history.replaceState(history.state, '', '#' + (version.address || base.id));
        show(version, true);
        syncCombo();
        $('set-option-group').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
      });
      return b;
    })
  );
  $('set-prompt-name').textContent = d.variant ? '選択中　' + d.variant.label : '';
  $('set-prompt-name').hidden = !d.variant;
  syncApply();
}
$('set-apply').addEventListener('click', () => {
  if (!selected?.kit || !comboIds.has(selected.id)) return;
  choiceMap.set(selected.id, selected.variant?.id || '');
  syncCombo();
  $('detail-combo-check').focus();
  flash('表示中の案を組み合わせに反映しました');
});
$('set-source').addEventListener('change', list);

// Each ID has one job. Source notes, historic timings and demo controls stay in the catalog.
function exactPreset(rows) {
  const ids = new Set(rows.map((d) => d.id));
  return presets.find(
    (p) =>
      p.ids.length === ids.size &&
      p.ids.every((id) => {
        const d = rows.find((r) => r.id === id);
        if (!d) return false;
        const expected = p.choices?.[id] ?? defaultKey(d);
        return (d.variant?.id ?? defaultKey(d)) === expected;
      })
  );
}
function applyPreset(p) {
  const merge = $('preset-merge').checked && comboIds.size > 0;
  if (!merge) comboIds.clear();
  for (const id of p.ids) {
    const base = byId.get(id);
    if (!base) continue;
    if (!comboIds.has(id) && base.kit) choiceMap.set(id, validKey(base, p.choices?.[id]));
    comboIds.add(id);
  }
  if (!merge) comboPrimary = p.primary;
  showCombo();
}
function renderPresets() {
  $('preset-total').textContent = presets.length + '種類';
  $('preset-grid').replaceChildren(
    ...presets.map((p) => {
      const b = node('button', 'preset-card');
      b.type = 'button';
      b.dataset.preset = p.id;
      b.id = 'preset-' + p.id;
      b.setAttribute('aria-describedby', 'preset-help');
      b.append(
        node('span', 'preset-kind', p.kind),
        node('strong', 'preset-title', p.title),
        node('span', 'preset-lead', p.lead),
        node('span', 'preset-count', p.ids.length + '件を選択 →')
      );
      b.addEventListener('click', () => applyPreset(p));
      return b;
    })
  );
}
function showCombo() {
  if (comboIds.size < 2) return;
  $('combo-panel').hidden = false;
  $('combo-generate').setAttribute('aria-expanded', 'true');
  syncCombo();
  focusAt('combo-title', 'combo-panel');
}
function mixGuidance(rows) {
  const preset = exactPreset(rows);
  if (preset) return [preset.note];
  const ids = new Set(rows.map((d) => d.id)),
    notes = [];
  function together(group, note) {
    if (group.filter((k) => ids.has(k)).length >= 2) notes.push(note);
  }
  together(
    ['inc-hold', 'da-hold', 'inc-prestige'],
    '反復入力とリセット確認は別の操作にする。長押し中の加算が確定ボタンに届かないようにする。'
  );
  together(
    ['juice-01', 'inc-press', 'inc-hold'],
    '入力の受付口を一つにし、押し心地と数値表示は同じ加算の結果に反応させる。'
  );
  together(
    ['inc-reserve', 'inc-queue', 'inc-slots'],
    '在庫は予約済み分を除いて表示する。取消と補充はそれぞれ一度だけ反映する。'
  );
  together(
    ['inc-bulk', 'inc-flow'],
    '購入前に数量別の総額と工程全体の実効生産量を並べる。見積もりは状態を変えない。'
  );
  together(
    ['inc-digits', 'da-results'],
    rows.some((d) => d.id === 'inc-digits' && d.variant)
      ? '量を選ぶ欄と終了時の集計を分け、集計には確定した値だけを使う。'
      : '常時の桁送りと終了時の集計を別の場所で使う。数値の確定元は共通にする。'
  );
  together(['skill-01', 'da-starpath'], '前提条件の判定と経路表示を分ける。取得後だけ確定した枝を光らせる。');
  together(
    ['threshold-01', 'da-xp', 'dp-anticip'],
    '予告は表示上の変化に限り、到達判定と繰越は実値から一度だけ計算する。'
  );
  together(
    ['impact-01', 'da-hit', 'dp-release', 'dp-decay'],
    '反動と発光の頂点を同じイベントに集め、二重に揺らさない。'
  );
  together(
    ['reward-01', 'da-chest', 'da-reveal', 'inc-offline'],
    '日常の受取は短くし、節目だけ開封を入れる。複数結果は一つの明細にまとめ付与処理を共有する。'
  );
  together(
    ['foundation-01', 'mori-01', 'ref-columns'],
    '画面全体とカード内で列を分ける。24分割はカード群の内側に限る。'
  );
  together(['ref-expand', 'ref-columns'], '広い画面では隣の幅を譲って詳細を開き、狭い画面では下へ展開する。');
  together(
    ['mori-01', 'da-panels'],
    '装飾枠は節目のパネルだけに絞り、常用画面の情報量と配色は主軸に合わせる。'
  );
  together(
    ['type-01', 'da-logo', 'line-01', 'da-wipe'],
    '導入の主役を一つ決め、残りは見出し・次章・画面切替へ振り分ける。'
  );
  if (ids.has('web-hero'))
    together(
      ['web-hero', 'type-01', 'da-logo'],
      '冒頭の見出しは一つにまとめ、配置と登場の指示を同じ見出しに適用する。'
    );
  together(['web-hero', 'web-cta', 'web-path'], '紹介と詳細で同じ主操作名を使い、下見の段階で確定しない。');
  together(
    ['web-depth', 'web-lens', 'da-wipe', 'da-parallax'],
    '一度に動く領域は一つにする。選択・展示・切り替えに分けて再生を止める。'
  );
  if (ids.has('web-icon'))
    together(
      ['web-icon', 'juice-01', 'inc-press'],
      '動かすのは記号か押下面の一方にし、当たり判定とラベルを固定する。'
    );
  together(
    ['web-draft', 'web-cta', 'inc-prestige'],
    '下書き・内容確認・確定を分け、実際の変更は最後の操作で一度だけ行う。'
  );
  if (ids.has('play-lighthouse') && rows.length > 1)
    notes.push('星の獲得と消費は一つの残高で処理し、各デモの仮の数値を別に足さない。');
  return notes;
}
function combinePrompt(rows, project = '', primaryId = '', full = true) {
  if (!rows.length) return '';
  const primary = rows.find((d) => d.id === primaryId) || rows[0];
  const preset = exactPreset(rows);
  const out = [
    '【制作対象】' + (project.trim() || preset?.goal || '[制作するゲーム・サイトと画面名]'),
    '既存の機能と世界観を保ち、次の役割を一つのUIに統合してください。素材は独自に用意してください。',
    ...(preset ? ['【' + preset.title + '】' + preset.lead] : []),
    '【主軸】' +
      (primary.shortName || primary.name) +
      'を優先し、同じ操作や動きが競合したら他の案を別の場面に分けてください。',
    ...mixGuidance(rows).map((s) => '・' + s),
    '【共通】文字と形で状態を示し、対象端末の入力方法、狭い幅でも読める配置、動きの軽減に対応してください。Webはキーボードとフォーカスを含むWCAG 2.2 AAを目標にしてください。',
    '',
    '【適用箇所と動作】'
  ];
  rows.forEach((d, i) => {
    out.push(
      i +
        1 +
        '. ' +
        d.scope +
        '（' +
        d.id.toUpperCase() +
        '）' +
        (d.variant ? '　' + d.variant.label + '案' : ''),
      d.rule,
      '表現の例　' + d.visual,
      d.guard
    );
    if (full) out.push('確認　' + d.test);
    if (d.variant) out.push('案を見る　https://almondusagi.github.io/ui-atlas/#' + d.address);
    out.push('');
  });
  out.push(
    '【仕上げ】' + (preset?.check || '組み合わせた状態で、通常時と中断・再操作時の結果を確かめる。'),
    '反映箇所、検証結果、未確認点を分けて報告してください。',
    '図鑑　https://almondusagi.github.io/ui-atlas/ （末尾に # と小文字のIDを付けると各例を開けます）'
  );
  return out.join('\n');
}
function comboRows() {
  return [...comboIds]
    .map((id) => byId.get(id))
    .filter(Boolean)
    .map(selectedDesign);
}
function updateMix() {
  const rows = comboRows();
  $('combo-output').value =
    rows.length >= 2
      ? combinePrompt(rows, $('combo-project').value, comboPrimary, $('combo-tests').checked)
      : '';
}
function syncCombo() {
  const rows = comboRows(),
    n = rows.length,
    preset = exactPreset(rows);
  document.querySelectorAll('.preset-card').forEach((e) => {
    const on = e.dataset.preset === preset?.id;
    e.classList.toggle('preset-active', on);
    e.setAttribute('aria-pressed', String(on));
  });
  if (!comboIds.has(comboPrimary)) comboPrimary = rows[0]?.id || '';
  $('combo-count').textContent = n + '件選択中';
  $('combo-generate').disabled = n < 2;
  $('combo-clear').disabled = n === 0;
  $('combo-copy').disabled = n < 2;
  $('detail-mix').hidden = n < 2;
  $('detail-mix').textContent = n + '件で作成';
  for (const [id, el] of cards) {
    const on = comboIds.has(id);
    el.querySelector('.combo-check').checked = on;
    el.classList.toggle('combo-picked', on);
  }
  $('detail-combo-check').checked = !!selected && comboIds.has(selected.id);
  syncApply();
  const chips = rows.map((d, i) => {
    const chip = node('button', 'combo-chip', (d.shortName || d.name) + ' ×');
    chip.type = 'button';
    chip.dataset.comboRemove = d.id;
    chip.setAttribute('aria-label', (d.shortName || d.name) + 'を選択解除');
    chip.addEventListener('click', () => {
      setCombo(d.id, false);
      const children = $('combo-selected').querySelectorAll('button');
      (children[Math.min(i, children.length - 1)] || $('combo-close')).focus();
    });
    return chip;
  });
  $('combo-selected').replaceChildren(...chips);
  $('mix-compare').hidden = n < 2;
  $('compare-list').replaceChildren(
    ...rows.map((d) => {
      const item = node('li');
      const a = link(d.address || d.id, d.id.toUpperCase() + ' ↗');
      a.setAttribute('aria-label', (d.shortName || d.name) + 'を開く');
      const part = node('div');
      part.append(node('strong', '', d.scope), node('p', 'small', d.lead));
      if (d.kit) variantSelect(part, d);
      item.append(a, part);
      return item;
    })
  );
  if (n < 2) $('combo-selected').append(node('p', 'small', '一覧で2件以上を選ぶと制作指示が表示されます。'));
  const sel = $('combo-primary');
  sel.replaceChildren(...rows.map((d) => new Option(d.shortName || d.name, d.id)));
  sel.value = comboPrimary;
  sel.disabled = n < 2;
  const notes = mixGuidance(rows);
  $('mix-note').hidden = !notes.length;
  $('mix-note').textContent = notes.join('\n');
  updateMix();
  try {
    localStorage.setItem(
      'ui-atlas-combo-v1',
      JSON.stringify({
        ids: [...comboIds],
        primary: comboPrimary,
        variants: Object.fromEntries(rows.filter((d) => d.variant).map((d) => [d.id, d.variant.id]))
      })
    );
  } catch {}
}
function setCombo(id, on) {
  if (!byId.has(id)) return;
  if (on) {
    if (selected?.id === id && selected.kit) choiceMap.set(id, selected.variant?.id || '');
    comboIds.add(id);
  } else comboIds.delete(id);
  syncCombo();
}
function makeComboChoice(d) {
  const label = node('label', 'combo-choice'),
    c = node('input', 'combo-check');
  c.type = 'checkbox';
  c.value = d.id;
  c.checked = comboIds.has(d.id);
  c.setAttribute('aria-label', d.name + 'を組み合わせに追加');
  c.addEventListener('change', () => {
    if (c.checked && d.kit && (!choiceMap.has(d.id) || (showingSets && !choiceMap.get(d.id))))
      choiceMap.set(d.id, d.variant?.id || '');
    setCombo(d.id, c.checked);
  });
  label.append(c, node('span', '', '組み合わせに追加'));
  return label;
}
function restoreCombo() {
  try {
    const v = JSON.parse(localStorage.getItem('ui-atlas-combo-v1') || 'null');
    if (Array.isArray(v?.ids)) v.ids.filter((id) => byId.has(id)).forEach((id) => comboIds.add(id));
    if (typeof v?.primary === 'string') comboPrimary = v.primary;
    for (const id of comboIds) {
      const d = byId.get(id);
      if (d.kit) choiceMap.set(id, validKey(d, v?.variants?.[id]));
    }
  } catch {}
}

const byId = new Map(),
  cards = new Map(),
  searchTerms = new Map();
const filterIds = ['kind', 'media', 'source', 'purpose', 'mode'];
const normalized = (s) => s.normalize('NFKC').toLowerCase();
function searchText(d) {
  const source =
    d.collection === 'click' ? 'Click the Button' : d.collection === 'divinity' ? 'Divinity Awake' : '';
  return normalized(
    [
      d.id,
      d.name,
      d.kind,
      d.lead,
      d.origin,
      d.status,
      d.purpose,
      d.scope,
      d.mode,
      d.why,
      d.rule,
      d.visual,
      d.guard,
      d.test,
      d.try,
      d.limits,
      source,
      kitSearch(d.kit),
      ...(d.aliases || []),
      ...d.tags,
      ...d.media,
      ...d.features.flat(),
      ...d.sources.map(([label]) => label)
    ].join(' ')
  );
}
function renderStill(preview) {
  if (preview.firstChild) return;
  const base = byId.get(preview.dataset.study);
  const d = preview.dataset.kit ? preferKit(base) : base;
  const inner = node('div', 'render');
  preview.append(inner);
  if (d.preview === 'game:beacon') {
    AtlasBeacon.poster(inner);
  } else if (d.preview.startsWith('kit:')) {
    AtlasSets.poster(inner, d.kit);
  } else if (d.preview === 'motion:impact') {
    const img = node('img', 'motion-poster');
    img.src = 'videos/impact.jpg';
    img.alt = '';
    inner.append(img);
  } else if (d.preview === 'motion:skill') {
    drawSkills(inner, false);
  } else if (d.preview === 'motion:threshold') {
    drawGauge(inner, false);
  } else if (d.preview.startsWith('motion:')) {
    AtlasMotion.mount(inner, d, false);
  } else if (d.preview.startsWith('incremental:')) {
    AtlasIncremental.mount(inner, d, false);
  } else inner.innerHTML = render[d.preview] || '';
}
const visibleCards =
  typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) {
              renderStill(entry.target);
              visibleCards.unobserve(entry.target);
            }
        },
        { rootMargin: '420px 0px' }
      )
    : null;
function makeCard(d) {
  if (cards.has(d.id)) return cards.get(d.id);
  const card = node('article', 'card');
  const preview = node('div', 'card-preview');
  preview.setAttribute('aria-hidden', 'true');
  preview.dataset.study = d.id;
  if (d.variant) preview.dataset.kit = d.kit.key;
  preview.inert = true;
  const body = node('div', 'card-content'),
    tags = node('div', 'tags');
  tags.append(node('span', 'tag kind', d.purpose), node('span', 'tag', d.kind));
  const link = node(
    'a',
    'button outline',
    d.collection === 'play'
      ? '今すぐ遊ぶ →'
      : d.variant
        ? d.kit.variants.length + '案を比べる →'
        : d.mode + 'へ →'
  );
  link.setAttribute(
    'aria-label',
    d.name + 'の詳細・' + (d.variant ? d.kit.variants.length + '案を比べる' : d.mode)
  );
  link.href = '#' + (d.variant ? 'set-' + d.id : d.id);
  const meta = node('div', 'card-meta');
  meta.append(node('span', 'status', d.id.toUpperCase()));
  if (d.kit)
    meta.append(
      node('span', 'clip-time', d.variant ? '比較セット' : '比較 ' + d.kit.variants.length + '案も収録')
    );
  if (d.video) meta.append(node('span', 'clip-time', '▶ ' + d.duration + '秒'));
  body.append(tags, node('h3', '', d.name), node('p', '', d.lead), meta, makeComboChoice(d), link);
  card.classList.toggle('combo-picked', comboIds.has(d.id));
  if (d.collection === 'play') {
    link.setAttribute('aria-label', d.name + 'を今すぐ遊ぶ');
    meta.append(node('span', 'clip-time', '遊べるデモ'));
  }
  card.append(preview, body);
  cards.set(d.id, card);
  if (visibleCards) visibleCards.observe(preview);
  else renderStill(preview);
  return card;
}
function list() {
  const query = normalized($('q').value).trim().split(/\s+/).filter(Boolean);
  const { kind, media, mode, source, purpose } = Object.fromEntries(filterIds.map((k) => [k, $(k).value]));
  const kitsOnly = source === 'sets';
  $('set-bar').hidden = !kitsOnly;
  $('play-feature').hidden =
    !(kitsOnly || source === 'incremental') ||
    query.length > 0 ||
    [purpose, kind, mode, media].some((v) => v !== 'all') ||
    (kitsOnly && $('set-source').value !== 'all');
  if (!kitsOnly) $('set-source').value = 'all';
  if (showingSets !== kitsOnly) {
    visibleCards?.disconnect();
    cards.clear();
    showingSets = kitsOnly;
  }
  const site = $('set-source').value;
  const candidates = kitsOnly
    ? data
        .filter((d) => d.kit && (site === 'all' || d.kit.sites.includes(Number(site))))
        .map(preferKit)
        .sort((a, b) => a.kit.order - b.kit.order)
    : data.map((d) => (d.collection === 'studio' ? selectedDesign(d) : d));
  const found = candidates.filter(
    (d) =>
      (kitsOnly || source === 'all' || source === d.collection) &&
      (purpose === 'all' || purpose === d.purpose) &&
      (mode === 'all' || mode === d.mode || (mode === 'video' && d.video)) &&
      (kind === 'all' || kind === d.kind) &&
      (media === 'all' || d.media.includes(media)) &&
      query.every((term) => searchTerms.get(d.id).includes(term))
  );
  $('cards').replaceChildren(...found.map(makeCard));
  $('result-count').textContent =
    found.length +
    ' / ' +
    (kitsOnly ? data.filter((d) => d.kit).length : data.length) +
    (kitsOnly ? ' セット' : ' 件');
  $('empty').hidden = found.length !== 0;
}
function clearFilters() {
  $('q').value = '';
  $('set-source').value = 'all';
  filterIds.forEach((id) => ($(id).value = 'all'));
}
function filterCatalog() {
  if (
    (location.hash === '#incremental' && $('source').value !== 'incremental') ||
    (location.hash === '#sets' && $('source').value !== 'sets')
  ) {
    history.replaceState(history.state, '', '#catalog');
  }
  list();
}
function focusAt(id, block = id) {
  $(id).focus({ preventScroll: true });
  $(block).scrollIntoView({ block: 'start', behavior: 'instant' });
}
function setChoice(parent, text, fn, style = 'button outline') {
  const b = node('button', style, text);
  b.type = 'button';
  b.addEventListener('click', fn);
  parent.append(b);
  return b;
}
function addControls(host) {
  const c = node('div', 'controls');
  host.append(c);
  return c;
}
function slider(parent, label, onInput) {
  const l = node('label', '', label),
    range = node('input'),
    counter = node('span', 'small', '0%');
  range.type = 'range';
  range.min = '0';
  range.max = '100';
  range.value = '0';
  range.setAttribute('aria-label', label);
  l.append(range);
  parent.append(l, counter);
  const run = () => {
    counter.textContent = range.value + '%';
    range.setAttribute('aria-valuetext', counter.textContent);
    onInput(Number(range.value) / 100);
  };
  range.addEventListener('input', run);
  run();
  return range;
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function animateOnce(el, frames, ms) {
  if (reducedMotion()) return;
  el.getAnimations().forEach((a) => a.cancel());
  el.animate(frames, { duration: ms, easing: 'ease-out' });
}
function drawGauge(host, live) {
  const stage = node('div', 'counting');
  stage.innerHTML =
    '<div class="count-legend"><span>STAR METER</span><span>5ごとに獲得</span></div>' +
    '<div class="count-main"><span class="meter-num"></span><strong>✦ <span></span></strong></div>' +
    '<div class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>';
  const digits = stage.querySelector('.meter-num'),
    star = stage.querySelector('strong');
  const bars = [...stage.querySelectorAll('i')];
  const status = node('p', 'meter-status');
  status.setAttribute('role', 'status');
  let total = live ? 0 : 14;
  function change(added) {
    const old = Math.floor(total / 5);
    total = added === 0 ? 0 : total + (added ?? 0);
    const now = Math.floor(total / 5),
      current = total % 5;
    digits.textContent = current + ' / 5';
    star.firstElementChild.textContent = now;
    bars.forEach((bar, i) => bar.classList.toggle('charged', i < current));
    status.textContent =
      '合計 ' +
      total +
      '　報酬 ' +
      now +
      '個' +
      (now > old ? '（+' + (now - old) + '）' : '') +
      '　次まで ' +
      (5 - current);
    if (now > old) {
      animateOnce(
        star,
        [{ transform: 'scale(.86)' }, { transform: 'scale(1.12)' }, { transform: 'none' }],
        290
      );
      for (const bar of bars)
        animateOnce(
          bar,
          [{ boxShadow: 'inset 0 0 0 30px #ffe5a4' }, { boxShadow: 'inset 0 0 0 0 #ffe5a400' }],
          320
        );
    }
    if (!added) stage.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  }
  stage.append(status);
  host.append(stage);
  change();
  if (!live) return;
  const controls = addControls(host);
  controls.classList.add('counter-actions');
  for (const [n, s] of [
    [1, '+1'],
    [12, '+12'],
    [0, 'リセット']
  ]) {
    const b = setChoice(controls, s, () => change(n), n ? 'button primary' : 'button outline');
    b.dataset.gain = String(n);
  }
}
function drawSkills(host, live) {
  const stage = node('div', 'skills');
  const map = node('div', 'node-map');
  map.innerHTML =
    '<svg viewBox="0 0 300 142" aria-hidden="true" preserveAspectRatio="none">' +
    '<path d="M25 71 L150 30"/><path d="M25 71 L150 112"/>' +
    '<path d="M150 30 L275 71"/><path d="M150 112 L275 71"/></svg><span class="node-root" aria-hidden="true">✦</span>';
  const paths = map.querySelectorAll('path');
  const names = ['炎', '氷', '融合'];
  const owned = new Set(live ? [] : [0]);
  const status = node('p', 'skill-status');
  status.setAttribute('role', 'status');
  const nodes = names.map((label, i) => {
    const b = node(live ? 'button' : 'div', 'skill-node skill-' + i);
    b.append(node('strong', '', label), node('span'));
    if (live) {
      b.type = 'button';
      b.addEventListener('click', () => {
        if (b.getAttribute('aria-disabled') === 'true') return;
        owned.add(i);
        update();
        animateOnce(
          b.firstChild,
          [
            { opacity: 0.5, transform: 'scale(.82)' },
            { opacity: 1, transform: 'none' }
          ],
          240
        );
      });
    }
    map.append(b);
    return b;
  });
  function update() {
    const ready = owned.has(0) && owned.has(1);
    nodes.forEach((b, i) => {
      const acquired = owned.has(i),
        locked = i === 2 && !ready;
      b.classList.toggle('owned', acquired);
      b.classList.toggle('locked', locked);
      b.lastChild.textContent = acquired ? '✓ 取得済' : locked ? '条件不足' : '取得可能';
      if (live) b.setAttribute('aria-disabled', String(acquired || locked));
    });
    paths.forEach((path, i) => path.classList.toggle('lit', owned.has(i < 2 ? i : 2)));
    status.textContent = owned.has(2)
      ? '融合を取得しました　3 / 3'
      : ready
        ? '条件達成。融合を選べます。'
        : '融合には ' +
          names
            .slice(0, 2)
            .filter((_, i) => !owned.has(i))
            .join(' と ') +
          ' の取得が必要です。';
  }
  stage.append(map, status);
  host.append(stage);
  if (live)
    setChoice(addControls(host), '最初から試す', () => {
      owned.clear();
      update();
      nodes[0].focus();
    });
  update();
}

function clickStudy(visual, kind) {
  const stage = visual.querySelector('.game-stage');
  const button = stage.querySelector('.game-click');
  const fx = stage.querySelector('.game-fx');
  const counter = stage.querySelector('.game-counter');
  const gem = stage.querySelector('.game-crystal');
  const message = stage.querySelector('.reward-text');
  const face = node('span', 'click-face', button.textContent);
  button.replaceChildren(face);
  let amount = 0,
    opening = 0;
  if (counter) {
    counter.setAttribute('role', 'status');
    counter.setAttribute('aria-atomic', 'true');
  }
  function pop(label) {
    if (reducedMotion()) return;
    while (fx.childElementCount > 22) fx.firstChild.remove();
    const number = node('span', 'fx-number', label);
    fx.append(number);
    number.animate(
      [
        { transform: 'translate(-50%,0)', opacity: 1 },
        { transform: 'translate(-50%,-56px)', opacity: 0 }
      ],
      { duration: 560, easing: 'ease-out' }
    ).onfinish = () => number.remove();
    for (let i = 0; i < 10; i++) {
      const e = node('i', 'fx');
      fx.append(e);
      const a = (i * Math.PI) / 5,
        r = 48 + (i % 3) * 12;
      e.animate(
        [
          { transform: 'translate(0,0)', opacity: 1 },
          {
            transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(120deg) scale(.4)`,
            opacity: 0
          }
        ],
        { duration: 520, easing: 'ease-out' }
      ).onfinish = () => e.remove();
    }
  }
  function finish() {
    opening = 0;
    button.removeAttribute('aria-disabled');
    gem.classList.add('revealed');
    message.textContent = 'スター × 3 を獲得！';
    pop('+3');
    face.textContent = 'もう一度';
  }
  button.addEventListener('click', () => {
    if (kind === 'juice') {
      counter.textContent = String(++amount);
      animateOnce(
        face,
        [
          { transform: 'translateY(5px) scale(.9)' },
          { transform: 'translateY(-4px) scale(1.10)', offset: 0.35 },
          { transform: 'none' }
        ],
        300
      );
      animateOnce(
        counter,
        [{ transform: 'translateX(-2px)' }, { transform: 'translateX(2px)' }, { transform: 'none' }],
        100
      );
      pop('+1');
      return;
    }
    if (opening) return;
    button.setAttribute('aria-disabled', 'true');
    gem.classList.remove('revealed');
    message.textContent = '開封中…';
    animateOnce(
      gem,
      [
        { transform: 'scale(.80) rotate(-8deg)' },
        { transform: 'scale(1.18) rotate(8deg)', offset: 0.4 },
        { transform: 'none' }
      ],
      500
    );
    opening = setTimeout(finish, reducedMotion() ? 0 : 420);
  });
  return () => clearTimeout(opening);
}

function simpleDemo(d, host, visual) {
  const kind = d.preview;
  visual.innerHTML = render[kind] || '';
  if (kind === 'juice' || kind === 'reward') return clickStudy(visual, kind);
  const c = addControls(host);
  if (kind === 'foundation') {
    const grid = visual.querySelector('.foundation-grid');
    const legend = visual.querySelector('.token-row strong');
    const option = (caption, values, initial) => {
      const l = node('label', '', caption),
        select = node('select');
      for (const value of values) select.add(new Option(value, value));
      select.value = initial;
      select.addEventListener('change', update);
      l.append(select);
      c.append(l);
      return select;
    };
    const space = option('余白（px）', [4, 8, 12, 16, 24, 32], 8);
    const cols = option('列数', [4, 8, 12], 4);
    function update() {
      const n = Number(cols.value);
      const available = grid.clientWidth;
      const gap = Number(space.value);
      const fits = available >= n * 5 + (n - 1) * gap;
      grid.replaceChildren(...Array.from({ length: n }, () => node('i')));
      grid.style.gridTemplateColumns = 'repeat(' + n + ', minmax(0, 1fr))';
      grid.style.gap = (fits ? gap : Math.max(0, (available - n * 5) / (n - 1))) + 'px';
      legend.textContent = fits ? gap + 'px / ' + n + '列' : '幅不足。列や余白を減らしてください。';
    }
    const observer = new ResizeObserver(update);
    observer.observe(grid);
    update();
    return () => observer.disconnect();
  }
  if (kind === 'mori') {
    const change = setChoice(c, 'ダーク表示を試す', () => {
      const dark = visual.classList.toggle('dark-study');
      change.textContent = dark ? 'ライト表示に戻す' : 'ダーク表示を試す';
    });
  }
  if (kind === 'filter') {
    visual.remove();
    const label = node('label', '', 'タスクを検索'),
      input = node('input');
    input.type = 'search';
    input.placeholder = '例　復習';
    label.append(input);
    const stateLabel = node('label', '', '状態'),
      select = node('select');
    for (const title of ['すべて', '完了', '未完了']) select.add(new Option(title, title));
    stateLabel.append(select);
    const results = node('ul', 'small-list'),
      count = node('div', 'small');
    count.setAttribute('role', 'status');
    c.append(label, stateLabel, count, results);
    const records = [
      ['スケジュール作成', '完了'],
      ['復習ノート', '未完了'],
      ['デザイン確認', '未完了']
    ];
    const sync = () => {
      const term = normalized(input.value.trim());
      const r = records.filter(
        ([name, state]) =>
          normalized(name).includes(term) && (select.value === 'すべて' || select.value === state)
      );
      results.replaceChildren(...r.map(([name, state]) => node('li', '', name + ' · ' + state)));
      count.textContent = r.length ? r.length + ' 件' : '0 件。条件をクリアすると全件表示に戻ります。';
    };
    input.addEventListener('input', sync);
    select.addEventListener('change', sync);
    setChoice(c, '条件をクリア', () => {
      input.value = '';
      select.value = 'すべて';
      sync();
      input.focus();
    });
    sync();
  }
  if (kind === 'morph') {
    const shape = visual.querySelector('.shape'),
      msg = visual.querySelector('.demo-message');
    slider(c, '変形の進捗', (p) => {
      const a = [8, 25, 40, 0, 84, 14, 98, 60, 62, 100, 5, 76],
        b = [5, 5, 50, 5, 95, 5, 95, 95, 50, 95, 5, 95];
      const v = a.map((x, i) => x + (b[i] - x) * p);
      shape.style.clipPath =
        'polygon(' + Array.from({ length: 6 }, (_, i) => v[2 * i] + '% ' + v[2 * i + 1] + '%').join(',') + ')';
      shape.style.transform = 'rotate(' + (-18 + 18 * p) + 'deg)';
      shape.style.background =
        'rgb(' +
        Math.round(157 + 52 * p) +
        ',' +
        Math.round(115 + 51 * p) +
        ',' +
        Math.round(83 + 38 * p) +
        ')';
      msg.textContent = p === 1 ? '完成形' : p === 0 ? '素材' : '加工中';
    });
  }
  if (kind === 'type') {
    const word = visual.querySelector('.type-word');
    const phrases = ['MAKE IT.', 'SHAPE IT.', 'FEEL IT.'];
    let i = 0;
    word.textContent = phrases[0];
    word.setAttribute('role', 'status');
    const pos = node('span', 'small', '1 / 3');
    c.append(pos);
    setChoice(c, '次の言葉', () => {
      i = (i + 1) % phrases.length;
      word.textContent = phrases[i];
      pos.textContent = i + 1 + ' / 3';
      animateOnce(
        word,
        [
          { opacity: 0.15, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'none' }
        ],
        180
      );
    });
  }
  if (kind === 'line') {
    c.remove();
    const v = visual.querySelector('.mini');
    v.replaceChildren();
    const reveal = node('div', 'line-reveal');
    reveal.id = 'line-content';
    reveal.hidden = true;
    reveal.append(node('h3', '', 'ここから始まる。'), node('p', '', '余白の中から、内容が現れる。'));
    const b = setChoice(
      v,
      '',
      () => {
        const open = reveal.classList.toggle('open');
        reveal.hidden = !open;
        b.setAttribute('aria-expanded', String(open));
        hint.textContent = open ? '線を押して閉じる' : '線を押して開く';
      },
      'line-button'
    );
    const hint = node('span', 'small', '線を押して開く');
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', reveal.id);
    b.append(node('span', 'line-element'), hint);
    v.append(reveal);
  }
  if (kind === 'journey') {
    const path = visual.querySelector('.journey-path'),
      mark = visual.querySelector('.journey-marker');
    const msg = visual.querySelector('.demo-message');
    slider(c, '旅の進捗', (p) => {
      const pt = path.getPointAtLength(path.getTotalLength() * p);
      mark.setAttribute('cx', pt.x);
      mark.setAttribute('cy', pt.y);
      const chapter = p === 1 ? '到着' : p === 0 ? '出発' : p < 0.5 ? '第1章・丘の上' : '第2章・街へ';
      msg.textContent = chapter + ' · ' + Math.round(p * 100) + '%';
    });
  }
}

let disposeDemo,
  returnId = '';
const titleBase = document.title;
function stopCanvas() {
  $('live-demo')
    .querySelectorAll('.motion-controls')
    .forEach((c) => {
      c.parentElement.dispatchEvent(new Event('studypause'));
    });
}
function leaveDemo() {
  $('detail').classList.remove('beacon-active');
  $('beacon-recipe').hidden = true;
  disposeDemo?.();
  disposeDemo = undefined;
  $('live-demo').replaceChildren();
  $('ix-nav').hidden = true;
  const video = $('motion-video');
  video.pause();
  if (video.hasAttribute('src')) {
    video.removeAttribute('src');
    video.load();
  }
  video.removeAttribute('poster');
  $('video-tools').replaceChildren();
  $('video-error').hidden = true;
}
function link(id, label) {
  const a = node('a', '', label);
  a.href = '#' + id;
  return a;
}
function incrementalNav(d) {
  const group = data.filter((row) => row.collection === 'incremental');
  const i = group.indexOf(d);
  const nav = $('ix-nav');
  nav.replaceChildren(
    link(group[(i + group.length - 1) % group.length].id, '← 前へ'),
    link('incremental', 'インクリ一覧 ' + (i + 1) + ' / ' + group.length),
    link(group[(i + 1) % group.length].id, '次へ →')
  );
  nav.hidden = false;
}
function videoDemo(d) {
  const video = $('motion-video'),
    tools = $('video-tools');
  $('video-panel').hidden = !d.video;
  if (!d.video) return;
  const solo = d.mode === '動画で見る';
  $('video-title').hidden = solo;
  $('video-description').textContent =
    '図鑑オリジナルの無音動画 · ' +
    d.duration +
    '秒 · ' +
    d.fps +
    'fps' +
    (d.mode === '操作デモ' ? '。操作例や比較用の別案を収録。' : '');
  video.setAttribute('aria-label', d.name + 'の無音動画');
  const speed = node('select', 'video-speed');
  for (const rate of [1, 0.5, 0.25]) speed.add(new Option(rate + '倍速', String(rate)));
  speed.setAttribute('aria-label', '動画の再生速度');
  speed.addEventListener('change', () => {
    video.playbackRate = Number(speed.value);
  });
  tools.append(speed);
  const jump = (t) => {
    if (!video.readyState || video.error) return;
    video.pause();
    stopCanvas();
    video.currentTime = Math.min(Math.max(0, t), Math.max(0, video.duration - 1 / d.fps));
  };
  const buttons = [];
  function add(text, to) {
    const b = setChoice(to || tools, text, () => jump(0));
    buttons.push(b);
    return b;
  }
  add('先頭へ');
  if (solo) {
    video.poster = 'videos/impact.jpg';
    const frame = node('span', 'small video-frame');
    tools.append(frame);
    const marks = node('div', 'motion-moments');
    for (const [title, action] of [
      ['発光 0.75秒', () => 0.75],
      ['着地 約0.82秒', () => 0.82],
      ['前のコマ', () => video.currentTime - 1 / d.fps],
      ['次のコマ', () => video.currentTime + 1 / d.fps]
    ])
      buttons.push(setChoice(marks, title, () => jump(action()), 'time-mark'));
    tools.append(marks);
    video.ontimeupdate = () => {
      frame.textContent = video.currentTime.toFixed(3) + '秒';
    };
  } else video.ontimeupdate = null;
  [...buttons, speed].forEach((b) => (b.disabled = true));
  video.onloadedmetadata = () => {
    if (selected !== d) return;
    [...buttons, speed].forEach((b) => (b.disabled = false));
    video.playbackRate = Number(speed.value);
  };
  video.onerror = () => {
    if (selected !== d || !video.getAttribute('src')) return;
    const failure = $('video-error');
    failure.hidden = false;
    failure.replaceChildren(node('span', '', '動画を読み込めませんでした。'));
    setChoice(failure, 'もう一度読み込む', () => {
      failure.hidden = true;
      video.load();
    });
  };
  video.src = d.video;
  video.load();
}
function demo(d) {
  const host = $('live-demo');
  host.hidden = d.mode === '動画で見る';
  $('demo-title').textContent = d.mode;
  $('demo-note').textContent = d.try;
  videoDemo(d);
  if (host.hidden) return;
  const visual = node('div', 'render');
  host.append(visual);
  if (d.preview === 'game:beacon') {
    $('detail').classList.add('beacon-active');
    $('beacon-recipe').hidden = false;
    disposeDemo = AtlasBeacon.mount(visual);
  } else if (d.variant) {
    disposeDemo = AtlasSets.mount(visual, d.kit, d.variant, sampleState);
  } else if (d.preview === 'motion:skill') {
    drawSkills(visual, true);
  } else if (d.preview === 'motion:threshold') {
    drawGauge(visual, true);
    const comparison = node('details', 'extra-study');
    comparison.append(node('summary', '', '旧版の25到達演出も見る'));
    const extra = node('div', 'clock-study');
    comparison.append(extra);
    visual.append(comparison);
    disposeDemo = AtlasMotion.mount(extra, {
      ...d,
      lead: '25に到達した瞬間に報酬を出す例。',
      moments: [
        [0.3, '開始'],
        [2.46, '達成前'],
        [2.7, '報酬']
      ]
    });
    comparison.addEventListener('toggle', () => {
      if (!comparison.open) stopCanvas();
    });
  } else if (d.preview.startsWith('motion:')) {
    disposeDemo = AtlasMotion.mount(visual, d, true);
  } else if (d.preview.startsWith('incremental:')) {
    incrementalNav(d);
    disposeDemo = AtlasIncremental.mount(visual, d, true);
  } else disposeDemo = simpleDemo(d, host, visual);
}
function updateSingle() {
  if (!selected) return;
  const context = $('single-project').value.trim();
  $('prompt').value = context ? selected.prompt.replace('[制作する画面]', () => context) : selected.prompt;
}
function show(d, switching = false) {
  if (!switching) sampleState = {};
  document.title = (d.shortName || d.name) + '｜UI Atlas';
  document.body.classList.add('reading');
  $('detail').hidden = false;
  selected = d;
  $('detail-id').textContent = d.id.toUpperCase() + ' / ' + d.kind + ' / ' + d.media.join('・');
  $('detail-title').textContent = d.name;
  $('detail-lead').textContent = d.lead;
  $('detail-purpose').textContent = d.purpose;
  $('detail-combo-check').checked = comboIds.has(d.id);
  $('scope').textContent = d.scope;
  $('why').textContent = d.why;
  $('test').textContent = d.test;
  $('evidence-type').textContent = d.status;
  $('origin').textContent = d.origin;
  $('limits').textContent = d.limits;
  $('feature-list').replaceChildren(
    ...d.features.map(([label, value]) => {
      const f = node('div', 'feature');
      f.append(node('strong', '', label), node('p', '', value));
      return f;
    })
  );
  const [key, reason] = d.compare;
  $('alternative').href = '#' + key;
  $('alternative').replaceChildren(
    node('span', 'small', '使い分け　' + reason + 'なら'),
    node('strong', '', byId.get(key).name + ' →')
  );
  const links = d.sources.map(([label, url]) => {
    const li = node('li'),
      a = node('a', '', label);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    li.append(a);
    return li;
  });
  $('sources').replaceChildren(...links);
  renderOptions(d);
  updateSingle();
  demo(d);
  if (switching) return;
  window.scrollTo({ top: 0, behavior: 'instant' });
  $('detail-title').focus({ preventScroll: true });
}
function route() {
  let id = location.hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    id = 'catalog';
  }
  if (selected && id === 'prompt-panel') {
    focusAt('prompt-heading', 'prompt-panel');
    return;
  }
  const wasReading = !!selected;
  leaveDemo();
  const routeSet = setRoutes.get(id);
  if (byId.has(id) || routeSet) {
    const base = routeSet?.d || byId.get(id);
    if (!wasReading) returnId = base.id;
    const design = routeSet
      ? routeSet.key
        ? optionDesign(base, routeSet.key)
        : preferKit(base)
      : optionDesign(base, defaultKey(base));
    show(design);
    return;
  }
  $('detail').hidden = true;
  selected = null;
  document.body.classList.remove('reading');
  document.title = titleBase;
  if (presets.some((p) => 'preset-' + p.id === id)) {
    // A shared link only reveals the template. Applying it requires a separate action.
    $('presets').open = true;
    $(id).focus({ preventScroll: true });
    $(id).scrollIntoView({ block: 'center', behavior: 'instant' });
  } else if (id === 'sets') {
    if ($('source').value !== 'sets') {
      clearFilters();
      $('source').value = 'sets';
    }
    list();
    focusAt('set-bar-title', 'set-bar');
  } else if (id === 'incremental') {
    clearFilters();
    $('source').value = 'incremental';
    list();
    focusAt('source', 'filters');
  } else if (id === 'mix' && comboIds.size >= 2) {
    showCombo();
  } else if (id || wasReading) {
    const a = cards.get(returnId)?.querySelector('a');
    if (wasReading && a?.isConnected) {
      a.focus({ preventScroll: true });
      a.closest('article').scrollIntoView({ block: 'center', behavior: 'instant' });
    } else focusAt('catalog-heading', 'catalog');
  }
  returnId = '';
}
document.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (a.id === 'prompt-jump') {
    e.preventDefault();
    focusAt('prompt-heading', 'prompt-panel');
  } else if (a.hash === location.hash && data.length) {
    e.preventDefault();
    route();
  }
});
$('live-demo').addEventListener('studyplay', () => $('motion-video').pause());
$('motion-video').addEventListener('play', stopCanvas);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) $('motion-video').pause();
});
window.addEventListener('pagehide', () => $('motion-video').pause());
['q', ...filterIds].forEach((k) => $(k).addEventListener(k === 'q' ? 'input' : 'change', filterCatalog));
$('reset').addEventListener('click', () => {
  clearFilters();
  filterCatalog();
  $('q').focus();
});
$('guide-button').addEventListener('click', () => copy(guide));
$('copy-prompt').addEventListener('click', () => {
  if (selected) copy($('prompt').value, $('prompt'));
});
$('single-project').addEventListener('input', updateSingle);
$('combo-generate').addEventListener('click', showCombo);
$('combo-close').addEventListener('click', () => {
  $('combo-panel').hidden = true;
  $('combo-generate').setAttribute('aria-expanded', 'false');
  if (location.hash === '#mix') history.replaceState(history.state, '', '#catalog');
  if (!$('combo-generate').disabled) $('combo-generate').focus();
  else $('q').focus();
});
$('combo-clear').addEventListener('click', () => {
  comboIds.clear();
  syncCombo();
});
$('combo-project').addEventListener('input', updateMix);
$('combo-tests').addEventListener('change', updateMix);
$('combo-primary').addEventListener('change', () => {
  comboPrimary = $('combo-primary').value;
  syncCombo();
});
$('combo-copy').addEventListener('click', () => {
  if (comboIds.size >= 2) copy($('combo-output').value, $('combo-output'));
});
$('detail-combo-check').addEventListener('change', (e) => {
  if (selected) setCombo(selected.id, e.target.checked);
});
async function init() {
  const response = await fetch('./designs.json?v=harbor2');
  if (!response.ok) throw Error('catalog HTTP ' + response.status);
  data = await response.json();
  for (const d of data) {
    byId.set(d.id, d);
    searchTerms.set(d.id, searchText(d));
  }
  for (const purpose of new Set(data.map((d) => d.purpose))) $('purpose').add(new Option(purpose, purpose));
  prepareKits();
  restoreCombo();
  renderPresets();
  $('count').textContent = data.length;
  if (location.hash.startsWith('#inc-') && byId.has(location.hash.slice(1))) $('source').value = 'incremental';
  if (location.hash.startsWith('#set-')) $('source').value = 'sets';
  if (!['#incremental', '#sets'].includes(location.hash)) list();
  syncCombo();
  window.addEventListener('hashchange', route);
  route();
}
init().catch((error) => {
  console.error(error);
  $('result-count').textContent = 'データを表示できませんでした。再読み込みしてください。';
});

// Public previews are references only. All drawing, copy and interactions are local.
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const titles = ['月の出', '夜の海', '星の谷', '月と峰', '朝の海', '星の森'];
  const palettes = [
    ['#40689b', '#ef9a75', '#ffdfa3', '#88465b', '#412f50', '#1c203b'],
    ['#0e2249', '#347e9d', '#a9f5e3', '#2a6582', '#183c5a', '#0b1f35'],
    ['#384584', '#a388bd', '#ffeac2', '#796197', '#493c75', '#211d47'],
    ['#242853', '#c47571', '#ffd693', '#894e5d', '#542f50', '#201e33'],
    ['#639fb6', '#fdd69c', '#fff7d5', '#3c9596', '#21626d', '#103f50'],
    ['#184558', '#82c6b0', '#f7e69f', '#438986', '#225863', '#103541']
  ];
  let seq = 0;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  // Draw the same subjects throughout a comparison. Unique IDs let two SVGs coexist.
  function scene(index = 0, mode = 'xMidYMid slice') {
    const id = 'sk' + ++seq,
      c = palettes[index % 6],
      sea = index % 3 === 1,
      forest = index % 3 === 2;
    const mx = [224, 182, 109, 196, 124, 218][index],
      my = [70, 65, 55, 56, 75, 67][index];
    const ridge = (n, y, color) =>
      '<path fill="' +
      color +
      '" d="M0 200 ' +
      each(21, (i) => {
        const dy =
          16 * Math.sin((i + index) * 0.72 + n) +
          10 * Math.cos((i - index) * 0.47 + n * 0.37) +
          Math.sin(i * n * 5.5) * 6;
        return 'L' + i * 16 + ' ' + (y + dy).toFixed(1) + ' ';
      }) +
      'L320 200Z"/>';
    const stars = each(
      37,
      (i) =>
        '<circle fill="#fff4d0" opacity="' +
        (0.33 + (i % 5) * 0.13) +
        '" cx="' +
        ((53 * i + 37 * index) % 318) +
        '" cy="' +
        (8 + ((i * i * 7 + 13 * i + 4 * index) % 83)) +
        '" r="' +
        (i % 6 === 0 ? 1.3 : 0.56) +
        '"/>'
    );
    const water = each(
      23,
      (i) =>
        '<path d="M' +
        (mx - 4 - i * 1.5 + 8 * Math.sin(i * 7)) +
        ' ' +
        (122 + i * 3.5) +
        'h' +
        (8 + i * 2.7) +
        '" stroke="' +
        c[2] +
        '" stroke-width="1.1" opacity="' +
        (0.7 - i * 0.021) +
        '"/>'
    );
    const pines = each(24, (i) => {
      const h = 10 + (((i + index) * 37) % 32),
        x = i * 14,
        y = 171 + 14 * Math.sin(i * 0.52 + index);
      return (
        '<path d="M' +
        x +
        ' ' +
        (y - h) +
        'l-' +
        h * 0.28 +
        ' ' +
        h +
        'h' +
        h * 0.56 +
        'Z" fill="' +
        c[5] +
        '"/>'
      );
    });
    return `<svg viewBox="0 0 320 200" class="sk-scene" preserveAspectRatio="${mode}" aria-hidden="true" focusable="false">
 <defs><linearGradient id="${id}" x1="0" y1="0" x2=".1" y2="1"><stop stop-color="${c[0]}"/><stop offset=".65" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>
 <radialGradient id="${id}g"><stop stop-color="${c[2]}" stop-opacity=".42"/><stop offset="1" stop-color="${c[2]}" stop-opacity="0"/></radialGradient></defs>
 <rect width="320" height="200" fill="url(#${id})"/>${stars}
 <circle fill="url(#${id}g)" cx="${mx}" cy="${my}" r="80"/>
 <circle cx="${mx}" cy="${my}" r="${index % 2 ? 22 : 29}" fill="${c[2]}"/>
 <circle cx="${mx}" cy="${my}" r="39" fill="none" stroke="${c[2]}" stroke-width=".6" opacity=".55"/>
 <path d="M18 64Q82 4 180 32M270 65l25 -14" stroke="#fff8e6" stroke-width=".6" fill="none" opacity=".36"/>
 ${ridge(1, 115, c[3])}
 ${sea ? '<rect y="120" width="320" height="80" fill="' + c[4] + '"/>' + water : ridge(2, 139, c[4])}
 ${forest ? pines : ''}
 ${sea ? '<path fill="' + c[5] + '" d="M0 130l40 10 36 16 22 4 46 40H0ZM320 147l-35 5-37 21-54 27h126Z"/>' : ridge(3, 165, c[5])}
 <g stroke="#fff" fill="none" opacity=".21"><path d="M15 15h13m-13 0v13M305 15h-13m13 0v13M15 185h13m-13 0v-13M305 185h-13m13 0v-13"/></g></svg>`;
  }
  function telescope() {
    const id = 't' + ++seq;
    return `<svg viewBox="0 0 240 220" aria-hidden="true" class="sk-telescope">
 <defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#ce8348"/><stop offset=".24" stop-color="#ffedb5"/><stop offset=".49" stop-color="#ecc181"/><stop offset=".9" stop-color="#9f552a"/><stop offset="1" stop-color="#eaae68"/></linearGradient></defs>
 <circle r="86" cx="124" cy="106" fill="#254865" stroke="#9ab0aa" stroke-dasharray="1 6" stroke-width="3"/>
 <circle r="65" cx="124" cy="106" fill="none" stroke="#aec6c3" opacity=".3"/>
 <path d="M184 47l2 9 8 2-8 2-2 8-2-8-8-2 8-2zM53 96l1 5 5 1-5 1-1 5-1-5-5-1 5-1z" fill="#fff4be"/>
 <ellipse cx="125" cy="198" rx="85" ry="9" opacity=".25"/>
 <g stroke="#d69454" stroke-width="7" stroke-linecap="round"><path d="M123 100L69 197M123 100l52 97M123 100l-2 87"/></g>
 <path d="M123 116l-35 49m35-49 35 49" stroke="#ffe6b3" fill="none" stroke-width="2"/>
 <g transform="rotate(26 123 88)" fill="url(#${id})">
 <rect x="29" y="70" width="123" height="36" rx="5"/><rect x="149" y="77" width="33" height="22" rx="3"/><rect x="180" y="80" width="26" height="16" rx="3"/>
 <path fill="#442e2f" d="M54 70h7v36h-7zM135 70h8v36h-8zM202 76h9v24h-9z"/>
 <ellipse cx="30" cy="88" rx="10" ry="22"/><ellipse cx="27" cy="88" rx="7" ry="18" fill="#142237" stroke="#f9cf90" stroke-width="3"/>
 <text x="70" y="94" font-size="10" fill="#4a2a20" letter-spacing="3">Nº 07</text></g>
 <circle cx="123" cy="110" r="13" fill="#152337" stroke="#ffeab1" stroke-width="3"/>
 <circle cx="123" cy="110" r="5" fill="#d09357"/></svg>`;
  }
  function mount(host, k, v, state) {
    const root = document.createElement('div');
    root.className = 'sk sk-kit-' + k.key;
    root.dataset.example = v.id;
    host.append(root);
    const signals = new AbortController(),
      dispose = [];
    const on = (el, ev, fn, opts = {}) => el.addEventListener(ev, fn, { ...opts, signal: signals.signal });
    const el = (sel) => root.querySelector(sel);
    const all = (sel) => [...root.querySelectorAll(sel)];
    const paint = (html) => {
      root.innerHTML = html;
    };
    const readout = () => '<div class="sk-notice" role="status" aria-atomic="true"></div>';
    const say = (msg) => {
      const e = el('.sk-notice');
      if (e) e.textContent = msg;
    };
    const button = (id, name, cls = '') =>
      '<button type="button" class="sk-btn ' + cls + '" data-do="' + id + '">' + name + '</button>';
    const action = (id) => el('[data-do="' + id + '"]');
    const act = (id, fn) => on(action(id), 'click', fn);
    const select = (group, id) =>
      all(group).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.do === id)));
    const ctxt = {
      root,
      el,
      all,
      paint,
      on,
      action,
      act,
      button,
      say,
      readout,
      select,
      state,
      id: v.id,
      dispose
    };
    render[k.key](ctxt);
    return () => {
      signals.abort();
      dispose.forEach((fn) => fn());
      root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    };
  }
  function animate(el, frames, ms = 300, delay = 0) {
    if (reduce.matches) return;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(frames, { duration: ms, delay, fill: 'backwards', easing: 'cubic-bezier(.22,.75,.25,1)' });
  }

  function hero({ id, state, paint, el, act, action, button, say, readout }) {
    paint(`<div class="sk-banner ${id}"><div class="sk-visual">${id === 'split' ? telescope() : scene(0)}</div>
 <div class="sk-copy"><small>FIELD NOTES　/　07</small><strong>今夜、<wbr><em>月</em>を見よう。</strong><p>丘の上でひらく、小さな観測会。</p>
 <div class="sk-line">${button('date', '日程を見る →', 'key')}${button('info', '持ち物', 'soft')}</div></div></div>
 <div class="sk-foot">${button('width', '小さい画面')}${readout()}</div>`);
    function sync() {
      el('.sk-banner').classList.toggle('narrow', !!state.narrow);
      action('width').textContent = state.narrow ? '広い画面' : '小さい画面';
      say(state.narrow ? '最大270pxの見え方' : '枠の幅いっぱいに表示');
    }
    act('width', () => {
      state.narrow = !state.narrow;
      sync();
    });
    act('date', () => say('次回は 10月12日　19時集合'));
    act('info', () => say('持ち物　防寒着と小さなライト'));
    sync();
  }
  function typography({ id, paint, el, all, button, act }) {
    const words =
      id === 'serif' ? '<span>Moon</span> <span>Walk</span>' : '<span>MOON</span> <span>WALK</span>';
    paint(`<div class="sk-type-panel ${id}"><div class="sk-type-head"><span>OBSERVATORY</span><span>— 07</span></div>
 <strong lang="en">${words}</strong><div class="sk-type-foot"><span>月と、歩こう。</span><span aria-hidden="true">✦</span></div></div>
 <div class="sk-foot">${button('go', 'もう一度　↻')}<span>${{ serif: '全体を静かに', condensed: '一行ずつ', accent: '一語だけ' }[id]}</span></div>`);
    function go() {
      const words = all('strong span');
      if (id === 'serif')
        animate(
          el('strong'),
          [
            { opacity: 0.12, transform: 'translateY(5px)' },
            { opacity: 1, transform: 'none' }
          ],
          650
        );
      if (id === 'condensed')
        words.forEach((w, i) =>
          animate(
            w,
            [
              { clipPath: 'inset(0 0 100% 0)', transform: 'translateY(14px)' },
              { clipPath: 'inset(0)', transform: 'none' }
            ],
            460,
            i * 80
          )
        );
      if (id === 'accent')
        animate(
          words[1],
          [
            {
              color: '#edecde',
              background: 'transparent',
              transform: 'skew(0)',
              clipPath: 'inset(0 100% 0 0)'
            },
            { clipPath: 'inset(0)', transform: 'skew(-9deg)', color: '#19352d', background: '#d3f578' }
          ],
          460
        );
    }
    act('go', go);
    go();
  }
  function pathStudy({ id, paint, el, all, act, button, action, select, say, readout }) {
    const map = {
      service: [
        ['目的', '体験', '日程'],
        ['初めての方', '親子で参加'],
        ['星座の探し方 · 30分　防寒着を用意', '月の観察 · 45分　手帳を用意'],
        ['10月12日　19時に集合', '10月19日　18時に集合']
      ],
      journal: [
        ['目次', '記事', '関連の回'],
        ['10/12　流星を待つ', '09/21　月を測る'],
        ['10/12　東の空を観察', '09/21　欠け際の地形'],
        ['次回の流星群 · 冬', '月齢の読み方 · 秋']
      ],
      folio: [
        ['作品', '背景', '関連作'],
        ['夜の海', '月と峰'],
        ['岬の先から見た海', '尾根にかかる月'],
        ['同じ岬から · 朝の海', '光の連作 · 月の出']
      ]
    }[id];
    let step = 0,
      choice = 0;
    paint(`<div class="sk-path ${id}"><div class="sk-path-nav">${each(3, (i) => button('p' + i, i + 1 + '　' + map[0][i]))}</div>
 <div class="sk-path-front">${each(2, (i) => button('open' + i, scene(i * 2 + 1) + '<span>' + (id === 'journal' ? '<time>' + map[1][i].slice(0, 5) + '</time>' + map[1][i].slice(6) : map[1][i]) + '</span>'))}</div>
 <div class="sk-route-page" hidden><div class="sk-pic"></div><div><small></small><strong></strong></div></div>
 <div class="sk-line">${button('prev', '← 戻る')}${button('next', '次へ →', 'key')}</div></div>${readout()}`);
    function show() {
      all('.sk-path-nav button').forEach((b, i) => {
        if (i === step) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
      el('.sk-path-front').hidden = step !== 0;
      el('.sk-route-page').hidden = step === 0;
      select('.sk-path-front button', 'open' + choice);
      el('.sk-pic').innerHTML = scene(id === 'folio' && step === 2 ? (choice ? 0 : 4) : choice * 2 + 1);
      el('.sk-route-page small').textContent = map[1][choice];
      el('.sk-route-page strong').textContent = map[step + 1][choice];
      action('prev').disabled = step === 0;
      action('next').textContent = step === 2 ? '最初へ ↺' : '次へ →';
      say(step + 1 + ' / 3　' + map[0][step] + '　·　選択中　' + map[1][choice]);
    }
    for (let i = 0; i < 3; i++)
      act('p' + i, () => {
        step = i;
        show();
      });
    for (let i = 0; i < 2; i++)
      act('open' + i, () => {
        choice = i;
        show();
      });
    act('next', () => {
      step = (step + 1) % 3;
      show();
    });
    act('prev', () => {
      step = Math.max(step - 1, 0);
      show();
      if (!step) action('open' + choice).focus();
    });
    show();
  }
  function filterStudy({ id, paint, el, on, act, button, select, say, readout }) {
    const levels = ['すべて', '展示', '旅', '記録'],
      colors = ['全色', '朱', '青', '紫', '緑'];
    const cats = [1, 2, 3, 2, 1, 3],
      tone = [1, 2, 3, 1, 2, 4],
      dates = ['10/08', '10/06', '10/04', '10/02', '09/28', '09/26'];
    let active = 0,
      newest = true;
    const labels = id === 'palette' ? colors : levels;
    paint(`<div class="sk-find"><div class="sk-find-top"><label>作品名<input type="search" placeholder="月・海・星" maxlength="32"></label>${button('reset', '解除')}</div>
 <div class="sk-find-main ${id}"><div class="sk-find-tool"><div class="sk-query">${each(labels.length, (i) => button('f' + i, (id === 'palette' && i ? '<i class="tone t' + i + '"></i>' : '') + labels[i] + '<span></span>'))}</div>
 ${id === 'palette' ? button('order', '新しい順 ↓') : ''}</div>
 <div class="sk-mini-gallery"></div></div>${readout()}</div>`);
    const q = el('input'),
      area = el('.sk-mini-gallery');
    const cards = titles.map((title, i) => {
      const row = document.createElement('div');
      row.innerHTML =
        scene(i) +
        '<strong>' +
        title +
        '</strong><small>' +
        (id === 'palette' ? dates[i] : levels[cats[i]]) +
        '</small>';
      return row;
    });
    function update() {
      const term = q.value.trim().normalize('NFKC');
      const indices = titles.map((_, i) => i).filter((i) => titles[i].includes(term));
      const hits = indices.filter((i) => active === 0 || active === (id === 'palette' ? tone : cats)[i]);
      if (!newest) hits.reverse();
      select('.sk-query button', 'f' + active);
      if (id === 'facets')
        labels.forEach((label, i) => actionCount(i, indices.filter((j) => !i || i === cats[j]).length));
      area.replaceChildren(...hits.map((i) => cards[i]));
      say(hits.length + ' / 6 件　' + (hits.length ? labels[active] : '条件を解除すると全件に戻ります'));
    }
    function actionCount(i, n) {
      el('[data-do="f' + i + '"] span').textContent = ' ' + n;
    }
    on(q, 'input', update);
    if (id === 'palette')
      act('order', (e) => {
        newest = !newest;
        e.currentTarget.textContent = newest ? '新しい順 ↓' : '古い順 ↑';
        update();
      });
    labels.forEach((s, i) =>
      act('f' + i, () => {
        active = i;
        update();
      })
    );
    act('reset', () => {
      q.value = '';
      active = 0;
      newest = true;
      if (id === 'palette') el('[data-do="order"]').textContent = '新しい順 ↓';
      update();
      q.focus();
    });
    update();
  }

  function cta({ id, root, paint, el, on, act, action, select, button, readout, say }) {
    const layouts = {
      actions: button('start', '体験を始める →', 'key') + button('sample', '見本を見る', 'soft'),
      field:
        '<label>招待状の題名<input type="text" maxlength="24" placeholder="例　月夜の散歩"></label>' +
        button('make', '下書きにする', 'key'),
      plans:
        '<div class="sk-plans">' +
        button('day', '一夜券<strong>500 円</strong>') +
        button('season', '3回券<strong>1,200 円</strong>') +
        '</div>' +
        button('plan', '内容を確認', 'key'),
      confirm:
        '<div class="sk-confirm">' +
        button('review', '変更を確認', 'key') +
        button('accept', 'この条件に決定', 'key') +
        '</div>'
    };
    paint(`<div class="sk-call"><div class="sk-call-pic">${scene(2)}</div>
 <div class="sk-call-main"><small>MOON CLUB　/　体験案内</small><strong>${{ actions: '星の見方を、ひとつ。', field: '友だちと観測しよう。', plans: '参加回数を選ぶ', confirm: '参加枠を変更する' }[id]}</strong>
 <p>${{ actions: '約3分のミニ体験', field: '24文字以内・この画面だけの見本', plans: '一回限りの料金例・購入は行いません', confirm: '夜の回から、明け方の回へ' }[id]}</p>
 <div class="sk-call-btns ${id}">${layouts[id]}</div>${readout()}</div></div>`);
    if (id === 'actions') {
      let mode = '';
      for (const item of ['start', 'sample'])
        act(item, () => {
          mode = mode === item ? '' : item;
          action('start').textContent = mode === 'start' ? '体験を終了' : '体験を始める →';
          action('sample').textContent = mode === 'sample' ? '見本を閉じる' : '見本を見る';
          el('.sk-call-pic').innerHTML = scene(mode === 'start' ? 1 : mode === 'sample' ? 0 : 2);
          say(
            mode === 'start'
              ? '体験中　水平線から月を探そう'
              : mode === 'sample'
                ? '見本　月が昇る様子'
                : '案内に戻りました'
          );
        });
    } else if (id === 'field') {
      const input = el('input');
      el('.sk-notice').id = 'example-field-help';
      input.setAttribute('aria-describedby', 'example-field-help');
      const submit = () => {
        if (action('make').disabled) return;
        const title = input.value.trim();
        input.setAttribute('aria-invalid', String(!title));
        if (!title) {
          say('題名を入力してください');
          input.focus();
          return;
        }
        say('下書き　' + title);
        action('make').disabled = true;
        input.focus();
      };
      on(input, 'input', () => {
        action('make').disabled = false;
        input.removeAttribute('aria-invalid');
        say('');
      });
      on(input, 'keydown', (e) => {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          submit();
        }
      });
      act('make', submit);
    } else if (id === 'plans') {
      let selected;
      const set = (n) => {
        selected = n;
        select('.sk-plans button', n);
        action('plan').textContent = (n === 'day' ? '一夜券 500円' : '3回券 1,200円') + 'を確認';
        say('選択中　まだ確定していません');
      };
      for (const n of ['day', 'season']) act(n, () => set(n));
      set('day');
      act('plan', () =>
        say('確認　' + (selected === 'day' ? '一夜券 500円' : '3回券 1,200円') + '・購入処理なし')
      );
    } else {
      let phase = 'ready';
      function set(next) {
        phase = next;
        action('review').textContent =
          phase === 'check' ? '取り消す' : phase === 'done' ? '最初に戻す' : '変更を確認';
        action('review').classList.toggle('key', phase !== 'check');
        action('accept').disabled = phase !== 'check';
        action('review').focus({ preventScroll: true });
        say(
          phase === 'check'
            ? '確認中　夜の回 → 明け方の回'
            : phase === 'done'
              ? '変更後　明け方の回'
              : '現在　夜の回'
        );
      }
      action('accept').disabled = true;
      say('現在　夜の回');
      act('review', () => set(phase === 'ready' ? 'check' : 'ready'));
      act('accept', () => {
        if (phase === 'check') set('done');
      });
      on(root, 'keydown', (e) => {
        if (e.key === 'Escape' && phase === 'check') set('ready');
      });
    }
  }
  const signs = ['通知', 'しおり', '方位'];
  function iconDrawing(index, id) {
    const hard = id === 'sharp' || id === 'block',
      filled = id === 'fill' || id === 'block';
    const shape = hard
      ? ['M4 17h16l-2-3V8l-4-4h-4L6 8v6Z', 'M6 3h12v18l-6-5-6 5Z', 'M8 3h8l5 5v8l-5 5H8l-5-5V8Z']
      : [
          'M5 16.5Q3.2 16.5 5 14.5Q6 13.5 6 10a6 6 0 0 1 12 0q0 3.5 1 4.5 1.8 2 0 2Z',
          'M6 5q0-2 2-2h8q2 0 2 2v14q0 2-1.6 1l-4.4-3.7L7.6 20Q6 21 6 19Z',
          'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z'
        ];
    const line = '#0d3646',
      accent = id === 'pair' ? '#ce4c2a' : line;
    const ink = filled ? line : id === 'tint' ? '#afe3dc' : id === 'pair' ? '#fff3da' : 'none';
    const detail = filled ? '#fff' : accent;
    const parts = [
      '<path d="M10 19.7q2 2.4 4 0" stroke="' + accent + '"/><path d="M12 2v1.5"/>',
      '<path d="M10 9h4m-2-2v4" stroke="' + detail + '"/>',
      '<path d="M16 8l-2.4 5.6L8 16l2.4-5.6Z" fill="' +
        detail +
        '" stroke="' +
        detail +
        '" stroke-width="1.15"/>'
    ];
    return `<svg viewBox="0 0 24 24" class="sk-symbol" aria-hidden="true" fill="none" stroke="${line}" stroke-width="1.8" stroke-miterlimit="2" stroke-linejoin="${hard ? 'miter' : 'round'}" stroke-linecap="${hard ? 'butt' : 'round'}"><path d="${shape[index]}" fill="${ink}"/>${parts[index]}</svg>`;
  }
  function icons({ paint, id, state, el, act, button, action, on, readout, say }) {
    state.symbols ??= [false, false, false];
    paint(`<div class="sk-icons"><div class="sk-axis"><span>24 × 24　/　GRID</span><span class="sk-size"></span></div>
 <div class="sk-symbols">${each(3, (i) => button('icon' + i, iconDrawing(i, id) + '<span>' + signs[i] + '</span><small></small>'))}</div>
 <div class="sk-foot">${button('size', '小さく見る')}${readout()}</div></div>`);
    function resize() {
      el('.sk-symbols').classList.toggle('small-size', !!state.small);
      el('.sk-size').textContent = state.small ? '20 px' : '48 px';
      action('size').textContent = state.small ? '大きく見る' : '小さく見る';
    }
    act('size', () => {
      state.small = !state.small;
      resize();
    });
    resize();
    for (let i = 0; i < 3; i++) {
      const b = action('icon' + i),
        symbol = b.querySelector('svg');
      const sync = () => {
        b.setAttribute('aria-pressed', String(state.symbols[i]));
        b.querySelector('small').textContent = state.symbols[i] ? 'オン' : 'オフ';
      };
      const motion = () =>
        animate(
          symbol,
          [
            ['rotate(0deg)', 'rotate(-18deg)', 'rotate(12deg)', 'rotate(-6deg)', 'rotate(0deg)'],
            ['translateY(0)', 'translateY(4px)', 'translateY(-3px)', 'translateY(0)'],
            ['rotate(0deg)', 'rotate(85deg)', 'rotate(-9deg)', 'rotate(0deg)']
          ][i].map((transform) => ({ transform })),
          400
        );
      on(b, 'pointerenter', (e) => {
        if (e.pointerType === 'mouse') motion();
      });
      act('icon' + i, () => {
        state.symbols[i] = !state.symbols[i];
        sync();
        motion();
        say(signs[i] + '　' + (state.symbols[i] ? 'オン' : 'オフ'));
      });
      sync();
    }
  }
  function draft({ id, paint, button, readout, el, all, select, on, act, action, say }) {
    const base = { title: '月を探しに', color: 'night', label: '概要' };
    let current = { ...base },
      pending = null,
      previous = null,
      target = 'headline';
    const options =
      id === 'words'
        ? '<label>見出し（18文字まで）<input type="text" maxlength="64" value="夜の港を歩く"></label>'
        : '<div class="sk-picks">' +
          (id === 'template'
            ? button('blue', '深海の便り') + button('sand', '砂浜の朝')
            : button('headline', '見出し') + button('label', 'ボタン')) +
          '</div>';
    const card = (where, label) =>
      '<div><small>' +
      label +
      '</small><div class="sk-draft-card ' +
      where +
      '"><strong></strong><span></span></div></div>';
    paint(`<div class="sk-draft"><div class="sk-config">${options}${button('proposal', '変更案を見る')}</div>
 <div class="sk-diff">${card('current', '現在') + card('after', '変更案')}</div>
 <div class="sk-line">${button('apply', '反映する', 'key')}${button('undo', '元に戻す')}</div>${readout()}</div>`);
    if (id === 'template') target = 'blue';
    function drawCard(selector, item) {
      const card = el(selector);
      card.dataset.color = item.color;
      card.firstChild.textContent = item.title;
      card.lastChild.textContent = item.label;
    }
    function sync(msg) {
      drawCard('.current', current);
      drawCard('.after', pending || current);
      el('.after').classList.toggle('drafted', !!pending);
      ['strong', 'span'].forEach((tag) =>
        el('.after ' + tag).classList.toggle(
          'changed',
          el('.after ' + tag).textContent !== el('.current ' + tag).textContent
        )
      );
      action('apply').disabled = !pending;
      action('undo').disabled = !previous;
      if (id !== 'words') select('.sk-picks button', target);
      say(msg);
    }
    const reset = () => {
      pending = null;
      sync('変更案を見てから反映できます');
    };
    if (id === 'words') {
      el('.sk-notice').id = 'example-draft-help';
      el('input').setAttribute('aria-describedby', 'example-draft-help');
      on(el('input'), 'input', () => {
        el('input').removeAttribute('aria-invalid');
        reset();
      });
    } else
      for (const b of all('.sk-picks button'))
        on(b, 'click', () => {
          target = b.dataset.do;
          reset();
        });
    reset();
    act('proposal', () => {
      const p = { ...current };
      if (id === 'words') {
        const name = el('input').value.trim();
        if (!name || Array.from(name).length > 18) {
          say('見出しを1〜18文字で入力してください');
          el('input').setAttribute('aria-invalid', 'true');
          el('input').focus();
          return;
        }
        p.title = name;
      } else if (id === 'template') {
        p.title = target === 'blue' ? '深海の便り' : '砂浜の朝';
        p.color = target;
      } else if (target === 'headline') p.title = current.title === base.title ? '今夜の月を探す' : base.title;
      else p.label = current.label === base.label ? '日程を見る' : base.label;
      pending = Object.keys(p).some((k) => p[k] !== current[k]) ? p : null;
      sync(
        pending
          ? id === 'point'
            ? target === 'headline'
              ? '見出し　' + current.title + ' → ' + p.title
              : 'ボタン　' + current.label + ' → ' + p.label
            : '確認中　元の内容は変わっていません'
          : '同じ内容です。別の案を選んでください'
      );
    });
    act('apply', () => {
      if (!pending) return;
      previous = current;
      current = pending;
      pending = null;
      sync('デモに反映しました');
      action('undo').focus();
    });
    act('undo', () => {
      if (!previous) return;
      current = previous;
      previous = pending = null;
      sync('一つ前の状態に戻しました');
      action('proposal').focus();
    });
  }

  function board({ id, paint, button, state, el, all, act, action, readout, say }) {
    const work = ['場所を選ぶ', '時刻を決める', '持ち物を確認'];
    const completed = (state.completed ??= [false, false, false]);
    let step = state.step ?? 0;
    const meter =
      '<div class="sk-meter"><strong></strong></div><p class="sk-next-item"></p>' +
      button('complete', '次の項目を完了', 'key');
    const list =
      '<div class="sk-tasks">' +
      each(3, (i) => button('task' + i, '<span>' + work[i] + '</span><small></small>')) +
      '</div>';
    const wizard =
      '<div class="sk-track">' +
      each(3, (i) => '<i></i>') +
      '</div><p class="sk-next-item"></p><div class="sk-line">' +
      button('back', '← 前へ') +
      button('check', '完了して次へ', 'key') +
      button('revise', '未完了に戻す') +
      '</div>';
    paint(
      `<div class="sk-board ${id}"><div class="sk-axis"><strong>観測の準備</strong>${button('reset', 'リセット', 'soft')}</div><div class="sk-board-mid">${id === 'meter' ? meter : id === 'list' ? list : wizard}</div>${readout()}</div>`
    );
    function update() {
      state.step = step;
      const n = completed.filter(Boolean).length;
      say('完了 ' + n + ' / 3　' + (n === 3 ? '準備完了' : '残り ' + (3 - n) + ' 件'));
      if (id === 'meter') {
        const num = Math.round((n / 3) * 100);
        el('.sk-meter').style.setProperty('--portion', num + '%');
        el('.sk-meter strong').textContent = num + '%';
        el('.sk-next-item').textContent =
          n === 3 ? 'すべて終わりました' : '次　' + work[completed.indexOf(false)];
        action('complete').disabled = n === 3;
      } else if (id === 'list') {
        completed.forEach((val, i) => {
          const b = action('task' + i);
          b.setAttribute('aria-pressed', String(val));
          b.lastChild.textContent = val ? '完了' : '未完了';
        });
      } else {
        all('.sk-track i').forEach((e, i) => {
          e.classList.toggle('finished', completed[i]);
          e.classList.toggle('here', step === i);
        });
        el('.sk-next-item').innerHTML =
          '<small>0' + (step + 1) + ' / 03</small>' + work[step] + (completed[step] ? '　✓' : '');
        action('back').disabled = step === 0;
        action('revise').disabled = !completed[step];
        action('check').disabled = step === 2 && completed[step];
        action('check').textContent =
          step < 2 ? (completed[step] ? '次へ' : '完了して次へ') : completed[step] ? '確認済み' : '完了する';
      }
    }
    act('reset', () => {
      completed.fill(false);
      step = 0;
      update();
    });
    if (id === 'meter')
      act('complete', () => {
        const i = completed.indexOf(false);
        if (i < 0) return;
        completed[i] = true;
        update();
        if (completed.every(Boolean)) action('reset').focus();
      });
    else if (id === 'list')
      work.forEach((_, i) =>
        act('task' + i, () => {
          completed[i] = !completed[i];
          update();
        })
      );
    else {
      act('back', () => {
        step = Math.max(0, step - 1);
        update();
        if (!step) action('check').focus();
      });
      act('check', () => {
        completed[step] = true;
        step = Math.min(2, step + 1);
        update();
        if (action('check').disabled) action('revise').focus();
      });
      act('revise', () => {
        completed[step] = false;
        update();
        action('check').focus();
      });
    }
    update();
  }
  function picker({ id, state, paint, el, all, act, action, button, say, readout, on, select }) {
    state.minutes ??= 40;
    const extra =
      id === 'quick'
        ? '<div class="sk-picks">' + [15, 30, 45, 60].map((n) => button('q' + n, n + '分')).join('') + '</div>'
        : id === 'range'
          ? '<label class="sk-range"><span>5分</span><input type="range" min="5" max="60" step="5" aria-label="観測時間（分）"><span>60分</span></label>'
          : '';
    paint(`<div class="sk-picker ${id}"><small class="sk-axis">観測時間　 /　 5分刻み</small>
 <div class="sk-wheel">${button('less', '−')}<div class="sk-values"><small aria-hidden="true"></small><strong></strong><small aria-hidden="true"></small></div>${button('more', '＋')}</div>${extra}
 <div class="sk-foot">${readout()}${button('reset', '40分に戻す', 'soft')}</div></div>`);
    action('less').setAttribute('aria-label', '5分減らす');
    action('more').setAttribute('aria-label', '5分増やす');
    function update(n) {
      const before = state.minutes;
      const value = (state.minutes = clamp(Math.round(n / 5) * 5, 5, 60));
      el('.sk-values strong').textContent = value + '分';
      el('.sk-values small:first-child').textContent = value > 5 ? value - 5 + '分' : '';
      el('.sk-values small:last-child').textContent = value < 60 ? value + 5 + '分' : '';
      action('less').disabled = value === 5;
      action('more').disabled = value === 60;
      if (before !== value && id === 'wheel')
        animate(
          el('.sk-values'),
          [{ transform: 'translateY(' + (value > before ? 17 : -17) + 'px)' }, { transform: 'none' }],
          180
        );
      if (id === 'quick') select('.sk-picks button', 'q' + value);
      if (id === 'range') {
        el('input').value = String(value);
        el('input').setAttribute('aria-valuetext', value + '分');
      }
      say('設定　' + value + '分' + (value === 5 ? '（下限）' : value === 60 ? '（上限）' : ''));
    }
    act('more', () => update(state.minutes + 5));
    act('less', () => update(state.minutes - 5));
    if (id === 'range') on(el('input'), 'input', (e) => update(Number(e.target.value)));
    if (id === 'quick') for (const n of [15, 30, 45, 60]) act('q' + n, () => update(n));
    act('reset', () => update(40));
    update(state.minutes);
  }

  function timeline(ctx, stageHtml, duration, draw, changer) {
    const { paint, el, on, act, action, button, dispose, state } = ctx;
    state.time ??= 0;
    paint(`<div class="sk-film">${stageHtml}</div><div class="sk-timebar">${button('play', '再生', 'key') + button('top', '先頭へ')}
 <span class="sk-clock"></span>
 <input type="range" min="0" max="1000" step="1" aria-label="見本の進み具合">
 </div>${changer ? '<div class="sk-formats">' + button('wide', '横 16:9') + button('square', '正方形') + button('tall', '縦 9:16') + '</div>' : ''}`);
    const slider = el('input'),
      panel = el('.sk-stage');
    let playing = false,
      raf = 0,
      last = null;
    function show(v) {
      state.time = clamp(v);
      slider.value = String(Math.round(state.time * 1000));
      const txt = (duration * state.time).toFixed(2) + ' / ' + duration + '秒';
      slider.setAttribute('aria-valuetext', txt);
      el('.sk-clock').textContent = txt;
      draw(panel, state.time);
    }
    function pause() {
      playing = false;
      cancelAnimationFrame(raf);
      last = null;
      action('play').textContent = state.time >= 1 ? '再生' : state.time > 0 ? '再開' : '再生';
    }
    function step(now) {
      if (!panel.isConnected || document.hidden || !playing) {
        pause();
        return;
      }
      const dt = last === null ? 0 : (now - last) / 1000;
      last = now;
      show(state.time + dt / duration);
      if (state.time >= 1) pause();
      else raf = requestAnimationFrame(step);
    }
    function seek(v) {
      show(v);
      pause();
    }
    act('play', () => {
      if (playing) {
        pause();
        return;
      }
      if (state.time >= 1) show(0);
      playing = true;
      action('play').textContent = '一時停止';
      raf = requestAnimationFrame(step);
    });
    act('top', () => seek(0));
    on(slider, 'input', () => seek(Number(slider.value) / 1000));
    on(reduce, 'change', pause);
    on(document, 'visibilitychange', () => {
      if (document.hidden) pause();
    });
    on(window, 'pagehide', pause);
    if (changer) {
      const aspect = (frame) => {
        pause();
        state.aspect = frame;
        panel.dataset.aspect = frame;
        ctx.select('.sk-formats button', frame);
        show(state.time);
      };
      for (const label of ['wide', 'square', 'tall']) act(label, () => aspect(label));
      aspect(state.aspect || 'wide');
    }
    const observer = new ResizeObserver(() => draw(panel, state.time));
    observer.observe(panel);
    dispose.push(() => {
      pause();
      observer.disconnect();
    });
    seek(state.time);
  }
  function depth(ctx) {
    const { id } = ctx;
    const panel =
      '<div class="sk-stage sk-reel" role="img" aria-label="図版6枚の立体配置　' +
      { cover: '中央で正対', orbit: '楕円を周回', iso: '斜めの段', peel: '手前からめくる' }[id] +
      '"><div class="sk-space">' +
      each(
        6,
        (i) => '<div class="sk-photo">' + scene(i) + '<span>0' + (i + 1) + '　' + titles[i] + '</span></div>'
      ) +
      '</div></div>';
    timeline(
      ctx,
      panel,
      6,
      (stage, t) => {
        const w = stage.clientWidth,
          h = stage.clientHeight;
        if (!w || !h) return;
        const wall = stage.firstChild,
          flat = w / h > 1.25;
        const scale = Math.min(w, h);
        wall.style.perspective = scale * 3.25 + 'px';
        const count = wall.children.length;
        const cycle = t * count;
        const step = Math.floor(cycle),
          frac = cycle - step,
          turn = step + smooth((frac - 0.2) / 0.68);
        const angle = (2 * Math.PI) / count;
        const width =
          id === 'iso'
            ? Math.min(w * 0.246, h * 0.365)
            : Math.min(w * (id === 'orbit' ? 0.375 : 0.565), h * (id === 'orbit' ? 0.49 : 0.74));
        [...wall.children].forEach((card, i) => {
          const diff = ((i - turn + count * 2 + count / 2) % count) - count / 2;
          let x = 0,
            y = 0,
            z = 0,
            pitch = 0,
            yaw = 0,
            roll = 0,
            visibility = 1;
          if (id === 'cover') {
            const distance = Math.abs(diff);
            x = diff * width * 0.9;
            z = -Math.min(3, distance) * scale * 0.36;
            yaw = -clamp(diff, -1, 1) * 50;
            visibility = 1 - smooth((distance - 2) / 0.6);
          } else if (id === 'orbit') {
            const a = (i - cycle) * angle;
            x = Math.sin(a) * w * (flat ? 0.318 : 0.266);
            y = Math.cos(a) * h * (flat ? 0.185 : 0.218);
            z = Math.cos(a) * scale * 0.66 - scale * 0.28;
            roll = Math.sin(a) * 8;
            yaw = Math.sin(a) * -20;
          } else if (id === 'iso') {
            const col = (i % 3) - 1,
              row = Math.floor(i / 3) - 0.5;
            const lift = Math.max(0, Math.cos(t * 2 * Math.PI - (col + row) * 1.05)) ** 4;
            x = (col * 0.96 - row * 0.67) * width;
            y = (row * 0.81 + col * 0.32 - lift * 0.17) * width;
            z = (row * 0.5 - col * 0.18 + lift * 0.14) * width;
            pitch = 40;
            yaw = -14;
            roll = 23;
            card.style.boxShadow = '0 ' + (4 + 6 * lift) + 'px ' + (10 + 12 * lift) + 'px #02071277';
          } else {
            const order = (i - step + count) % count;
            const leave = smooth(frac),
              layer = Math.max(0, order - leave);
            x = (layer - 1) * width * 0.062;
            y = (1.6 - layer) * width * 0.065;
            z = -layer * width * 0.2;
            roll = (layer - 1) * 4;
            if (!order) {
              y -= leave * (h + width) * 0.62;
              pitch = leave * 60;
              roll -= leave * 15;
              visibility = 1 - smooth((frac - 0.58) / 0.4);
            } else visibility = 1 - smooth((layer - 3) / 1.7);
          }
          const style = card.style;
          style.width = width + 'px';
          style.opacity = String(visibility);
          style.transformOrigin = id === 'peel' ? '50% 0%' : '50% 50%';
          style.transform = `translate3d(${x}px,${y}px,${z}px) translate(-50%,-50%) rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${roll}deg)`;
        });
      },
      true
    );
  }
  function wipe(ctx) {
    const { id } = ctx;
    const panel = `<div class="sk-stage sk-wipe-frame" data-aspect="wide" role="img" aria-label="夕景から夜景へ">
 ${scene(0)}<div class="sk-night">${scene(1)}</div><i></i></div>`;
    timeline(
      ctx,
      panel,
      1.6,
      (stage, t) => {
        const mask = stage.querySelector('.sk-night'),
          bar = stage.lastElementChild;
        const w = stage.clientWidth,
          h = stage.clientHeight;
        if (!w || !h) return;
        if (id === 'diagonal') {
          const x = -0.32 + 1.32 * t;
          mask.style.clipPath = `polygon(0 0,${(x + 0.32) * 100}% 0,${x * 100}% 100%,0 100%)`;
          bar.style.cssText = `left:${x * 100}%;height:${Math.hypot(h, 0.32 * w)}px;transform:rotate(${Math.atan((0.32 * w) / h)}rad);opacity:${Math.min(t, 1 - t) * 12}`;
        } else if (id === 'iris') {
          const zoom = Math.max(w / 320, h / 200);
          const x = w * 0.5 + 22 * zoom,
            y = h * 0.5 - 35 * zoom;
          const dist = Math.hypot(Math.max(w - x, x), Math.max(h - y, y));
          mask.style.clipPath = `circle(${t * (dist + 1)}px at ${x}px ${y}px)`;
        } else {
          const points = [];
          for (let i = 0; i < 8; i++) {
            const pos = smooth((t * 1.55 - i * 0.075) / 1.025) * 100,
              y = i * 12.5;
            points.push(`0 ${y}%`, `${pos}% ${y}%`, `${pos}% ${y + 12.5}%`, `0 ${y + 12.5}%`);
          }
          mask.style.clipPath = 'polygon(' + points.join(',') + ')';
        }
        if (t === 1) mask.style.clipPath = 'none';
      },
      true
    );
  }

  function lens({ id, state, paint, el, all, on, act, button, say, readout }) {
    const index = (i) => (i + Math.floor(i / 4)) % 6;
    const grid = (interactive) =>
      '<div class="sk-tiles">' +
      each(12, (i) => {
        const label = titles[index(i)] + '　' + (Math.floor(i / 4) + 1) + '行 ' + ((i % 4) + 1) + '列';
        return interactive
          ? '<button type="button" tabindex="-1" aria-label="' + label + '">' + scene(index(i)) + '</button>'
          : '<div>' + scene(index(i)) + '</div>';
      }) +
      '</div>';
    paint(`<div class="sk-focus ${id}" role="group" aria-label="焦点を移す　上下左右の矢印でも操作できます">
 ${grid(true)}<div class="sk-mask" aria-hidden="true">${id === 'lens' ? grid(false) : ''}</div>
 <div class="sk-glass" aria-hidden="true"></div></div>
 <div class="sk-line sk-coords">${button('left', '左上') + button('center', '中央') + button('right', '右下')}</div>${readout()}`);
    const box = el('.sk-focus'),
      tiles = all('.sk-tiles button');
    let last = -1;
    function point(x, y, focus = false) {
      state.x = clamp(x);
      state.y = clamp(y);
      const col = clamp(Math.floor(state.x * 4), 0, 3),
        row = clamp(Math.floor(state.y * 3), 0, 2),
        pos = row * 4 + col;
      const vx = (id === 'push' ? (col + 0.5) / 4 : state.x) * 100 + '%',
        vy = (id === 'push' ? (row + 0.5) / 3 : state.y) * 100 + '%';
      box.style.setProperty('--cx', vx);
      box.style.setProperty('--cy', vy);
      if (pos !== last) {
        last = pos;
        tiles.forEach((tile, i) => {
          const active = i === pos;
          tile.tabIndex = active ? 0 : -1;
          if (active) tile.setAttribute('aria-current', 'true');
          else tile.removeAttribute('aria-current');
          if (id !== 'push') return;
          const dx = (i % 4) - col,
            dy = Math.floor(i / 4) - row;
          const shift = clamp(1.85 - Math.hypot(dx, dy)) * 0.38;
          const moveX = active ? clamp(1.5 - col, -1, 1) * 0.33 : dx * shift;
          const moveY = active ? clamp(1 - row, -1, 1) * 0.33 : dy * shift;
          tile.firstChild.style.transform = `translate(${moveX * 100}%,${moveY * 100}%) scale(${active ? 1.56 : 1})`;
        });
        say(tiles[pos].getAttribute('aria-label'));
      }
      if (focus) tiles[pos].focus({ preventScroll: true });
    }
    const center = (i, focus) => point(((i % 4) + 0.5) / 4, (Math.floor(i / 4) + 0.5) / 3, focus);
    function pointer(e) {
      const rect = box.getBoundingClientRect();
      point((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
    }
    on(box, 'pointermove', (e) => {
      if (e.pointerType === 'mouse') pointer(e);
    });
    on(box, 'click', (e) => {
      if (e.detail) pointer(e);
      else if (tiles.includes(e.target)) center(tiles.indexOf(e.target), true);
    });
    on(box, 'keydown', (e) => {
      const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (!Object.hasOwn(dirs, e.key)) return;
      e.preventDefault();
      const [dx, dy] = dirs[e.key];
      center(clamp((last % 4) + dx, 0, 3) + clamp(Math.floor(last / 4) + dy, 0, 2) * 4, true);
    });
    act('left', () => center(0));
    act('center', () => center(6));
    act('right', () => center(11));
    point(state.x ?? 0.625, state.y ?? 0.5);
  }
  function poster(inner, k) {
    const batch = (n = 3) => each(n, (i) => '<i>' + scene(i % 6) + '</i>');
    const subjects = {
      hero: () =>
        '<div><small>FIELD NOTES</small><b>今夜、<br>月を見よう。</b><span>日程を見る →</span></div>' +
        telescope(),
      path: () =>
        each(
          3,
          (i) =>
            '<div><small>0' +
            (i + 1) +
            ' / ' +
            ['作品', '背景', '関連作'][i] +
            '</small>' +
            scene([1, 3, 4][i]) +
            '</div>'
        ),
      type: () => '<div><small>OBSERVATORY　 /　07</small><b>Moon <em>Walk</em></b>月と、歩こう。</div>',
      filter: () => '<div><b>すべて</b>　展示　旅　記録</div><div>' + batch(6) + '</div>',
      cta: () =>
        '<div>' +
        scene(2) +
        '</div><div><small>MOON CLUB</small><b>星の見方を、ひとつ。</b><span>体験を始める →</span>　見本を見る</div>',
      icon: () =>
        each(
          3,
          (i) =>
            '<div>' + iconDrawing(i, ['round', 'tint', 'pair'][i]) + '<small>' + signs[i] + '</small></div>'
        ),
      board: () =>
        '<div><b>67%</b></div><div><small>観測の準備</small>✓　場所を選ぶ<br>✓　時刻を決める<br>○　持ち物を確認</div>',
      picker: () => '<i>−</i><div><small>35分</small><b>40分</b><small>45分</small></div><i>＋</i>',
      draft: () =>
        '<div><small>現在</small><b>月を探しに</b></div>→<div><small>変更案</small><b>夜の港を歩く</b></div>',
      depth: () => '<div>' + batch(5) + '</div>',
      lens: () => '<div>' + batch(12) + '</div><strong>' + scene(4) + '</strong>',
      wipe: () => scene(0) + scene(1) + '<i></i>'
    };
    const el = document.createElement('div');
    el.className = 'sk-thumb st-' + k.key;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = subjects[k.key]();
    inner.append(el);
  }
  const render = {
    hero,
    path: pathStudy,
    type: typography,
    filter: filterStudy,
    cta,
    icon: icons,
    draft,
    board,
    picker,
    depth,
    lens,
    wipe
  };
  window.AtlasSets = { mount, poster };
})();

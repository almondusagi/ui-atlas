/* 星灯台の夜 — an original, finite three-stage incremental game.
 * The model never reads positions, animations or formatted counter strings. */
(() => {
  'use strict';
  const SAVE = 'ui-atlas-beacon-v1';
  const LIMIT = 999999999;
  const GOALS = [
    { target: 1000, title: '灯台をともす', success: '灯台に光がともった' },
    { target: 10000, title: '航路を照らす', success: '海に光の道ができた' },
    { target: 100000, title: '星の船を迎える', success: '星の船が帰ってきた' }
  ];
  const GOODS = [
    {
      id: 'lens',
      label: '星のレンズ',
      stat: 'ひと押し',
      prices: [6, 26, 94, 330, 1040, 3350, 10200, 31500, 91000, 240000],
      power: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024]
    },
    {
      id: 'mill',
      label: '集星機',
      stat: '自動 / 秒',
      prices: [18, 56, 162, 450, 1210, 3340, 8650, 21500, 53300, 140000],
      power: [0, 2, 6, 16, 40, 100, 250, 625, 1500, 3600, 8700]
    },
    {
      id: 'prism',
      label: '共鳴プリズム',
      stat: '両方の倍率',
      prices: [150, 1900, 22000, 280000],
      power: [1, 2, 4, 8, 16]
    }
  ];
  const FINISHES = {
    amber: { name: '樹脂', travel: 5, returnMs: 192, kick: 1.045 },
    metal: { name: '金属', travel: 2, returnMs: 112, kick: 1.014 },
    gel: { name: 'ゴム', travel: 8, returnMs: 286, kick: 1.089 }
  };
  const num = (n) => n.toLocaleString('ja-JP');
  function fresh() {
    return {
      earned: 0,
      automatic: 0,
      taps: 0,
      levels: [0, 0, 0],
      running: false,
      phase: 0,
      finish: 'amber',
      bulk: false,
      quiet: false
    };
  }
  const stage = (s) => GOALS.filter((goal) => s.earned >= goal.target).length;
  const stat = (s, i, steps = 0) => GOODS[i].power[s.levels[i] + steps];
  const per = (s, i, steps = 0) => stat(s, i, steps) * (i === 2 ? 1 : stat(s, 2));
  function spent(s) {
    return GOODS.reduce(
      (sum, goods, i) => sum + goods.prices.slice(0, s.levels[i]).reduce((a, b) => a + b, 0),
      0
    );
  }
  const wallet = (s) => s.earned - spent(s);
  function restore(raw) {
    try {
      const x = JSON.parse(raw);
      if (!x || !Array.isArray(x.levels) || x.levels.length !== GOODS.length) return fresh();
      const int = (v, n) => Number.isSafeInteger(v) && v >= 0 && v <= n;
      if (
        !int(x.earned, LIMIT) ||
        !int(x.taps, x.earned) ||
        !int(x.automatic, x.earned - x.taps) ||
        !x.levels.every((n, i) => int(n, GOODS[i].prices.length)) ||
        wallet(x) < 0 ||
        typeof x.running !== 'boolean' ||
        (x.running && !x.levels[1]) ||
        !Number.isFinite(x.phase) ||
        x.phase < 0 ||
        x.phase >= 1000 ||
        typeof x.finish !== 'string' ||
        !Object.hasOwn(FINISHES, x.finish) ||
        typeof x.bulk !== 'boolean' ||
        typeof x.quiet !== 'boolean'
      )
        return fresh();
      if (x.earned === LIMIT) x.running = false;
      return Object.fromEntries(Object.keys(fresh()).map((k) => [k, x[k]]));
    } catch {
      return fresh();
    }
  }
  // Quote and settle against the same integer price table. Always show the next price at zero funds.
  function quote(s, i, maxQty = Infinity) {
    const prices = GOODS[i].prices,
      lv = s.levels[i],
      funds = wallet(s);
    if (lv === prices.length) return { maxed: true, qty: 0, cost: 0, next: per(s, i), missing: 0 };
    let cost = prices[lv],
      qty = 1;
    while (s.bulk && qty < maxQty && lv + qty < prices.length && cost + prices[lv + qty] <= funds) {
      cost += prices[lv + qty];
      qty++;
    }
    return { maxed: false, qty, cost, next: per(s, i, qty), missing: Math.max(0, cost - funds) };
  }
  function buy(s, i, maxQty) {
    if (s.earned >= LIMIT) return null;
    const q = quote(s, i, maxQty);
    if (q.maxed || q.missing) return null;
    if (i === 1 && s.levels[i] === 0) s.running = true;
    s.levels[i] += q.qty;
    return q;
  }
  function credit(s, amount, auto) {
    const delta = Math.min(amount, LIMIT - s.earned);
    if (!delta) return 0;
    s.earned += delta;
    if (s.earned === LIMIT) s.running = false;
    if (auto) s.automatic += delta;
    else s.taps++;
    return delta;
  }
  function tap(s) {
    return credit(s, per(s, 0) * (s.taps % 5 === 4 ? 3 : 1), false);
  }
  function tick(s, ms) {
    if (!s.running || !s.levels[1] || ms <= 0 || s.earned >= LIMIT) return 0;
    const total = s.phase + ms,
      cycles = Math.floor(total / 1000);
    s.phase = total % 1000;
    return cycles ? credit(s, cycles * per(s, 1), true) : 0;
  }

  // One landscape, drawn at the display resolution. The card and the live view use
  // separate SVG identifiers so a hidden illustration never supplies a paint server.
  let numbering = 0;
  const iter = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const PI = Math.PI;
  const star = 'M0 -15 Q1.8 -2.4 12 0 Q1.8 1.8 0 15 Q-1.8 1.8 -12 0 Q-1.8 -2.4 0 -15Z';
  function night() {
    const prefix = 'port' + ++numbering + '-';
    let seed = 373;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const glitter = iter(147, (i) => {
      const x = Math.round(rand() * 800),
        y = Math.round(rand() * 356),
        size = (0.4 + 1.2 * rand()).toFixed(1);
      if (i % 10 === 0)
        return `<path d="${star}" fill="#fff3c2" transform="translate(${x} ${y}) scale(${Number(size) * 0.35})"/>`;
      return `<circle cx="${x}" cy="${y}" r="${size}" opacity="${(0.24 + rand() * 0.62).toFixed(2)}"/>`;
    });
    const waves = iter(129, (i) => {
      const x = Math.round(rand() * 820 - 30),
        y = Math.round(390 + rand() * 191);
      return `<path d="M${x} ${y}l${Math.ceil(3 + rand() * (y - 350) * 0.33)} -1" stroke-width="${i % 4 === 0 ? 2 : 1}" opacity="${(0.07 + rand() * 0.33).toFixed(2)}"/>`;
    });
    const shine = iter(53, (i) => {
      const t = i / 52,
        x = Math.round(583 - 102 * t + (rand() - 0.5) * (60 + t * 120)),
        y = Math.round(393 + t * 192);
      return `<path d="M${x} ${y}h${Math.round(8 + rand() * (32 + t * 58))}" opacity="${(0.17 + rand() * 0.6).toFixed(2)}" stroke-width="${(1 + t * 2.2).toFixed(1)}"/>`;
    });
    const pine = (x, y, h, c) =>
      `<path d="M0 0V-92M0 -96L-12 -60 -6 -62 -20 -37 -11 -40 -27 -10 0 -15 27 -10 11 -40 20 -37 6 -62 12 -60Z" transform="translate(${x} ${y}) scale(${h / 100})" stroke="${c}" stroke-width="4" fill="${c}"/>`;
    const svg = `<svg class="bc-sky" viewBox="0 0 800 580" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
 <defs>
   <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#06152f"/><stop offset=".29" stop-color="#173750"/><stop offset=".62" stop-color="#416e84"/><stop offset=".87" stop-color="#db8e77"/><stop offset="1" stop-color="#ffcf87"/></linearGradient>
   <radialGradient id="horizon"><stop stop-color="#ffe7a8"/><stop offset=".4" stop-color="#fca364" stop-opacity=".63"/><stop offset="1" stop-color="#f07a85" stop-opacity="0"/></radialGradient>
   <linearGradient id="ocean" x2=".12" y2=".98"><stop stop-color="#54939c"/><stop offset=".22" stop-color="#225b72"/><stop offset=".51" stop-color="#103d57"/><stop offset="1" stop-color="#071d36"/></linearGradient>
   <linearGradient id="vignette"><stop stop-color="#07152d" stop-opacity=".84"/><stop offset=".4" stop-color="#092139" stop-opacity=".58"/><stop offset=".7" stop-color="#142a44" stop-opacity="0"/></linearGradient>
   <linearGradient id="stone"><stop stop-color="#ffe4ad"/><stop offset=".23" stop-color="#e9b987"/><stop offset=".57" stop-color="#b67868"/><stop offset=".58" stop-color="#915962"/><stop offset="1" stop-color="#464062"/></linearGradient>
   <linearGradient id="paint"><stop stop-color="#ff8550"/><stop offset=".28" stop-color="#e24c3e"/><stop offset=".68" stop-color="#9b3140"/><stop offset="1" stop-color="#481e3a"/></linearGradient>
   <radialGradient id="glow"><stop stop-color="#ffffe2"/><stop offset=".12" stop-color="#ffe89a" stop-opacity=".94"/><stop offset=".34" stop-color="#ffb93c" stop-opacity=".49"/><stop offset="1" stop-color="#ff9d50" stop-opacity="0"/></radialGradient>
   <linearGradient id="light"><stop stop-color="#fff9b0" stop-opacity="0"/><stop offset=".64" stop-color="#ffdf85" stop-opacity=".45"/><stop offset="1" stop-color="#fffbd4" stop-opacity=".91"/></linearGradient>
   <linearGradient id="veil" x2="0" y2="1"><stop stop-color="#081a36" stop-opacity="0"/><stop offset="1" stop-color="#05172f" stop-opacity=".98"/></linearGradient>
   <linearGradient id="drape" x2=".35" y2="1"><stop stop-color="#26c7e3" stop-opacity="0"/><stop offset=".74" stop-color="#23b5db" stop-opacity=".25"/><stop offset=".98" stop-color="#63ecd2" stop-opacity=".85"/></linearGradient>
   <linearGradient id="shipcloth"><stop stop-color="#ffb666"/><stop offset=".68" stop-color="#ffedaa"/><stop offset="1" stop-color="#eca67f"/></linearGradient>
 </defs>
 <path fill="url(#dusk)" d="M0 0h800v395H0z"/>
 <ellipse fill="url(#horizon)" cx="487" cy="387" rx="333" ry="166"/>
 <g class="bc-aurora" fill="url(#drape)">
   <path d="M135 0H780V53Q720 14 611 76C513 147 513 39 402 83Q268 157 221 104Z"/>
   <path d="M309 0H800V77Q763 47 638 118Q549 155 506 100Q449 61 385 121Z" opacity=".56"/>
   <path d="M289 109C384 74 391 19 503 92S693 11 813 38" fill="none" stroke="#7ff0d0" stroke-width="1.2"/>
 </g>
 <g fill="#e4fcff">${glitter}</g>
 <g fill="none" stroke="#b8e6fd" opacity=".32">
  <path d="M333 0Q449 163 691 122Q778 110 823 82" stroke-dasharray="1 8" stroke-width="1.7"/>
  <path d="M332 42l49 26 46 -24 47 13 24 42 47 -11"/>
  <circle cx="427" cy="44" r="11"/><circle cx="498" cy="99" r="7"/>
 </g>
 <g fill="#ffefc4">${[
   [332, 42],
   [381, 68],
   [427, 44],
   [474, 57],
   [498, 99],
   [545, 88],
   [707, 169],
   [390, 204],
   [444, 177]
 ]
   .map(
     ([x, y], i) =>
       `<g transform="translate(${x} ${y})"><path d="${star}" transform="scale(${i === 2 ? 0.7 : 0.31})"/><circle r="1.9"/></g>`
   )
   .join('')}</g>
 <g class="bc-moon" transform="translate(635 77)">
   <circle r="80" fill="url(#glow)" opacity=".29"/>
   <circle r="43" stroke="#fff4d4" stroke-opacity=".32" stroke-dasharray="1 4" fill="none"/>
   <path d="M12 -26A29 29 0 1 0 28 6A24 24 0 0 1 12 -26Z" fill="#fff1c6"/>
   <path d="${star}" transform="translate(21 -12) scale(.52)" fill="#ffedb3"/>
 </g>
 <g fill="#ffdeb5" opacity=".35">
   <path d="M410 240Q427 227 451 231Q473 211 495 229Q504 225 519 235L575 237Z"/>
   <path d="M654 205L694 201Q721 186 731 193Q766 168 795 193L814 197Z"/>
   <path d="M328 302L479 298L564 304L518 309Z"/>
   <path d="M703 268Q735 253 761 259Q782 243 800 249V266Z"/>
 </g>
 <g fill="none" stroke="#283953" stroke-width="2.6" stroke-linecap="round">
   <path d="M449 251q10 -4 17 3q5 -10 13 -10M485 268q6 -3 11 2q5 -7 11 -7M414 268q6 0 9 4q1 -6 7 -7"/>
 </g>
 <path fill="#8b6276" d="M0 314L204 276 369 355 403 350 435 359 474 375 543 380 615 347 694 321 729 312 773 292 800 301V398H0Z"/>
 <path fill="#475675" d="M0 306L153 300 364 367 474 382 561 390 608 372 685 345 725 332 757 307 800 290V396H0Z"/>
 <path fill="#273c59" d="M0 337L386 376 442 384 503 396 593 384 673 327 763 287 800 283V404H0Z"/>
 <path fill="url(#ocean)" d="M0 389H800V580H0Z"/>
 <g stroke="#a0ece3" stroke-linecap="round">${waves}</g>
 <g stroke="#ffd990" stroke-linecap="round" opacity=".62">${shine}</g>
 <g class="bc-beam" transform="translate(591 197)">
   <path d="M0 -11L-632 -141V87L0 11Z" fill="url(#light)" opacity=".74"/>
   <path d="M0 -7L-477 -67V44L0 7Z" fill="url(#light)"/>
   <path d="M0 -7L-477 -67M0 7L-477 44" fill="none" stroke="#fffccc" opacity=".46"/>
   <path d="M0 -8L263 -67V31L0 7Z" fill="#ffe898" opacity=".28"/>
 </g>
 <!-- Behind the tower, violet pine silhouettes and a keeper's cottage. -->
 <path d="M520 365L573 325 669 324 739 291 813 314V396L696 422Z" fill="#293555"/>
 ${iter(18, (i) => pine(622 + i * 11, 338 - (i % 4) * 4, 32 + ((i * 17) % 61), i % 3 ? '#1a3248' : '#103249'))}
 <path d="M532 350L570 323 620 320 675 337 721 318 790 331 823 307V438L604 443Z" fill="#10273a"/>
 <g>
   <path d="M607 305H699V347H607Z" fill="#9a5753"/>
   <path d="M624 301L650 273 675 300V346H624Z" fill="#f6bc7c"/>
   <path d="M598 307L621 273H703L719 307Z" fill="#522a40"/>
   <path d="M642 306L626 286 607 306H601L623 277 651 306Z" fill="#39253b"/>
   <path d="M601 306L622 284 643 306V346H601Z" fill="#e99e6f"/>
   <path d="M676 301V268H687V302Z" fill="#734456"/>
   <path d="M672 267H690V274H672Z" fill="#20223c"/>
   <path d="M598 306L625 275H704" fill="none" stroke="#ff9964" stroke-width="4"/>
   <path d="M615 344V318Q621 307 628 318V344ZM650 315H659V327H650ZM673 316H683V327H673ZM695 315H703V323H695Z" fill="#302a40"/>
   <path d="M652 316H657V325H652ZM675 317H681V325H675ZM696 316H701V322H696Z" fill="#ffda82"/>
 </g>
 <!-- Tapered masonry, painted bands, steel railings, rotating lens. -->
 <g stroke-linejoin="round">
   <path d="M571 223L554 346Q591 359 628 346L611 223Z" fill="url(#stone)"/>
   <path d="M571 225Q592 232 611 225L614 247Q592 255 568 247ZM563 277Q592 286 619 277L622 300Q590 310 560 300Z" fill="url(#paint)"/>
   <path d="M606 226L621 346L628 346L611 223Z" fill="#3d2f53" opacity=".36"/>
   <path d="M571 227L555 345" fill="none" stroke="#ffe3a7" stroke-width="3"/>
   <path d="M551 344L551 350Q592 364 632 350V344Q595 355 551 344Z" fill="#29233b"/>
   <path d="M573 349V327C573 314 589 313 589 328V351Z" fill="#252039" stroke="#ad6460" stroke-width="2"/>
   ${iter(3, (i) => `<g transform="translate(${i === 1 ? 596 : 578} ${236 + i * 27})"><rect width="9" height="15" x="-1" y="-1" rx="4" fill="#342643"/><path d="M1 12V4Q3 -2 6 4V12Z" fill="#ffd689"/><path d="M0 7H7" stroke="#662f37"/></g>`)}
   <path d="M554 216L567 231Q593 238 616 231L632 216Z" fill="#202237"/>
   <ellipse cx="592" cy="216" rx="40" ry="8" fill="#c5774a" stroke="#192134" stroke-width="3"/>
   <path d="M564 179H619V217Q591 224 564 217Z" fill="#193045" stroke="#161d2f" stroke-width="3"/>
   <path d="M570 182V214Q590 221 613 214V182Z" fill="#85a8ad"/>
   <path d="M570 182V214L578 190L595 182Z" fill="#fff0bf" opacity=".72"/>
   <path class="bc-light" d="M570 182V214Q590 221 613 214V182Z" fill="#fff19a"/>
   <path d="M581 181V218M603 181V218M565 195H619" fill="none" stroke="#343044" stroke-width="3"/>
   <path d="M558 179L565 172Q571 158 590 149Q611 159 618 171L625 179Z" fill="url(#paint)" stroke="#53283c" stroke-width="2"/>
   <path d="M556 178H627V183H556Z" fill="#181a30"/>
   <path d="M562 174Q573 158 591 150L591 128" fill="none" stroke="#ffd899" stroke-width="2.5"/>
   <path d="M591 136Q605 128 621 139L591 145Z" fill="#f1754e"/>
   <circle cx="591" cy="129" r="3" fill="#ffd78a"/>
   <path d="M553 202Q590 214 630 202M551 216Q590 231 632 216" stroke="#181932" stroke-width="3" fill="none"/>
   ${iter(8, (i) => `<path d="M${553 + 11 * i} ${201 + 6 * Math.sin((i / 7) * PI)}v16" stroke="#18213a" stroke-width="2"/>`)}
   <ellipse class="bc-lantern" cx="591" cy="197" rx="110" ry="104" fill="url(#glow)"/>
   <path transform="translate(591 197) scale(1.08)" d="${star}" fill="#ffeba9"/>
 </g>
 <path d="M469 406L487 383 512 373 529 353 562 339 583 349 594 343 626 340 675 355 707 338 762 355 804 347V460L746 439 701 454 662 425 606 436 569 418 505 423Z" fill="#16283d"/>
 <path d="M476 397L529 354 565 338 520 377ZM493 388L557 362 547 378 518 391 510 404 466 412ZM557 367L584 349 624 344 605 362 572 370Z" fill="#a06157"/>
 <path d="M504 405L560 368 559 389 541 412 494 415ZM562 402L613 369 605 409 574 422ZM624 374L698 391 659 423 618 417Z" fill="#29324d"/>
 <path d="M524 354Q556 336 577 348L620 338 650 343 679 352 696 347 751 364 697 364 673 361 633 351 613 352 588 358 558 351Z" fill="#546145"/>
 <path d="M580 349Q593 352 568 361L605 362Q626 369 608 373L569 386 536 391 523 402" stroke="#e3ae72" stroke-width="3.6" fill="none"/>
 <path d="M470 409L508 414 549 411M561 423L648 429M613 444L723 445" stroke="#98c4c6" stroke-width="2.5" stroke-linecap="round"/>
 ${pine(526, 357, 40, '#163242') + pine(540, 351, 66, '#172a3d') + pine(517, 368, 34, '#253441')}
 ${iter(7, (i) => pine(700 + 16 * i, 366 - 4 * i, 45 + 20 * (i % 3), '#091f36'))}
 <g class="bc-pathlights" fill="#ffe6a8">
 ${[
   [507, 397],
   [546, 384],
   [587, 379],
   [614, 363],
   [570, 354],
   [626, 422],
   [586, 451],
   [545, 493],
   [495, 555]
 ]
   .map(
     ([x, y], i) =>
       `<g transform="translate(${x} ${y})"><circle r="${i > 4 ? 32 : 16}" fill="url(#glow)"/><path d="${star}" transform="scale(${i > 4 ? 0.67 : 0.35})"/></g>`
   )
   .join('')}
 </g>
 <g class="bc-ship">
   <path d="M375 471H503L479 487H399Z" fill="#182740" stroke="#f2ac55" stroke-width="2.5"/>
   <path d="M441 473V375M396 470V417" stroke="#52283c" stroke-width="3"/>
   <path d="M441 375V389L473 381Z" fill="#ec4c35"/>
   <path d="M437 386L402 463Q418 455 437 463ZM445 392Q478 415 487 463L445 458Z" fill="url(#shipcloth)"/>
   <path d="M461 437L465 443 461 449 455 443Z" fill="#e05e45"/>
   <path d="M388 493L506 490M434 499H482" stroke="#f6cd91" stroke-width="3" stroke-linecap="round"/>
 </g>
 <path d="M0 0H800V580H0Z" fill="url(#vignette)"/>
 <path d="M0 580V432H800V580Z" fill="url(#veil)"/>
 <path d="M800 437L753 462 711 471 681 508 617 515 568 549 478 580H810Z" fill="#08192d"/>
 ${iter(8, (i) => pine(660 + 23 * i, 530 - i * 7, 40 + ((i * 27) % 95), '#08192d'))}
 </svg>`;
    return svg.replaceAll('id="', 'id="' + prefix).replaceAll('url(#', 'url(#' + prefix);
  }

  const glyphs = {
    speaker: '<path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M15.5 8.5q3 3.5 0 7M18.5 5q6 7 0 14"/>',
    silent: '<path d="M3 9h4l5-4v14l-5-4H3z"/><path d="m16 9 6 6m-6 0 6-6"/>',
    lens: '<circle cx="10" cy="10" r="7" fill="#73dcd8" fill-opacity=".18"/><path d="M6 9a4 4 0 0 1 4-3M15 15l6 6m-5-7 6 6-2 2-6-6" />',
    mill: '<circle cx="12" cy="12" r="3"/><path d="M12 9C9 7 7 5 9 2h5l-1 7M15 12c2-3 4-5 7-3v5l-7-1M12 15c3 2 5 4 3 7h-5l1-7M9 12c-2 3-4 5-7 3v-5l7 1"/>',
    prism: '<path d="M12 2L21 17 12 22 3 17ZM12 2v12l9 3m-9-3-9 3m9-3v8"/><path d="M19 3v5M16.5 5.5h5"/>',
    fragment:
      '<path d="M12 1l8 9-8 13-8-13Z" fill="currentColor" stroke="none"/><path d="M12 1l-1 9-7 0Z" stroke="none" fill="#fff8c9"/><path d="M20 10h-9l1 13Z" fill="#d87835" stroke="none"/>',
    spark:
      '<path d="M12 1q1.5 9.5 11 11-10 1-11 11Q11 13 1 12 10 11 12 1Z" fill="currentColor" stroke="none"/>',
    reset: '<path d="M4 10a8.4 8.4 0 1 1 1.6 7M3 4v7h7"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
    play: '<path d="M6 4v16l14-8Z" fill="currentColor"/>',
    hand: '<path d="M9 12V4a2 2 0 0 1 4 0v7-3q3-2 4 1 3-1 4 2l-.5 7-3.5 4h-6l-7-8q0-3 3-2l2 2Z"/>',
    book: '<path d="M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3ZM12 6v15"/>',
    check: '<path d="m4 12 5 5L20 6" stroke-width="2.5"/>',
    gear: '<path d="M4 6h7m5 0h4M4 18h4m5 0h7"/><circle cx="13" cy="6" r="2.5"/><circle cx="10" cy="18" r="2.5"/>',
    close: '<path d="M5 5l14 14M5 19 19 5"/>',
    lamp: '<path d="m7 8 5-4 5 4ZM8 8v4h8V8M6 12h12M9 12l-2 9h10l-2-9M2 7l2 1M1 12l3-1m18-4-2 1m3 4-3-1M12 2v2"/>'
  };
  function icon(k) {
    return `<svg class="bc-icon bc-i-${k}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${glyphs[k]}</svg>`;
  }
  function cap() {
    const edges = iter(
      48,
      (i) =>
        `<path transform="rotate(${i * 7.5} 100 100)" d="M100 5v${i % 6 === 0 ? 9 : 4}" stroke="${i % 6 === 0 ? '#fff3be' : '#c9945b'}" stroke-width="${i % 6 === 0 ? 2.2 : 1}"/>`
    );
    const gem = iter(8, (i) => {
      const h = i % 2 ? 39 : 57;
      const light = ['#ffffec', '#ffd775', '#fffae2', '#ffd875', '#ffec9d', '#ffce6e', '#fffcda', '#fff2b4'][i];
      return `<g transform="rotate(${i * 45})">
   <path d="M0 0L-10 -23 0 -${h}Z" fill="${light}"/>
   <path d="M0 0V-${h}L10 -23Z" fill="${i % 2 ? '#eaa745' : '#f4bb59'}"/>
   <path d="M0 -${h}L-10 -23" stroke="#fff9dc" stroke-width="1.2"/>
  </g>`;
    });
    return `<span class="bc-frame" aria-hidden="true">
 <svg class="bc-dial" viewBox="0 0 200 200"><circle cx="100" cy="100" r="97" stroke="#e9b568" stroke-width="2" fill="#0a1826"/><circle cx="100" cy="100" r="88" stroke="#815638" stroke-width="2" fill="#673920"/>${edges}</svg>
 <span class="bc-piston"><span class="bc-cap"><span class="bc-glaze"></span>
 <svg class="bc-gem" viewBox="0 0 160 160"><g transform="translate(80 77)">
 <circle r="60" stroke="#ffedbb" stroke-width="1.5" stroke-opacity=".7" fill="none"/>
 <circle r="49" stroke="#ffedbb" stroke-dasharray="1.8 6" stroke-width="2" stroke-opacity=".75" fill="none"/>
 <path d="M0 -57L10 -23 28 -28 23 -10 57 0 23 10 28 28 10 23 0 57 -10 23 -28 28 -23 10 -57 0 -23 -10 -28 -28 -10 -23Z" stroke="#743d1a" stroke-width="5" stroke-linejoin="round"/>
 ${gem}<circle r="6" fill="#fffdf0"/></g></svg>
 <span class="bc-sheen"></span></span></span></span>`;
  }
  function poster(host) {
    const wrap = document.createElement('div');
    wrap.className = 'bc-cover';
    wrap.dataset.stage = '2';
    wrap.dataset.finish = 'amber';
    wrap.innerHTML =
      night() + '<div class="bc-mini-key">' + cap() + '</div><div class="bc-stamp">▶　PLAY</div>';
    host.append(wrap);
  }

  function markup() {
    return `<div class="bc-deck">
  <section class="bc-coast" aria-label="星を集める">
   ${night()}
   <div class="bc-wallet">
    <span class="bc-caption">${icon('fragment')} 星のかけら</span>
    <strong class="bc-count" data-b="amount" role="img" aria-label="所持数 0"><span aria-hidden="true">0</span></strong>
    <div class="bc-rates"><span>${icon('hand')}<b data-b="rate">+1</b> / 回</span><span>${icon('mill')}<b data-b="speed">+0</b> / 秒</span></div>
   </div>
   <div class="bc-tools">
    <button type="button" data-go="sound" class="bc-sound" aria-pressed="true" aria-label="効果音">${icon('speaker')}${icon('silent')}</button>
    <button type="button" data-go="settings" class="bc-info">${icon('gear')} 記録・設定</button>
   </div>
   <div class="bc-harvest">
    <div class="bc-socket">
     <span class="bc-surge" aria-hidden="true"></span>
     <button class="bc-key" type="button" data-go="gather" aria-label="星を集める" aria-describedby="bc-control-hint bc-multiplier">${cap()}</button>
     <span class="bc-wave" aria-hidden="true"></span>
    </div>
    <div class="bc-gesture" id="bc-control-hint"><strong>星を集める</strong><span>長押しで連続</span></div>
    <small class="bc-rule" id="bc-multiplier">手動は5回ごとに3倍</small>
   </div>
   <div class="bc-prize" hidden aria-hidden="true"><small>✦　LIGHTHOUSE　✦</small><strong></strong></div>
   <div class="bc-fx" aria-hidden="true"></div>
  </section>
  <section class="bc-shop" aria-label="目標と強化">
   <div class="bc-goal">
    <div class="bc-chapter"><span data-b="chapter">目標 1 / 3</span><span class="bc-pins" aria-hidden="true">${iter(3, () => icon('spark'))}</span></div>
    <div class="bc-goal-line"><strong data-b="mission"></strong><span data-b="progress"></span></div>
    <div class="bc-track" aria-hidden="true"><div data-b="fill"></div></div>
   </div>
   <div class="bc-shop-title"><h2>星の工房</h2><div class="bc-tabs" role="group" aria-label="強化する数">
     <button type="button" data-go="one" aria-pressed="true">×1</button>
     <button type="button" data-go="max" aria-pressed="false" aria-label="MAX 買えるだけ強化">MAX</button></div>
   </div>
   <div class="bc-stock">
   ${GOODS.map(
     ({ id, label, stat }) => `<button class="bc-buy" type="button" data-go="${id}" aria-disabled="true">
    <span class="bc-emblem">${icon(id)}</span>
    <span class="bc-description">
     <span class="bc-label">${label} <span class="bc-level"></span></span>
     <span class="bc-diff"><span>${stat}</span> <b></b></span>
    </span>
    <span class="bc-price"><span>${icon('fragment')}<b></b></span><small></small></span>
   </button>`
   ).join('')}
   </div>
   <button type="button" data-go="auto" class="bc-auto" role="switch" aria-checked="false" aria-disabled="true" aria-label="集星機の自動運転">
     <span class="bc-clock" aria-hidden="true"><svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="12"/><circle data-b="clock" cx="15" cy="15" r="12" pathLength="100"/></svg>${icon('mill')}</span>
     <span>自動運転</span><span data-b="motor"></span><span class="bc-switch" aria-hidden="true"></span>
   </button>
  </section>
 </div>
 <div class="bc-row">
   <div class="bc-callout">${icon('lamp')}<span data-b="advice" role="status" aria-live="polite" aria-atomic="true"></span></div>
   <div class="bc-feel"><span id="bc-feel-label">押し心地</span><div class="bc-tabs" role="group" aria-labelledby="bc-feel-label">
     ${Object.entries(FINISHES)
       .map(
         ([k, f]) =>
           `<button type="button" data-go="${k}" aria-pressed="false"><i aria-hidden="true"></i>${f.name}</button>`
       )
       .join('')}
   </div></div>
 </div>
 <dialog class="bc-sheet" aria-labelledby="bc-sheet-title">
   <div class="bc-sheet-top"><h2 id="bc-sheet-title">記録と設定</h2><button type="button" data-go="dismiss" aria-label="閉じる">${icon('close')}</button></div>
   <div data-b="stats">
   <div class="bc-report"><span data-b="result"></span><strong data-b="result-title"></strong></div>
   <dl>${[
     ['累計で集めた数', 'total'],
     ['星を集めた回数', 'taps'],
     ['手動の獲得数', 'manual'],
     ['自動の獲得数', 'machine'],
     ['強化に使った数', 'purchases']
   ]
     .map(([label, key]) => `<div><dt>${label}</dt><dd data-b="${key}"></dd></div>`)
     .join('')}</dl>
   <div class="bc-volume">
    <label for="bc-volume">効果音</label>
    <input id="bc-volume" type="range" min="0" max="100" step="5" value="45" data-go="volume">
    <output for="bc-volume">45%</output>
   </div>
   <p class="bc-audio-status" role="status" hidden></p>
   <label class="bc-brief"><input type="checkbox" data-go="reduce"> 演出を控えめにする</label>
   <p data-b="storage"></p>
   <p>星を長押しするか、星にフォーカスしてスペースキーでも集められます。押し心地を切り替えると音も変わります。</p>
   <div class="bc-actions"><button type="button" data-go="reset">${icon('reset')} 最初から</button><button type="button" class="bc-yes" data-go="back">続ける</button></div>
   </div>
   <div data-b="confirm" hidden>
    <p>星のかけら、強化、灯台の進み具合をすべて初期状態に戻します。図鑑で選んだUIには影響しません。</p>
    <div class="bc-actions"><button type="button" class="bc-yes" data-go="cancel">やめる</button><button type="button" data-go="erase">記録を消して再開</button></div>
   </div>
 </dialog>`;
  }

  // Original one-shots in a single 24 kHz mono WAV. Each pair is start/length
  // in source frames. Web Audio resamples the bank to the output device.
  const CUES = {
    amber0: [0, 2016],
    amber1: [2400, 2016],
    amber2: [4800, 2016],
    metal0: [7200, 2184],
    metal1: [9768, 2184],
    metal2: [12336, 2184],
    gel0: [14904, 2832],
    gel1: [18120, 2832],
    gel2: [21336, 2832],
    upgrade: [24552, 6360],
    gear: [31296, 7680],
    prism: [39360, 11328],
    start: [51072, 11136],
    stop: [62592, 4560],
    lamp: [67536, 22200],
    path: [90120, 25200],
    home: [115704, 38640]
  };
  function makeSounds({ root, action, on, signal, active, material }) {
    const storeKey = 'ui-atlas-beacon-sound-v1';
    const button = action('sound'),
      volume = action('volume'),
      amount = root.querySelector('.bc-volume output');
    const status = root.querySelector('.bc-audio-status');
    const Context = window.AudioContext || window.webkitAudioContext;
    let level = 45,
      muted = false,
      failed = !Context;
    try {
      const saved = JSON.parse(sessionStorage.getItem(storeKey));
      if (
        Number.isInteger(saved?.level) &&
        saved.level > 0 &&
        saved.level <= 100 &&
        typeof saved.muted === 'boolean'
      ) {
        level = saved.level;
        muted = saved.muted;
      }
    } catch {}
    let ctx,
      bus,
      bytes,
      bank,
      decoding = false,
      pending = null,
      sequence = 0;
    let lastHit = -Infinity,
      density = 0,
      softerUntil = 0;
    const voices = new Map();
    function indicate() {
      const enabled = !muted && !failed;
      const label = failed ? '効果音を再生できません' : enabled ? '効果音をオフにする' : '効果音をオンにする';
      button.setAttribute('aria-pressed', String(enabled));
      button.disabled = failed;
      button.title = label;
      volume.disabled = failed;
      volume.value = enabled ? level : 0;
      amount.textContent = failed ? '—' : enabled ? level + '%' : 'オフ';
      volume.setAttribute('aria-valuetext', failed ? label : amount.textContent);
      status.textContent = failed ? '効果音を読み込めません。ゲームは無音で遊べます。' : '';
      status.hidden = !failed;
    }
    function fail() {
      if (signal.aborted) return;
      failed = true;
      pending = null;
      indicate();
    }
    function preload() {
      if (bytes || failed || muted || signal.aborted) return;
      bytes = fetch('./beacon-fx.wav?v=harbor2', { signal })
        .then((r) => {
          if (!r.ok) throw Error('Sound unavailable');
          return r.arrayBuffer();
        })
        .catch(() => {
          fail();
          return null;
        });
    }
    function cut(track) {
      const voice = voices.get(track);
      if (!voice) return;
      voices.delete(track);
      const t = ctx.currentTime;
      voice.gain.gain.cancelScheduledValues(t);
      voice.gain.gain.setValueAtTime(voice.gain.gain.value, t);
      voice.gain.gain.linearRampToValueAtTime(0, t + 0.009);
      voice.source.stop(t + 0.011);
    }
    function silence() {
      pending = null;
      lastHit = -Infinity;
      density = 0;
      softerUntil = 0;
      for (const track of voices.keys()) cut(track);
    }
    function flush() {
      if (!pending || signal.aborted || failed || muted || !bank || ctx?.state !== 'running') return;
      const { id, track, strength, time, preview } = pending;
      pending = null;
      const now = performance.now();
      if (document.hidden || (!active() && !preview) || now - time > (track === 'tap' ? 210 : 650)) return;
      try {
        const [begin, length] = CUES[id];
        // Keep voices bounded. Pull taps back under an upgrade or a milestone.
        if (track !== 'tap') {
          cut('tap');
          if (track === 'goal') cut('shop');
          softerUntil = Math.max(softerUntil, now + length / 24);
        }
        cut(track);
        const under = now < softerUntil;
        const trim = track === 'tap' && under ? 0.3 : track === 'shop' && voices.has('goal') ? 0.52 : 1;
        const source = ctx.createBufferSource(),
          gain = ctx.createGain();
        source.buffer = bank;
        gain.gain.value = strength * trim;
        source.connect(gain).connect(bus);
        source.onended = () => {
          if (voices.get(track)?.source === source) voices.delete(track);
          source.disconnect();
          gain.disconnect();
        };
        source.start(0, begin / 24000, (length - 1) / 24000);
        voices.set(track, { source, gain });
      } catch {
        fail();
      }
    }
    function master() {
      return muted ? 0 : (0.86 * level) / 100;
    }
    // Only an input gesture may create or resume a context. Loading audio never
    // blocks a press, a purchase, a game tick or a navigation.
    function unlock() {
      if (muted || failed || signal.aborted || document.hidden) return;
      try {
        if (!ctx) {
          ctx = new Context({ latencyHint: 'interactive' });
          bus = ctx.createGain();
          bus.gain.value = master();
          bus.connect(ctx.destination);
          on(ctx, 'statechange', flush);
        }
        if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().then(flush).catch(fail);
        if (!bank && !decoding) {
          preload();
          decoding = true;
          bytes
            .then((raw) => (raw && !signal.aborted ? ctx.decodeAudioData(raw) : null))
            .then((decoded) => {
              if (decoded && !signal.aborted) {
                bank = decoded;
                flush();
              }
            })
            .catch(fail);
        }
      } catch {
        fail();
      }
    }
    function emit(id, track, strength, preview = false) {
      if (!ctx || muted || failed || signal.aborted || document.hidden) return;
      if (pending?.track === 'goal' && track !== 'goal') return;
      pending = { id, track, strength, time: performance.now(), preview };
      flush();
    }
    function press(repeat = 0, preview = false) {
      if (muted || failed || !ctx) return;
      const now = performance.now();
      if (!preview && (now - lastHit < 88 || (repeat > 0 && repeat % 2 === 0))) return;
      density = preview || now - lastHit > 360 ? 0 : Math.min(density + 1, 5);
      lastHit = now;
      const strength = (repeat > 0 ? 0.51 : 0.83) * (1 - density * 0.098);
      emit(material() + (sequence++ % 3), 'tap', strength, preview);
    }
    function settings() {
      try {
        sessionStorage.setItem(storeKey, JSON.stringify({ level, muted }));
      } catch {}
      indicate();
      if (muted) silence();
      else unlock();
      if (bus) bus.gain.setTargetAtTime(master(), ctx.currentTime, 0.014);
    }
    for (const type of ['pointerdown', 'keydown', 'click'])
      on(
        root,
        type,
        (e) => {
          if (e.target.closest('button,input') && e.target.closest('button') !== button) unlock();
        },
        { capture: true }
      );
    on(button, 'click', () => {
      muted = !muted;
      settings();
      if (!muted) press(0, true);
    });
    on(volume, 'input', () => {
      const n = Number(volume.value);
      muted = n === 0;
      if (n > 0) level = n;
      settings();
    });
    on(volume, 'change', () => press(0, true));
    signal.addEventListener(
      'abort',
      () => {
        silence();
        if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {});
        bank = bytes = null;
      },
      { once: true }
    );
    indicate();
    preload();
    return {
      press,
      silence,
      event: (id) => emit(id, 'shop', 0.88),
      goal: (n) => emit(['lamp', 'path', 'home'][n - 1], 'goal', 0.86)
    };
  }

  function mount(host) {
    const root = document.createElement('div');
    root.className = 'bc';
    root.innerHTML = markup();
    host.replaceChildren(root);
    const el = (selector) => root.querySelector(selector);
    const action = (key) => el('[data-go="' + key + '"]'),
      field = (key) => el('[data-b="' + key + '"]');
    const controller = new AbortController();
    const on = (node, event, cb, options = {}) =>
      node.addEventListener(event, cb, { ...options, signal: controller.signal });
    const click = (key, cb) => on(action(key), 'click', cb);
    const sheet = el('dialog'),
      key = action('gather'),
      capEl = el('.bc-piston'),
      coast = el('.bc-coast');
    const box = field('amount'),
      fx = el('.bc-fx'),
      prize = el('.bc-prize');
    const rotor = el('[data-go=mill] .bc-i-mill');
    const pins = Array.from(root.querySelectorAll('.bc-pins svg'));
    const shops = GOODS.map(({ id }) => {
      const b = action(id),
        child = (q) => b.querySelector(q);
      return {
        b,
        level: child('.bc-level'),
        change: child('.bc-diff b'),
        cost: child('.bc-price b'),
        info: child('.bc-price small')
      };
    });
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let state = fresh(),
      savable = true,
      disposed = false,
      visible = true,
      away = false;
    let last = performance.now(),
      frame = 0,
      saveTimer = 0,
      noticeTimer = 0,
      prizeTimer = 0;
    let held = null,
      holdTimer = 0,
      lastAmount = -1,
      toastUntil = 0;
    let lastManual = -Infinity,
      runTotal = 0;
    try {
      state = restore(sessionStorage.getItem(SAVE));
    } catch {
      savable = false;
    }
    const reduced = () => motion.matches || state.quiet;
    const active = () => visible && !document.hidden && !disposed && !away && !sheet.open;
    const sounds = makeSounds({
      root,
      action,
      on,
      signal: controller.signal,
      active,
      material: () => state.finish
    });
    function save() {
      clearTimeout(saveTimer);
      saveTimer = 0;
      if (!savable) return;
      try {
        sessionStorage.setItem(SAVE, JSON.stringify(state));
      } catch {
        savable = false;
      }
    }
    function later() {
      if (!saveTimer && savable) saveTimer = setTimeout(save, 470);
    }
    function set(target, txt) {
      if (target.textContent !== String(txt)) target.textContent = String(txt);
    }
    function text(k, v) {
      set(field(k), v);
    }
    function animate(node, frames, ms, easing = 'cubic-bezier(.15,.75,.24,1)') {
      if (reduced() || disposed) return;
      node.getAnimations().forEach((a) => a.cancel());
      return node.animate(frames, { duration: ms, easing });
    }
    const select = (ids, chosen) =>
      ids.forEach((k) => action(k).setAttribute('aria-pressed', String(k === chosen)));
    function look() {
      root.dataset.finish = state.finish;
      root.classList.toggle('bc-quiet', reduced());
      root.style.setProperty('--press-depth', FINISHES[state.finish].travel + 'px');
      select(Object.keys(FINISHES), state.finish);
      action('reduce').checked = reduced();
      action('reduce').disabled = motion.matches;
      if (reduced()) {
        fx.replaceChildren();
        root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
        key.style.removeProperty('--shine-x');
        key.style.removeProperty('--shine-y');
      }
    }
    // Each changed column rolls independently. Interrupted rolls are detached before
    // the new final digits are painted. No intermediate animation value is spendable.
    function digits(amount) {
      if (amount === lastAmount) return;
      const after = num(amount),
        before = lastAmount < 0 ? '' : num(lastAmount);
      box.dataset.value = String(amount);
      box.setAttribute('aria-label', '所持数 ' + after);
      box.classList.toggle('bc-long', after.length >= 8);
      const down = amount < lastAmount;
      const seq = Array.from(after, (char, i) => {
        const prev = before[before.length - after.length + i];
        const col = document.createElement('span');
        col.setAttribute('aria-hidden', 'true');
        col.textContent = char;
        if (char === ',') col.className = 'bc-sep';
        else if (prev !== char && before && !reduced()) {
          const old = document.createElement('i');
          old.textContent = prev || '';
          const now = document.createElement('b');
          now.textContent = char;
          col.replaceChildren(old, now);
          const dir = down ? -1 : 1;
          animate(
            old,
            [
              { transform: 'translateY(0)', opacity: 0.88 },
              { transform: 'translateY(' + -dir * 94 + '%)', opacity: 0 }
            ],
            105
          );
          animate(
            now,
            [
              { transform: 'translateY(' + dir * 68 + '%)', opacity: 0.55 },
              { transform: 'translateY(0)', opacity: 1 }
            ],
            125
          );
        }
        return col;
      });
      box.replaceChildren(...seq);
      if (before) {
        const color = down ? '#ffbc84' : before.length < after.length ? '#fff1ad' : '#9ef8d8';
        animate(
          box,
          [
            {
              color,
              transform: 'scale(' + (down ? '.97' : before.length < after.length ? '1.1' : '1.035') + ')'
            },
            { color: '#fff9e6', transform: 'scale(1)' }
          ],
          180
        );
      }
      lastAmount = amount;
    }
    function updateShop() {
      const auto = action('auto'),
        full = state.earned >= LIMIT;
      auto.setAttribute('aria-checked', String(state.running));
      auto.setAttribute('aria-disabled', String(full || !state.levels[1]));
      text(
        'motor',
        full ? '上限到達' : !state.levels[1] ? '集星機で解放' : state.running ? '稼働中' : '停止中'
      );
      text('rate', '+' + num(full ? 0 : per(state, 0)));
      text('speed', '+' + num(state.running ? per(state, 1) : 0));
      select(['one', 'max'], state.bulk ? 'max' : 'one');
      for (const [i, shop] of shops.entries()) {
        const q = quote(state, i, shop.maxQty),
          ready = !full && !q.maxed && !q.missing;
        const label = (n) => (i === 2 ? '×' : '+') + num(n);
        const current = label(per(state, i));
        const purchased = state.levels[i];
        const prev = shop.b.dataset.ready;
        const hint = full
          ? '上限到達'
          : q.maxed
            ? '強化完了'
            : q.missing
              ? 'あと ' + num(q.missing)
              : i === 1 && !purchased
                ? '起動 ×' + q.qty
                : '強化 ×' + q.qty;
        set(shop.level, 'Lv.' + purchased);
        set(shop.change, full || q.maxed ? current : current + ' → ' + label(q.next));
        set(shop.cost, full ? '—' : q.maxed ? 'MAX' : num(q.cost));
        set(shop.info, hint);
        shop.b.setAttribute('aria-disabled', String(!ready));
        shop.b.dataset.ready = String(ready);
        shop.b.dataset.done = String(full || q.maxed);
        const good = GOODS[i];
        shop.b.setAttribute(
          'aria-label',
          good.label +
            ' レベル' +
            purchased +
            ' ' +
            good.stat +
            ' ' +
            shop.change.textContent +
            (full || q.maxed ? ' ' + hint : ' 価格 ' + num(q.cost) + '個 ' + hint)
        );
        if (ready && prev === 'false')
          animate(
            shop.b,
            [{ transform: 'scale(.984)' }, { transform: 'scale(1.012)' }, { transform: 'scale(1)' }],
            260
          );
      }
    }
    function advice() {
      if (state.earned >= LIMIT) return '星の上限に到達。記録・設定からもう一度遊べます。';
      if (!state.taps) return '大きな星を押して、かけらを集めよう。';
      if (!state.levels[0] && wallet(state) >= 6)
        return '星のレンズを強化できます。ひと押しの獲得量が増えます。';
      if (!state.levels[0]) return '6個集めて、星のレンズでひと押しを強くしよう。';
      if (!state.levels[1] && wallet(state) >= 18) return '集星機を買えます。自動で星を集めましょう。';
      if (!state.levels[1]) return '次は集星機。18個で毎秒の自動獲得が始まります。';
      if (!state.running) return '自動運転は停止中。スイッチで続きから再開できます。';
      if (!state.levels[2] && wallet(state) >= 150) return '共鳴プリズムで、手動も自動も2倍に。';
      if (stage(state) === 3) return '星の船が帰港。記録を見たり、さらに星を集めたりできます。';
      return '強化に使っても累計は減りません。MAXでまとめて買えます。';
    }
    function say(msg = '', duration = 2200) {
      if (!msg && performance.now() < toastUntil) return;
      clearTimeout(noticeTimer);
      toastUntil = 0;
      text('advice', msg || advice());
      if (msg) {
        toastUntil = performance.now() + duration;
        noticeTimer = setTimeout(() => {
          toastUntil = 0;
          say();
        }, duration);
      }
    }
    function progress() {
      const n = stage(state),
        idx = Math.min(n, GOALS.length - 1);
      const goal = GOALS[idx],
        start = GOALS[idx - 1]?.target || 0;
      root.dataset.stage = String(n);
      text('chapter', n === 3 ? '全目標達成' : '目標 ' + (idx + 1) + ' / 3');
      text('mission', n === 3 ? '星の船が帰港' : goal.title);
      text('progress', '累計 ' + num(state.earned) + (n === 3 ? '' : ' / ' + num(goal.target)));
      field('fill').style.width = Math.min(100, (100 * (state.earned - start)) / (goal.target - start)) + '%';
      pins.forEach((pin, i) => pin.classList.toggle('bc-lit', i < n));
    }
    function refresh() {
      digits(wallet(state));
      progress();
      updateShop();
      key.setAttribute('aria-disabled', String(state.earned >= LIMIT));
      say();
      later();
      pend();
    }
    function fxNode(className) {
      while (fx.childElementCount >= 72) fx.firstChild.remove();
      const bit = document.createElement('span');
      bit.className = className;
      fx.append(bit);
      return bit;
    }
    function fly(node, frames, ms, easing) {
      const effect = animate(node, frames, ms, easing || 'ease-out');
      if (!effect) {
        node.remove();
        return;
      }
      effect.onfinish = effect.oncancel = () => node.remove();
    }
    function pop(amount, source) {
      if (reduced() || !amount) return;
      const special = source === 'bonus',
        hand = source === 'tap' || special;
      const area = coast.getBoundingClientRect(),
        origin = (hand ? key : box).getBoundingClientRect();
      const x = origin.left - area.left + origin.width * (hand ? 0.81 : 1) + 4,
        y = origin.top - area.top + origin.height * (hand ? 0.24 : 0.73);
      // One running gain during fast inputs. The wallet still commits every hit.
      const now = performance.now(),
        rapid = hand && now - lastManual < 305;
      if (hand) {
        runTotal = rapid ? runTotal + amount : amount;
        lastManual = now;
      } else if (source === 'buy') lastManual = -Infinity;
      const lane = hand ? 'hand' : 'wallet';
      fx.querySelector('[data-lane="' + lane + '"]')?.remove();
      const token = fxNode('bc-pop bc-pop-' + source);
      token.dataset.lane = lane;
      token.style.cssText = `left:${x}px;top:${y}px`;
      token.textContent = (amount > 0 ? '+' : '−') + num(hand ? runTotal : Math.abs(amount));
      if (rapid) {
        const note = document.createElement('small');
        note.textContent = '連続';
        token.prepend(note);
      }
      const height = Math.min(78, area.height * 0.16);
      const room = area.width - x - 13;
      const width = token.offsetWidth;
      if (width > room)
        token.style.fontSize = (parseFloat(getComputedStyle(token).fontSize) * room) / width + 'px';
      fly(
        token,
        [
          {
            transform: rapid ? 'translateY(-26%) scale(.95)' : 'translateY(0) scale(.74)',
            opacity: rapid ? 1 : 0.7
          },
          {
            offset: 0.15,
            transform: rapid ? 'translateY(-26%) scale(1.04)' : 'translateY(-26%) scale(1.09)',
            opacity: 1
          },
          { offset: rapid ? 0.51 : 0.37, transform: 'translateY(-29%)', opacity: 1 },
          { transform: `translateY(-${height}px) scale(.92)`, opacity: 0 }
        ],
        special ? 690 : hand ? 535 : 600
      );
      if (!hand) return;
      const whole = el('.bc-wallet').getBoundingClientRect();
      const dx = whole.left - area.left + whole.width * 0.41 - x,
        dy = whole.top - area.top + whole.height * 0.59 - y;
      const spread = special ? 48 : 28;
      for (let i = 0; i < (special ? 8 : 3); i++) {
        const bit = fxNode('bc-flake');
        const dir = i * 1.7 + state.taps * 0.83;
        bit.style.cssText = `left:${x - 15}px;top:${y + 10}px`;
        fly(
          bit,
          [
            { transform: 'translate(0,0) scale(.36)' },
            {
              offset: 0.34,
              transform: `translate(${spread * Math.cos(dir)}px,${spread * Math.sin(dir)}px) scale(1.24) rotate(60deg)`,
              opacity: 1
            },
            { transform: `translate(${dx}px,${dy}px) scale(.45) rotate(166deg)`, opacity: 0 }
          ],
          310 + 25 * i,
          'cubic-bezier(.13,.65,.44,1)'
        );
      }
    }
    function celebrate(n) {
      sounds.goal(n);
      const label = GOALS[n - 1].success;
      say(label + '！', 3200);
      prize.querySelector('strong').textContent = label;
      clearTimeout(prizeTimer);
      prize.hidden = false;
      const intro = [
        { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
        { clipPath: 'inset(0)', opacity: 1 }
      ];
      animate(prize, intro, 395);
      prizeTimer = setTimeout(() => (prize.hidden = true), 2500);
      if (reduced()) return;
      const area = coast.getBoundingClientRect();
      for (let i = 0; i < 24; i++) {
        const theta = i * 2.39996,
          len = (0.11 + 0.21 * ((i % 7) / 7)) * area.height;
        const bit = fxNode('bc-flake bc-firework');
        bit.style.cssText = 'left:76%;top:35%';
        fly(
          bit,
          [
            { opacity: 0, transform: 'scale(.2)' },
            { offset: 0.45, opacity: 1 },
            {
              opacity: 0,
              transform: `translate(${Math.cos(theta) * len}px,${Math.sin(theta) * len + 26}px) rotate(121deg) scale(1.2)`
            }
          ],
          690 + 35 * (i % 7)
        );
      }
    }
    function paid(before, amount, source) {
      if (!amount) return;
      refresh();
      pop(amount, source);
      const n = stage(state);
      if (n > before) {
        celebrate(n);
        save();
      }
    }
    // Elapsed time belongs to the old production rate up to the exact action.
    function settle(now = performance.now()) {
      const ms = Math.max(0, now - last);
      last = now;
      if (active() && state.running) {
        const before = stage(state),
          amount = tick(state, ms);
        paid(before, amount, 'auto');
      }
    }
    function dial() {
      field('clock').style.strokeDashoffset = String(
        reduced() ? (state.running ? 0 : 100) : 100 - state.phase / 10
      );
      if (!reduced() && state.levels[1]) rotor.style.transform = 'rotate(' + state.phase * 0.09 + 'deg)';
      else rotor.style.removeProperty('transform');
    }
    function run() {
      frame = 0;
      if (!active()) return;
      settle();
      dial();
      pend();
    }
    function pend() {
      if (!frame && active() && state.running && state.earned < LIMIT) frame = requestAnimationFrame(run);
    }
    function halt() {
      sounds.silence();
      cancelAnimationFrame(frame);
      frame = 0;
      stopHold();
      shops.forEach(unlock);
      save();
    }
    function resume() {
      last = performance.now();
      dial();
      pend();
    }
    // Income can cross a MAX price threshold between press and release. Keep the
    // shown quantity as a ceiling, then recheck the balance at settlement.
    function lock(i) {
      const shop = shops[i];
      if (active() && state.bulk && shop.b.dataset.ready === 'true') shop.maxQty = quote(state, i).qty;
    }
    function unlock(shop) {
      if (shop.maxQty === undefined) return;
      shop.maxQty = undefined;
      if (!disposed) updateShop();
    }
    function purchase(i) {
      if (!active()) return;
      settle();
      const maxQty = shops[i].maxQty;
      shops[i].maxQty = undefined;
      if (state.earned >= LIMIT) return;
      const firstMill = i === 1 && state.levels[1] === 0;
      const q = buy(state, i, maxQty);
      if (!q) {
        const missing = quote(state, i).missing;
        say(
          missing ? GOODS[i].label + 'の強化には、あと' + num(missing) + '個必要です。' : 'この強化は上限です。'
        );
        animate(
          shops[i].b,
          [
            { transform: 'translateX(0)' },
            { transform: 'translateX(-3px)' },
            { transform: 'translateX(2px)' },
            { transform: 'translateX(0)' }
          ],
          188
        );
        return;
      }
      refresh();
      save();
      dial();
      pop(-q.cost, 'buy');
      sounds.event(firstMill ? 'start' : ['upgrade', 'gear', 'prism'][i]);
      const after = GOODS[i].label + ' Lv.' + state.levels[i];
      const result =
        i === 2
          ? '手動・自動が基本値の' + q.next + '倍'
          : i === 1
            ? '自動で毎秒' + num(q.next) + '個' + (state.running ? '' : '（停止中）')
            : 'ひと押しで' + num(q.next) + '個';
      say(after + '　' + result, 1800);
      animate(
        shops[i].b,
        [{ transform: 'scale(.96)' }, { transform: 'scale(1.015)' }, { transform: 'scale(1)' }],
        210
      );
      animate(
        shops[i].b.querySelector('.bc-emblem'),
        [{ transform: 'rotate(-12deg)' }, { transform: 'rotate(15deg) scale(1.22)' }, { transform: 'none' }],
        340
      );
    }
    function toggleMotor() {
      if (!active()) return;
      settle();
      if (state.earned >= LIMIT) return;
      if (!state.levels[1]) {
        say('集星機を1台買うと、自動運転を切り替えられます。');
        return;
      }
      state.running = !state.running;
      sounds.event(state.running ? 'start' : 'stop');
      refresh();
      save();
      dial();
      if (!state.running) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      say(state.running ? '自動運転を再開しました。' : '自動運転を止めました。', 1450);
    }

    function bounce() {
      const { returnMs, kick } = FINISHES[state.finish];
      animate(
        capEl,
        [
          { transform: 'translateY(var(--press-depth)) scale(.957)' },
          { offset: 0.52, transform: 'translateY(-1px) scale(' + kick + ')' },
          { transform: 'none' }
        ],
        returnMs,
        'cubic-bezier(.19,.63,.35,1)'
      );
    }
    function harvest() {
      if (!active() || state.earned >= LIMIT) return;
      settle();
      const before = stage(state),
        amount = tap(state),
        bonus = state.taps % 5 === 0;
      if (!amount) return;
      paid(before, amount, bonus ? 'bonus' : 'tap');
      const glow = el('.bc-surge');
      animate(
        glow,
        [
          { opacity: bonus ? 1 : 0.73, transform: 'scale(.94)' },
          { opacity: 0, transform: bonus ? 'scale(1.46)' : 'scale(1.23)' }
        ],
        bonus ? 406 : 215
      );
      animate(
        el('.bc-gem'),
        [{ transform: 'scale(.92)' }, { transform: 'scale(1.06)' }, { transform: 'none' }],
        166
      );
      if (bonus) {
        animate(
          el('.bc-wave'),
          [
            { transform: 'scale(.86)', opacity: 0.88 },
            { transform: 'scale(1.3)', opacity: 0 }
          ],
          400
        );
        animate(el('.bc-lantern'), [{ opacity: 0.95 }, { opacity: stage(state) ? 1 : 0.24 }], 380);
      }
    }
    function repeat() {
      if (!held || !active() || state.earned >= LIMIT) {
        stopHold();
        return;
      }
      held.count++;
      sounds.press(held.count);
      harvest();
      const gap = Math.max(127, 180 - 5 * held.count);
      animate(
        capEl,
        [
          { transform: 'translateY(var(--press-depth)) scale(.958)' },
          { transform: 'translateY(1px) scale(.99)' },
          { transform: 'translateY(var(--press-depth)) scale(.958)' }
        ],
        gap - 5
      );
      holdTimer = setTimeout(repeat, gap);
    }
    function startHold(owner) {
      if (held || !active() || state.earned >= LIMIT) return false;
      held = { owner, count: 0 };
      sounds.press();
      capEl.getAnimations().forEach((a) => a.cancel());
      key.classList.add('bc-down');
      holdTimer = setTimeout(repeat, 320);
      return true;
    }
    function stopHold() {
      clearTimeout(holdTimer);
      held = null;
      key.classList.remove('bc-down');
      capEl.getAnimations().forEach((a) => a.cancel());
    }
    function release(owner) {
      if (!held || held.owner !== owner) return;
      const once = held.count === 0;
      stopHold();
      if (once) harvest();
      bounce();
    }
    function inside(e) {
      const r = key.getBoundingClientRect();
      return Math.hypot((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5) <= 0.5;
    }
    function illuminate(e) {
      if (reduced()) return;
      const r = key.getBoundingClientRect();
      key.style.setProperty('--shine-x', ((e.clientX - r.left) / r.width) * 80 + 10 + '%');
      key.style.setProperty('--shine-y', ((e.clientY - r.top) / r.height) * 75 + '%');
    }
    on(key, 'pointerdown', (e) => {
      if (e.button !== 0 || !e.isPrimary || !startHold(e.pointerId)) return;
      try {
        key.setPointerCapture(e.pointerId);
      } catch {}
      key.focus({ preventScroll: true });
      illuminate(e);
    });
    on(key, 'pointermove', (e) => {
      if (held?.owner === e.pointerId && !inside(e)) stopHold();
      if (e.pointerType === 'mouse') illuminate(e);
    });
    on(key, 'pointerleave', () => {
      key.style.removeProperty('--shine-x');
      key.style.removeProperty('--shine-y');
    });
    on(window, 'pointerup', (e) => {
      if (held?.owner !== e.pointerId) return;
      if (inside(e)) release(e.pointerId);
      else stopHold();
    });
    for (const ev of ['lostpointercapture', 'pointercancel'])
      on(key, ev, (e) => {
        if (held?.owner === e.pointerId) stopHold();
      });
    on(key, 'contextmenu', (e) => e.preventDefault());
    on(key, 'keydown', (e) => {
      if (e.code !== 'Space' && e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (!e.repeat) startHold(e.key);
    });
    on(key, 'keyup', (e) => {
      if (held?.owner === e.key) {
        e.preventDefault();
        release(e.key);
      }
    });
    on(key, 'blur', stopHold);
    on(window, 'blur', stopHold);
    // Pointer and physical keyboard activation are handled above. Still accept
    // the native, zero-detail activation sent by assistive technologies.
    on(key, 'click', (e) => {
      if (e.detail === 0 && !held && !e.pointerType && active() && state.earned < LIMIT) {
        sounds.press();
        harvest();
        bounce();
      }
    });
    for (const [i, shop] of shops.entries()) {
      const cancel = () => unlock(shop);
      on(shop.b, 'pointerdown', (e) => {
        if (e.isPrimary && e.button === 0) lock(i);
      });
      on(shop.b, 'keydown', (e) => {
        if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) lock(i);
      });
      on(shop.b, 'pointercancel', cancel);
      on(shop.b, 'pointerleave', (e) => {
        if (e.buttons) cancel();
      });
      on(shop.b, 'blur', cancel);
      on(window, 'blur', cancel);
      on(shop.b, 'click', () => purchase(i));
    }
    click('auto', toggleMotor);
    for (const k of ['one', 'max'])
      click(k, () => {
        settle();
        state.bulk = k === 'max';
        refresh();
        save();
        say(state.bulk ? 'MAX　表示した合計額で、買える段数をまとめて強化します。' : '1段ずつ強化します。');
      });
    for (const [k, f] of Object.entries(FINISHES))
      click(k, () => {
        stopHold();
        state.finish = k;
        look();
        bounce();
        save();
        sounds.press(0, true);
        say(
          reduced()
            ? f.name + '　動きは抑えています。'
            : f.name + '　沈み ' + f.travel + 'px、戻り ' + f.returnMs + 'ms'
        );
      });
    function stats() {
      text('result', '達成した目標　' + stage(state) + ' / 3');
      text('result-title', stage(state) ? GOALS[stage(state) - 1].success : '灯台をともそう');
      for (const [k, n] of Object.entries({
        total: state.earned,
        taps: state.taps,
        manual: state.earned - state.automatic,
        machine: state.automatic,
        purchases: spent(state)
      }))
        text(k, num(n));
      text(
        'storage',
        savable
          ? '記録はこのタブに自動保存。設定中や図鑑の別ページ、非表示のタブでは進みません。'
          : 'この環境では保存できません。別のページを開くと記録が消えます。'
      );
    }
    function confirmation(show) {
      field('stats').hidden = show;
      field('confirm').hidden = !show;
      set(el('#bc-sheet-title'), show ? '最初から遊びますか？' : '記録と設定');
    }
    function openSheet() {
      settle();
      halt();
      stats();
      confirmation(false);
      sheet.showModal();
      action('dismiss').focus({ preventScroll: true });
    }
    click('settings', openSheet);
    click('dismiss', () => sheet.close());
    click('back', () => sheet.close());
    click('reset', () => {
      confirmation(true);
      action('cancel').focus();
    });
    const cancelReset = () => {
      confirmation(false);
      action('reset').focus();
    };
    click('cancel', cancelReset);
    on(sheet, 'cancel', (e) => {
      if (!field('confirm').hidden) {
        e.preventDefault();
        cancelReset();
      }
    });
    click('erase', () => {
      if (!sheet.open || field('confirm').hidden) return;
      const { quiet, finish } = state;
      state = { ...fresh(), quiet, finish };
      lastAmount = -1;
      lastManual = -Infinity;
      sounds.silence();
      clearTimeout(prizeTimer);
      clearTimeout(noticeTimer);
      toastUntil = 0;
      fx.replaceChildren();
      prize.hidden = true;
      root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      look();
      refresh();
      save();
      dial();
      sheet.close();
      key.focus({ preventScroll: true });
    });
    on(action('reduce'), 'change', (e) => {
      state.quiet = e.currentTarget.checked;
      look();
      dial();
      save();
    });
    on(motion, 'change', () => {
      look();
      dial();
    });
    on(sheet, 'close', resume);
    on(document, 'visibilitychange', () => {
      if (document.hidden) halt();
      else resume();
    });
    on(window, 'pagehide', () => {
      away = true;
      halt();
    });
    on(window, 'pageshow', () => {
      away = false;
      resume();
    });
    const observer = new IntersectionObserver((entries) => {
      const now = entries[entries.length - 1].isIntersecting;
      if (now === visible) return;
      if (!now) settle();
      visible = now;
      if (visible) resume();
      else halt();
    });
    observer.observe(root);
    look();
    refresh();
    resume();
    return () => {
      if (disposed) return;
      settle();
      disposed = true;
      controller.abort();
      observer.disconnect();
      halt();
      clearTimeout(noticeTimer);
      clearTimeout(prizeTimer);
      if (sheet.open) sheet.close();
      root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      root.remove();
    };
  }
  window.AtlasBeacon = { poster, mount };
})();

# UI Atlas ─ 制作のための索引と改訂記録

[図鑑で探す](https://almondusagi.github.io/ui-atlas/#catalog)　・　[Web・アプリの比較セット](https://almondusagi.github.io/ui-atlas/#sets)　・　[11サイトの調査記録](SOURCES.md)　・　[操作の手引き](README.md)　・　[全項目のデータ](designs.json)

## 目的から探す

各項目を、画面でいちばん解決したい課題に一度ずつ割り当てています。迷ったら、まず以下の組を見比べてください。

- **連打しやすくしたい**場合は、[押した面がどう戻るか](https://almondusagi.github.io/ui-atlas/#inc-press)と、[いつ1個を加算するか](https://almondusagi.github.io/ui-atlas/#inc-hold)を分けて決めます。手応えを強める調整で獲得数まで変わるのを防げます。
- **あと少しで報酬が出る**場面では、[予告の光](https://almondusagi.github.io/ui-atlas/#da-xp)を消しても[到達数と余り](https://almondusagi.github.io/ui-atlas/#threshold-01)を読めるか確かめます。5個で1回なら、0から12個加えた結果は報酬2個、余り2個です。
- **一覧に詳細を足したい**場合は、[選んだカードだけを開く](https://almondusagi.github.io/ui-atlas/#ref-expand)案と[隣も縮める](https://almondusagi.github.io/ui-atlas/#ref-columns)案を比較します。狭い画面で隣の本文が読めなくなるなら下に開く方式を試します。

| 制作の目的 | 詳細ページ |
| --- | --- |
| 配置と読みやすさ（7） | [共通の余白・列・文字](https://almondusagi.github.io/ui-atlas/#foundation-01) ・ [管理画面の配色](https://almondusagi.github.io/ui-atlas/#mori-01) ・ [装飾枠](https://almondusagi.github.io/ui-atlas/#da-panels) ・ [間隔と浮き上がり](https://almondusagi.github.io/ui-atlas/#ref-spacing) ・ [表示密度](https://almondusagi.github.io/ui-atlas/#ref-toggle) ・ [カードの幅配分](https://almondusagi.github.io/ui-atlas/#ref-columns) ・ [最初の一画面と主役の配置](https://almondusagi.github.io/ui-atlas/#web-hero) |
| 探す・選ぶ（8） | [一覧の検索](https://almondusagi.github.io/ui-atlas/#filter-01) ・ [分岐と合流](https://almondusagi.github.io/ui-atlas/#skill-01) ・ [三択の登場](https://almondusagi.github.io/ui-atlas/#da-cards) ・ [収納先への移動](https://almondusagi.github.io/ui-atlas/#da-suck) ・ [ナビの現在地](https://almondusagi.github.io/ui-atlas/#ref-nav) ・ [詳細の展開](https://almondusagi.github.io/ui-atlas/#ref-expand) ・ [道具の固定枠](https://almondusagi.github.io/ui-atlas/#inc-slots) ・ [次の行動を伝えるCTA](https://almondusagi.github.io/ui-atlas/#web-cta) |
| 導入と画面遷移（6） | [素材の変形](https://almondusagi.github.io/ui-atlas/#morph-01) ・ [動く言葉](https://almondusagi.github.io/ui-atlas/#type-01) ・ [一本線の入口](https://almondusagi.github.io/ui-atlas/#line-01) ・ [タイトル文字](https://almondusagi.github.io/ui-atlas/#da-logo) ・ [風の場面転換](https://almondusagi.github.io/ui-atlas/#da-wipe) ・ [ページをつなぐ順序](https://almondusagi.github.io/ui-atlas/#web-path) |
| 進捗と状態表示（10） | [道に沿う進捗](https://almondusagi.github.io/ui-atlas/#journey-01) ・ [到達と繰り越し](https://almondusagi.github.io/ui-atlas/#threshold-01) ・ [起動中の表示](https://almondusagi.github.io/ui-atlas/#da-boot) ・ [星図を伝う光](https://almondusagi.github.io/ui-atlas/#da-starpath) ・ [HPの残像](https://almondusagi.github.io/ui-atlas/#da-hp) ・ [経験値の予告](https://almondusagi.github.io/ui-atlas/#da-xp) ・ [再使用の残秒](https://almondusagi.github.io/ui-atlas/#da-cooldown) ・ [通知の優先度](https://almondusagi.github.io/ui-atlas/#da-notice) ・ [収束の予兆](https://almondusagi.github.io/ui-atlas/#dp-anticip) ・ [桁送り](https://almondusagi.github.io/ui-atlas/#inc-digits) |
| 押し心地と入力（8） | [クリックの反発](https://almondusagi.github.io/ui-atlas/#juice-01) ・ [開始ボタン](https://almondusagi.github.io/ui-atlas/#da-play) ・ [案内役](https://almondusagi.github.io/ui-atlas/#da-mascot) ・ [命中と停止](https://almondusagi.github.io/ui-atlas/#da-hit) ・ [反応のリズム](https://almondusagi.github.io/ui-atlas/#dp-pattern) ・ [押し心地の材質](https://almondusagi.github.io/ui-atlas/#inc-press) ・ [連続採掘](https://almondusagi.github.io/ui-atlas/#inc-hold) ・ [アイコンの線・面・反応](https://almondusagi.github.io/ui-atlas/#web-icon) |
| 報酬と達成感（11） | [単品の報酬](https://almondusagi.github.io/ui-atlas/#reward-01) ・ [衝撃の伝播](https://almondusagi.github.io/ui-atlas/#impact-01) ・ [段階的な開封](https://almondusagi.github.io/ui-atlas/#da-chest) ・ [複数結果の見せ方](https://almondusagi.github.io/ui-atlas/#da-reveal) ・ [合成](https://almondusagi.github.io/ui-atlas/#da-fusion) ・ [集計と新記録](https://almondusagi.github.io/ui-atlas/#da-results) ・ [ドロップ回収](https://almondusagi.github.io/ui-atlas/#da-magnet) ・ [節目の変化](https://almondusagi.github.io/ui-atlas/#dp-deviation) ・ [溜めと解放](https://almondusagi.github.io/ui-atlas/#dp-release) ・ [強弱と余韻](https://almondusagi.github.io/ui-atlas/#dp-decay) ・ [共通の記号](https://almondusagi.github.io/ui-atlas/#dp-motif) |
| 質感と奥行き（7） | [風](https://almondusagi.github.io/ui-atlas/#da-wind) ・ [視差](https://almondusagi.github.io/ui-atlas/#da-parallax) ・ [背景の光](https://almondusagi.github.io/ui-atlas/#da-pulse) ・ [粒状の波](https://almondusagi.github.io/ui-atlas/#ref-wave) ・ [箔の反射](https://almondusagi.github.io/ui-atlas/#inc-foil) ・ [立体カードと映像の構図](https://almondusagi.github.io/ui-atlas/#web-depth) ・ [焦点に反応する作品の壁](https://almondusagi.github.io/ui-atlas/#web-lens) |
| 誤操作・負荷対策（5） | [負荷と演出量](https://almondusagi.github.io/ui-atlas/#da-quality) ・ [長押し確認](https://almondusagi.github.io/ui-atlas/#da-hold) ・ [画面の向き](https://almondusagi.github.io/ui-atlas/#da-landscape) ・ [転生の確認](https://almondusagi.github.io/ui-atlas/#inc-prestige) ・ [入力から変更案を確かめる](https://almondusagi.github.io/ui-atlas/#web-draft) |
| 生産と資源管理（7） | [星灯台の夜（遊べるデモ）](https://almondusagi.github.io/ui-atlas/#play-lighthouse) ・ [まとめ買い](https://almondusagi.github.io/ui-atlas/#inc-bulk) ・ [補充と搬出](https://almondusagi.github.io/ui-atlas/#inc-reserve) ・ [工程の詰まり](https://almondusagi.github.io/ui-atlas/#inc-flow) ・ [制作予約](https://almondusagi.github.io/ui-atlas/#inc-queue) ・ [自動運転](https://almondusagi.github.io/ui-atlas/#inc-auto) ・ [放置収益](https://almondusagi.github.io/ui-atlas/#inc-offline) |

## Webとアプリの比較セット

[一覧で見る](https://almondusagi.github.io/ui-atlas/#sets)と、同じ題材で使い分ける12セット・41案を試せます。[サイトごとの調査結果と全案へのリンク](SOURCES.md)も用意しました。見出し、一覧、管理画面、数字、場面転換の5件は「元のデモ」へ切り替えられます。

## 15種類の組み合わせ

テンプレート名を開くと候補に移動します。適用するまで選択は変わりません。項目と比較案の両方がテンプレートに一致すると、個別の指示に次の流れと仕上げの確認が加わります。項目を入れ替えた場合は、新しい組に応じて重複する動きや処理の分け方を表示します。

| テンプレート | 操作の流れ | 組み合わせてからの確認 |
| --- | --- | --- |
| [整理された実用アプリ](https://almondusagi.github.io/ui-atlas/#preset-practical)（5件） | 進捗を読む → 検索で絞る → 密度を選ぶ | 検索で0件にして解除し、表示密度を往復しても選んだ行が残るか試す。 |
| [リッチなメディアUI](https://almondusagi.github.io/ui-atlas/#preset-media)（5件） | タブで探す → 一覧から開く → 同じ位置へ戻る | キーボードで詳細を閉じて元のカードに戻り、表示密度を変えても同じ作品を開けるか試す。 |
| [映像的なブランドサイト](https://almondusagi.github.io/ui-atlas/#preset-story)（4件） | 線の入口 → 短い見出し → 工程と道をたどる | 途中から戻って同じ位置へ進み、現在地、工程名、形が一致するか試す。 |
| [幻想的なゲームタイトル](https://almondusagi.github.io/ui-atlas/#preset-fantasy)（9件） | 読み込み → タイトル → 開始 → メニュー | 再訪・低速読込・演出省略を試し、準備前の開始と二重遷移が起きないことを確認する。 |
| [押すだけで気持ちいい操作](https://almondusagi.github.io/ui-atlas/#preset-click)（7件） | 入力 → 小さな反発 → 節目で強調 | 単発、連打、一括加算で同じ総量を与え、達成数と残量を比較する。 |
| [アイテム獲得・開封演出](https://almondusagi.github.io/ui-atlas/#preset-reward)（7件） | ためる → 開く → 結果を読む → 収納する | 各段階でスキップし、通常再生と同じ所持数・収納先になるか試す。 |
| [見やすく手応えのある戦闘](https://almondusagi.github.io/ui-atlas/#preset-battle)（7件） | 状態を見る → 命中 → 回復・再使用 | 回転・低負荷設定・連続被弾を重ねても現在HPと使用可否を判別できるか試す。 |
| [成長・スキルツリー](https://almondusagi.github.io/ui-atlas/#preset-growth)（7件） | 経験を積む → 候補を選ぶ → 経路を開く | 合流条件が一つ足りない時と全て満たした時を比べ、取消時の所持品も確認する。 |
| [指に馴染むインクリゲーム](https://almondusagi.github.io/ui-atlas/#preset-incremental)（5件） | 押す → 採る → 買う → 自動化する | 単発から長押しへ移り、節目購入後に自動運転を切り替えても二重加算や巻き戻りがないか試す。 |
| [生産ラインの最適化](https://almondusagi.github.io/ui-atlas/#preset-factory)（4件） | 詰まりを見つける → 在庫を守る → 制作を予約 | 下限付近で予約と取消を繰り返し、倉庫・予約・完成品の数量と固定枠を照合する。 |
| [放置からの復帰と転生](https://almondusagi.github.io/ui-atlas/#preset-return)（4件） | 明細を読む → 受け取る → 次の周回を選ぶ | 受取後に転生確認を取り消し、報酬が一度だけ残り資産が初期化されていないか試す。 |
| [新作の紹介ページ](https://almondusagi.github.io/ui-atlas/#preset-release)（4件） | 冒頭で伝える → 詳細を見る → 試す | 狭い画面で見出しを二行にし、下見から戻って開始しても二重に進まないか試す。 |
| [作品を見せるギャラリー](https://almondusagi.github.io/ui-atlas/#preset-exhibit)（4件） | 絞る → 焦点を移す → 単独展示へ | 動きを抑えた状態とキー操作で同じ作品を選び、閉じた後に絞り込みと位置が残るか試す。 |
| [初回設定とやり直し](https://almondusagi.github.io/ui-atlas/#preset-setup)（4件） | 段階を示す → 値を選ぶ → 変更を確認 | 途中で前の段へ戻り、5分と60分での適用と取り消しを試す。 |
| [星灯台の夜を組み立てる](https://almondusagi.github.io/ui-atlas/#preset-lighthouse)（8件） | 星を押す → レンズを強化 → 集星機を起動 → 灯台をともす | 連打と自動獲得が重なっても手動5回ごとの3倍がずれず、購入後も累計が減らないか試す。 |

## 出典と図鑑の作例を読み分ける

各詳細の「資料から読み取れること」で出典の種類と確認内容を示し、「図鑑の例と確認範囲」に実物と異なる点や未確認点を記載しています。数値は出典に対応を明記した場合を除き、試作用の初期値です。プロンプトの合格条件は、制作先で行うテストです。

| 参考作品・テーマ | 今回の確認範囲と判断 |
| --- | --- |
| 基盤・Webサイト（7件） | [WCAG 2.2の操作対象サイズ](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)のレベルAAは原則24×24 CSS pxで、間隔などの例外があります。主要操作を48 CSS px四方にするのは図鑑の提案です。4つのWeb演出は[2021年の紹介記事](https://tomorrowgate.co.jp/blog/2963/)の記述に基づきます。現行サイトで同じ動きが続いているかは未確認です。 |
| Click the Button（5件） | [Steamの作品紹介](https://store.steampowered.com/app/3946950/Click_the_Button/)と、過去に映像を見た際のメモを区別しました。元映像の各コマとゲーム内部の実装値は今回再確認できていません。掲載した動画・操作デモはいずれも独自の作例です。 |
| Divinity Awake（25件） | [確認した公開コードの版](https://github.com/almondusagi/Divinity_Awake/tree/388bd9e3f4dc8bf0db599a393605af5afdbc9d6a)と該当行へリンクしました。最新のコードを追うリンクも残しています。読み取った処理と図鑑の簡略化した動きを分けています。 |
| 報酬演出・強弱とリズム（6件） | [報酬予測](https://pubmed.ncbi.nlm.nih.gov/9054347/)、[音楽のリズム](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0094446)、[音楽体験の予期とピーク](https://pubmed.ncbi.nlm.nih.gov/21217764/)、[記憶に残る旋律](https://pure.au.dk/portal/en/publications/dissecting-an-earworm-melodic-features-and-song-popularity-predic/)に関する研究の要旨などを参照しました。視覚への応用は設計仮説です。参考動画は過去の文字起こしに関する記録だけで、今回は映像・音声を再確認できていません。 |
| 録画からの着想（6件） | [元投稿として記録されたリンク](https://x.com/blackright0/status/2136452638153589164/video/1)と過去のメモを保存しました。元投稿と録画の映像を今回再確認できていません。旧記録の時刻と各社名は観察箇所の手がかりです。各社の公式資料はレイアウトや余白など関連する原則を調べるために併記しています。 |
| インクリゲーム・操作と質感（12件） | [タッチ時の反応](https://developer.apple.com/videos/play/meet-with-apple/243/)、[物流の上下限](https://www.factorio.com/blog/post/fff-338)、[一括購入の計算](https://www.kongregate.com/en/pages/the-math-of-idle-games-part-i)などを参照しました。デモの材質、押し込み量、速度や経済設定は比較用です。実際のゲームデータは変更しません。 |
| Web・アプリの比較セット（追加7件と拡充5件） | [11サイトの確認内容、採用と統合の理由、未確認点](SOURCES.md)をまとめました。各案の技術資料は詳細ページの出典にあります。 |
| 遊べるデモ（1件） | 星灯台の夜の価格・倍率・目標・図案はこのデモ用に制作しました。個別例から押し心地、長押し、光沢、桁送り、まとめ買い、自動運転を、比較セットから色付きアイコン、確認と取り消し、光の追従、数値と次の行動の配置を取り入れました。 |

項目と比較セットを合わせ、外部の出典URLは重複を除いて160件です。星灯台の夜の参照先10件は図鑑内の項目・比較案です。

## 比較セット追加時の確認範囲（68件の時点）

- [追加前の61件](https://github.com/almondusagi/ui-atlas/tree/6ff2d8086d13f8bf5246e07c0c3f16b771dbfe9a)の内容、動画、組み合わせを残しました。比較セットのデモは同じ題材で見比べられるように独自に作り、動画の見せ方は手動で時刻と画角を選べる操作例にしています。
- 公開用ファイルで68件の表示と個別プロンプト、54本の動画、37件の時間操作、12セット全41案の切り替え、元の5例への復帰、11調査先の絞り込みを確認しました。テストではクリップボードに渡す内容を照合しました。
- 2件の組み合わせ2,278通り、14テンプレート、全件の一括生成を検査しました。別々の比較セットから1案ずつ選ぶ766通りは、確認項目を含めた文と省いた文の両方を検査しました。保存済みの案、共有リンク、主軸の保持、元の案への変更も確認しました。
- キー入力とタッチ相当の操作、動きを抑えた表示を確認しました。実機での操作感、利用者の選好、外部サービスの非公開部分は未検証です。

## 前回の全体整理の記録（61件の時点）

旧版の出典URLは57件すべて、元の項目に残しました。設計・技術資料24件と固定版のコードへの行指定リンク39件を加え、URLの重複を除くと120件です。リンク数は研究の数や検証済みの効果の数を表しません。

### 統合と修正の理由

[比較した旧版](https://github.com/almondusagi/ui-atlas/tree/1a0aabb8f5b6eed8d70d0e6b18dbefc9031f4ca2)から、項目・動画・テンプレートの削除はありません。ID、動画のパス、各テンプレートの構成項目を維持しました。似ていても入力条件、確認したい瞬間、参照元のどれかが異なる例は残し、同じ説明や処理を繰り返す部分を整理しました。

- **分岐と星図**　旧版では同じ描画を使っていました。分岐は「炎」と「氷」を両方取るまで「融合」を選べない操作例にし、星図は取得後に光が走る時間表現に絞りました。従来の動画も見比べられます。
- **到達と繰り越し**　等間隔の再生だけでは一括加算の端数を確かめにくいため、+1と+12を手で試せるようにしました。旧版の25到達演出は同じページ内で開けます。
- **経験値と収納**　[経験値の通常追従](https://github.com/almondusagi/Divinity_Awake/blob/388bd9e3f4dc8bf0db599a393605af5afdbc9d6a/js/hud.js#L178-L213)は差分に `min(1, rdt × 20)` を掛け、満タンへの移行中は別の計算をします。[選択後に移動するもの](https://github.com/almondusagi/Divinity_Awake/blob/388bd9e3f4dc8bf0db599a393605af5afdbc9d6a/js/levelup.js#L738-L749)は[図柄のコピー](https://github.com/almondusagi/Divinity_Awake/blob/388bd9e3f4dc8bf0db599a393605af5afdbc9d6a/js/levelup.js#L662-L681)で、移動時間は640msです。札全体を約460msで縮める表現は図鑑の別案として残しました。
- **再生と表示**　スライダーで止めた位置からの再開と先頭からの再生を分けました。残り時間がわずかでも0.0秒と表示しないようにし、負荷比較のFPSは模擬値と明記しました。既存動画は制作時の別案を含み、現在の操作デモとすべての時刻や数値が一致するとは限りません。
- **制作指示**　全画面の列数は狭い幅から4・8・12列の順にそろえ、三枚のカード内で使う24分割と区別しました。出典の説明は詳細に集め、複合プロンプトでは共通指示を一度だけ記載します。11セットの既定文の最長は8,073文字から2,397文字になりました。制作対象は未入力、改訂版は各項目の合格条件を含む状態で比較しています。
- **分類と選択**　制作物の中身とデモの形式を分け、録画の有無だけで「動画主体」にならないよう整理しました。別セットを追加しても選択中の主軸を保ちます。旧名やIDから引き続き探せます。

### 全体整理時の動作の確認範囲

- ChromeとEdgeの自動操作で、全61件の表示と個別プロンプト、54本の動画再生、37件の時間操作、検索・複数選択・選択の復元を確認しました。コピーはブラウザーから渡される文面を照合しました。
- 2件ずつの組み合わせ1,830通り、11テンプレート、全61件の一括選択で生成文を検査しました。選択内容と指示の対応を確認した範囲で、各案を実際のゲームやサイトに組み込んだ評価は含みません。
- 既存の無音動画は54本、計8,490フレームを読み出して尺とフレーム数を照合しました。図鑑外の原作動画はこの検査に含みません。
- 幅320・360・390・600・768・1,024・1,320 CSS pxで全項目の配置を調べ、タッチ相当の入力、キー操作、動き軽減時の表示を代表的な操作で確認しました。自動検査はWCAGの全項目への適合を保証しません。
- 実機での指の感触、低性能端末での滑らかさ、SafariやFirefox、スクリーンリーダーでの通読、利用者がどの表現を心地よく感じるかは未検証です。導入先では入力の失敗数や読み間違いを記録し、演出を弱めた条件とも比べてください。

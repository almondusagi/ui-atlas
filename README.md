# UI Atlas

デザイン基盤、Webサイト、ゲームUIを名前とIDで探し、独自のデモと再現用プロンプトを使う図鑑。

[図鑑を開く](https://almondusagi.github.io/ui-atlas/)　・　[インクリゲームの操作と質感を試す](https://almondusagi.github.io/ui-atlas/#incremental)

- `designs.json`: AI向けの全パターン、根拠、設計ルール、使用例、参照、制約。
- `motion.js`: 独立した汎用Canvasモーションの実装。再生・時間スライダー付き。
- `incremental.js`, `incremental.css` にインクリゲームの操作デモと独自の図形・質感を収録。
- `videos/`: 各ゲームモーションの独自無音動画。外部ゲームの素材・音楽は含めない。
- `index.html`, `style.css`, `app.js`: 図鑑と検索、参考作品フィルター、プロンプトコピー。

61件（共通・Web 7、Click the Button 5、Divinity Awake 25、報酬演出・ドーパミン 6、参考動画の6体系モーション 6、インクリゲーム 12）。
報酬演出6件は動画の文字起こしと論文を参考にした、独立した視覚デモ。脳内物質の測定・効果保証ではない。
元作品で観察した内容・ソースで確認した事項・独自実装値の違いを明示する。原作の画像・音楽やコードは無断転載しない。

参考動画の6件は提供された録画から着想したオリジナルの無音スタディです。元動画・素材は公開せず、観察と独自の実装案を区別しています。

複数のデザインをチェックして、複合プロンプトを生成できる。選択は検索・絞り込み・画面移動・同じブラウザでの再読み込みをまたいで保持。制作対象と競合時の主軸を指定でき、共通基盤と個別の適用箇所を統合した指示をコピーする。

用途別テンプレートは11種類。「指に馴染むインクリゲーム」「生産ラインの最適化」「放置からの復帰と転生」も選べる。今の選択に追加するか、セットで置き換えるかを指定し、個別に調整できる。完全一致時は用途別の統合指示も付く。

## インクリゲームの操作と質感

「参考作品・テーマ」で「インクリゲーム・操作と質感」を選択。各項目に操作デモ、6秒の無音動画、試し方、公開資料へのリンク、制作プロンプトを収録。各画面の数値は実験用で、リセットや画面移動で初期状態に戻る。実ゲームのデータには接続しない。

| 試したい場面 | 操作デモ |
| --- | --- |
| 押し心地と手触り | [材質の比較](https://almondusagi.github.io/ui-atlas/#inc-press) ・ [連続採掘](https://almondusagi.github.io/ui-atlas/#inc-hold) ・ [箔押しカード](https://almondusagi.github.io/ui-atlas/#inc-foil) |
| 数字と購入 | [桁送り](https://almondusagi.github.io/ui-atlas/#inc-digits) ・ [まとめ買い](https://almondusagi.github.io/ui-atlas/#inc-bulk) ・ [在庫の境界](https://almondusagi.github.io/ui-atlas/#inc-reserve) |
| 生産と自動化 | [工程の比較](https://almondusagi.github.io/ui-atlas/#inc-flow) ・ [制作予約](https://almondusagi.github.io/ui-atlas/#inc-queue) ・ [自動運転](https://almondusagi.github.io/ui-atlas/#inc-auto) |
| 所持品と周回 | [固定の道具欄](https://almondusagi.github.io/ui-atlas/#inc-slots) ・ [放置収益](https://almondusagi.github.io/ui-atlas/#inc-offline) ・ [転生の比較](https://almondusagi.github.io/ui-atlas/#inc-prestige) |

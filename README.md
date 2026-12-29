# UI Atlas ─ UIデザイン図鑑

ゲームとWebのUIを、実際に触れるデモと無音動画で比較できます。全68件に、試し方、適用箇所、表現の例、注意点、合格条件、再現用プロンプト、出典と確認範囲を収録しています。

[図鑑を開く](https://almondusagi.github.io/ui-atlas/#catalog)　・　[Web・アプリの比較セット](https://almondusagi.github.io/ui-atlas/#sets)　・　[インクリゲーム12選](https://almondusagi.github.io/ui-atlas/#incremental)　・　[目的別の索引と出典・改訂記録](CATALOG.md)

## 画面を一つ作ってみる

たとえば、採掘ボタンを押すと素材が増え、やがて自動生産に移る画面を作る場合を考えます。

1. [材質の比較](https://almondusagi.github.io/ui-atlas/#inc-press)で金属・樹脂・ゴムを押し比べ、連打しても指の位置がずれないかを見ます。
2. [連続採掘](https://almondusagi.github.io/ui-atlas/#inc-hold)で短押し、長押し、指を外した場合の違いを確かめます。[桁送り](https://almondusagi.github.io/ui-atlas/#inc-digits)では998から1,000への繰り上がりを見ます。
3. この3件の「組み合わせに追加」を選び、「複合プロンプトを作成」を開きます。購入と自動化まで含めるなら、[指に馴染むインクリゲーム](https://almondusagi.github.io/ui-atlas/#preset-incremental)を選ぶと5件そろいます。
4. 制作対象に「縦持ちの採掘ゲームの工房画面」と入力し、主軸を決めてコピーします。制作後は、短押しが1個、長押しの解放時に余分な加算がなく、桁送り中も正しい合計に落ち着くことを確認します。

Webサイトなら[映像的なブランドサイト](https://almondusagi.github.io/ui-atlas/#preset-story)、日常的な管理画面なら[整理された実用アプリ](https://almondusagi.github.io/ui-atlas/#preset-practical)から試せます。

## 公開サイトから選んだ12セット・41案

[サイト別の調査記録と各案のリンク](SOURCES.md)から、構成、書体、アイコン、ボタン、入力、進捗、編集、立体展示などを比べられます。7件を新設し、5件は既存項目に案を加えました。

1. [比較セット一覧](https://almondusagi.github.io/ui-atlas/#sets)で「参考サイト」を選びます。たとえばShotreelを選び、[楕円を回る展示](https://almondusagi.github.io/ui-atlas/#set-web-depth-orbit)の再生を止めて「正面で止める」に切り替えると、同じ時刻で構図の違いを見られます。
2. 案を選び「制作プロンプトへ」で指示を確認します。複数のセットを組み合わせるときは1セットにつき1案を選べます。選択済みの項目で案を切り替えると、組み合わせにも反映されます。共有リンクから別の案を開いただけでは変わりません。
3. [新作の紹介ページ](https://almondusagi.github.io/ui-atlas/#preset-release)、[作品を見せるギャラリー](https://almondusagi.github.io/ui-atlas/#preset-exhibit)、[初回設定とやり直し](https://almondusagi.github.io/ui-atlas/#preset-setup)は各4件の組み合わせです。適用後に「役割を見比べる・比較案を変更する」を開けば、一部だけ別の案にできます。

## 探し方と使い分け

- 「制作の目的」は9分類です。「長押し 採掘」のように語を空白で区切ると、両方を含む項目に絞れます。IDや旧名称でも検索できます。
- 主な見せ方は操作デモ30件、時間を追うデモ37件、動画で見る例1件です。動画付きの項目は合計54件で、「デモの形式」の「動画あり（全形式）」から探せます。「制作物の主体」は作りたい画面の内容を指します。
- 時間を追うデモでは、見どころを選んで静止し、0.25倍速などで続きから再生できます。外部の作品を参考にした例も、図鑑のデモと動画は独自に制作したものです。
- テンプレートは14種類です。リンクを開くと該当するカードに移動し、押すと選択を入れ替えます。今の選択を使う場合は先に「今の選択と主軸を残して追加する」をオンにします。
- 選択した項目・比較案・主軸のIDだけをブラウザーに保存します。ブラウザーの保存機能が使えない場合、再読み込みで選択が消えます。制作対象の入力は保存しません。生成文はコピーして、普段使う制作環境で利用できます。

## インクリゲームの操作と質感

12件すべてに操作デモと6秒の無音動画があります。数値は試作用で、各デモのリセットや画面移動で初期状態に戻ります。

| 試したい場面 | 操作デモ |
| --- | --- |
| 押し心地と手触り | [材質の比較](https://almondusagi.github.io/ui-atlas/#inc-press) ・ [連続採掘](https://almondusagi.github.io/ui-atlas/#inc-hold) ・ [箔押しカード](https://almondusagi.github.io/ui-atlas/#inc-foil) |
| 数字と購入 | [桁送り](https://almondusagi.github.io/ui-atlas/#inc-digits) ・ [まとめ買い](https://almondusagi.github.io/ui-atlas/#inc-bulk) ・ [在庫の境界](https://almondusagi.github.io/ui-atlas/#inc-reserve) |
| 生産と自動化 | [工程の比較](https://almondusagi.github.io/ui-atlas/#inc-flow) ・ [制作予約](https://almondusagi.github.io/ui-atlas/#inc-queue) ・ [自動運転](https://almondusagi.github.io/ui-atlas/#inc-auto) |
| 所持品と周回 | [固定の道具欄](https://almondusagi.github.io/ui-atlas/#inc-slots) ・ [放置収益](https://almondusagi.github.io/ui-atlas/#inc-offline) ・ [転生の比較](https://almondusagi.github.io/ui-atlas/#inc-prestige) |

## データと実装

- [designs.json](designs.json) に項目を収録。`id` は詳細へのリンクと保存済みの選択に使います。`origin` は参照した内容、`limits` は確認の限界と作例との差、`test` は制作時の合格条件です。
- 比較セットでは `kit.variants` が各案の用途・動作・表現・合格条件、`kit.sources` と `kit.limits` が出典と確認範囲です。[sets.js](sets.js) と [sets.css](sets.css) で図版と操作を実装しています。
- [app.js](app.js) に検索、選択、テンプレート、プロンプト生成、Webとクリックの操作デモをまとめています。
- [motion.js](motion.js) にCanvasの描画と再生制御、[incremental.js](incremental.js) と [incremental.css](incremental.css) にインクリゲームの操作と質感、[videos/](videos/) に独自の無音動画を収録しています。
- [index.html](index.html) と [style.css](style.css) が図鑑の画面です。静的ファイルだけで動きます。ローカル確認はリポジトリのルートで `python -m http.server 8000 --bind 127.0.0.1` を実行し、[ローカルの図鑑](http://127.0.0.1:8000/) を開いてください。

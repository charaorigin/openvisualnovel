<p align="center">
  <a href="https://openvisualnovel.com/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/OVN-white.png">
      <img src="assets/OVN-black.png" width="152" alt="OpenVN">
    </picture>
  </a>
</p>

<h1 align="center">Open Visual Novel</h1>

<p align="center">
  OpenVN はブラウザーで動くオープンソースのノベルゲームエンジンです。<br>
  会話や分岐、演出をテキストで書き、ブラウザーで確認してから静的サイトとして公開できます。
</p>

<p align="center">
  <a href="https://openvisualnovel.com/docs/guide/quick-start.html"><img src="assets/readme/ja/start.svg" alt="はじめに" width="140" height="46"></a>
  <a href="https://openvisualnovel.com/examples/"><img src="assets/readme/ja/demo.svg" alt="デモ体験" width="140" height="46"></a>
  <a href="https://openvisualnovel.com/docs/"><img src="assets/readme/ja/docs.svg" alt="中国語資料" width="140" height="46"></a>
  <a href="https://openvisualnovel.com/"><img src="assets/readme/ja/website.svg" alt="公式サイト" width="140" height="46"></a>
</p>

<p align="center">
  <a href="README.md">中文</a>&ensp;<a href="README_EN.md">English</a>&ensp;<kbd>&nbsp;日本語&nbsp;</kbd>&ensp;<a href="README_KO.md">한국어</a>&ensp;<a href="README_FR.md">Français</a>
</p>

## 『灯台からの手紙』（灯塔来信）のゲーム画面

最終のフェリーが出たばかりの桟橋で、林汐が一通の手紙を差し出します。十年前、自分宛てに書いた手紙です。灯台に向かって光で合図しますか？ それとも、もう一度紙の舟に折りますか？ 画像をクリックすると拡大できます。

<table>
  <tr>
    <td width="50%" align="center"><a href="assets/examples/title.webp"><img src="assets/examples/title.webp" alt="夕暮れの灯台と赤いポストを背景にしたメニュー"></a><br>タイトル画面</td>
    <td width="50%" align="center"><a href="assets/examples/pier.webp"><img src="assets/examples/pier.webp" alt="桟橋で手紙を差し出す林汐"></a><br>桟橋での会話</td>
  </tr>
  <tr>
    <td width="50%" align="center"><a href="assets/examples/choice.webp"><img src="assets/examples/choice.webp" alt="懐中電灯で合図するか、手紙を紙の舟に折るかを選ぶ場面"></a><br>物語の分岐</td>
    <td width="50%" align="center"><a href="assets/examples/post.webp"><img src="assets/examples/post.webp" alt="阿禾と喬杉のそばに並ぶ三つの手がかりから二つを選ぶ画面"></a><br>古い郵便局の調査</td>
  </tr>
</table>

## 特徴

- **物語の分岐**　選択肢でルートを分け、プレイヤーの決断を変数に記録して、その後の台詞に反映できます。
- **演出と画面**　背景、立ち絵、トランジション、音声を組み合わせられます。セーブ・ロード、バックログ、フローチャートを標準搭載し、React と Pixi で画面やステージをカスタマイズできます。
- **組み込みと公開**　パーサーとエンジンは個別に利用できます。Builder は編集可能なプロジェクト、静的サイト、単一 HTML プレイヤー、Electron デスクトップアプリ、Android アプリの書き出しに対応しています。

## クイックスタート

[Node.js 24 LTS](https://nodejs.org/) を推奨します。初回のみ、npm で OpenVN CLI をグローバルにインストールします。

```sh
npm install -g @charaorigin/openvn
```

`my-story` にプロジェクトを作成し、依存パッケージをインストールしてプレビューを起動します。

```sh
openvn init my-story
cd my-story
openvn install
openvn dev
```

現在のディレクトリが空なら、最初の 2 行を `openvn init .` に置き換えられます。

ターミナルに表示された URL を開き、「开始游戏」（ゲーム開始）を選ぶと、中国語のサンプルを遊べます。作品の設定とプロジェクトごとに固有のセーブキーは `public/game/config.txt` にあります。

画面を見ながら制作する場合は、[CharaStudio](https://charastudio.net/) で OpenVN プロジェクトを作成・編集できます。

## 分岐のあるシーンを書いてみる

桟橋で返事をする場面を短くした例です。背景と立ち絵にはサンプルの素材を使います。新しいプロジェクトの `public/game/scene/start.txt` をバックアップしてから、内容を次のスクリプトに置き換えて UTF-8 で保存します。ページが自動で再読み込みされたら、最初からゲームを始めます。

```openvn
changeBg:pier.webp -next;
changeFigure:lin.webp -id=lin -next;
林汐:灯台に明かりがついたよ。どうやって返事する？;
setVar:flashes=0;
choose:懐中電灯を3回点滅させる:flash|手紙を紙の舟に折る:fold -label=どうやって返事する？;
label:flash;
setVar:flashes=3;
jumpLabel:reply;
label:fold;
:紙の舟が潮に乗って灯台へ流れていく。;
label:reply;
:対岸からも光が{flashes}回返ってきた。 -when=flashes>0;
林汐:さあ、郵便局の戸締まりに行こう。;
end;
```

懐中電灯を選ぶと対岸からも **3 回** 光が返ってきます。紙の舟を選ぶと舟が流れていきます。どちらのルートも、最後は林汐が郵便局の戸締まりに誘う場面に合流します。

<details>
<summary><strong>スクリプトの読み方とコマンド一覧</strong></summary>

基本形は `コマンド:内容 -引数=値 -フラグ;` です。論理行ごとに命令を一つ書き、区切りには半角記号を使います。コマンドは大文字と小文字を区別します。エスケープされていない最初の `;` 以降はコメントです。本文中のセミコロンは `\;` と書きます。

| 用途 | 書き方と動作 |
| --- | --- |
| [台詞と地の文](https://openvisualnovel.com/docs/script/say.html) | `林汐:行こう。;` は名前を表示し、`:日が暮れた。;` は名前を消します。コロンを省くと前の話者を引き継ぎます。 |
| [背景](https://openvisualnovel.com/docs/script/changeBg.html)と[立ち絵](https://openvisualnovel.com/docs/script/changeFigure.html) | `changeBg` は `background/`、`changeFigure` は `figure/` から画像を読み込みます。`-id=lin` は立ち絵のレイヤー名です。`-next` で次の行とまとめて演出します。 |
| [選択肢](https://openvisualnovel.com/docs/script/choose.html)と[ジャンプ](https://openvisualnovel.com/docs/script/jumpLabel.html) | `choose` の `選択肢:移動先` を縦棒で区切り、`-label` で質問を指定します。`label` が移動先の目印です。`jumpLabel:reply;` で紙の舟のルートを飛ばします。 |
| [変数](https://openvisualnovel.com/docs/script/setVar.html)と[条件](https://openvisualnovel.com/docs/script/syntax.html) | `setVar` で回数を記録し、`{flashes}` で文中に表示します。`-when=flashes>0` を付けた行は光で合図したときだけ表示されます。 |
| [シーンの切り替え](https://openvisualnovel.com/docs/script/scenes.html) | `changeScene:post.txt;` で郵便局へ移動します。元のシーンに戻る場合は `callScene` と `return;` を使います。`end;` で物語全体が終了します。 |

[最初のレッスン](https://openvisualnovel.com/docs/script/first-story.html)では名前の入力と所持金による分岐を試せます。演出については [BGM](https://openvisualnovel.com/docs/script/bgm.html)、[効果音](https://openvisualnovel.com/docs/script/playEffect.html)、[トランジション](https://openvisualnovel.com/docs/script/setTransition.html)をご覧ください。

</details>

## 確認とビルド

<kbd>Ctrl</kbd> + <kbd>C</kbd> で開発サーバーを止め、作品のディレクトリで次のコマンドを実行します。

```sh
openvn doctor
openvn inspect
openvn build
openvn preview
```

両方のルートを確認し、`dist/` 全体を HTTPS 対応の静的サイトに配置します。他のプラットフォームへの出力は [CLI の書き出しガイド](https://openvisualnovel.com/docs/builder/README.html)をご覧ください。

## 開発と貢献

OpenVN は開発初期の段階です。不具合の報告、ドキュメントの改善、コードの貢献を歓迎します。

| 目的 | 関連資料 |
| --- | --- |
| **制作と公開** | [スクリプト入門](https://openvisualnovel.com/docs/script/README.html) · [公開手順](https://openvisualnovel.com/docs/guide/release.html) |
| **エンジンの組み込み** | [パーサー](https://openvisualnovel.com/docs/parser/README.html) · [Engine API](https://openvisualnovel.com/docs/engine/README.html) |
| **プレイヤーのカスタマイズ** | [画面開発](https://openvisualnovel.com/docs/guide/development.html) · [プレイヤーテンプレート](https://openvisualnovel.com/docs/openvn/README.html) · [React コンポーネント](https://openvisualnovel.com/docs/react/README.html) · [DOM コンポーネント](https://openvisualnovel.com/docs/ui/README.html) |
| **開発への参加** | [貢献ガイド](CONTRIBUTING.md) · [変更履歴](CHANGELOG.md) |

## 謝辞

[WebGAL](https://github.com/OpenWebGAL/WebGAL) の原作者と貢献者の皆さまに心より感謝します。台詞、演出、分岐をシンプルなテキストで組み合わせる同プロジェクトの手法は、OpenVN のスクリプト構文と演出設計の着想の源になりました。

## スポンサー

OpenVN をご支援くださるスポンサーの皆さまに感謝します。

| スポンサー | サービス |
| --- | --- |
| [**CharaGateway**](https://charagateway.com/) | 大規模言語モデルや画像、動画、音声、3D 素材の生成サービスを利用できる API を開発者に提供しています。 |
| [**CharaStudio**](https://charastudio.net/) | キャラクターの設計、物語の構成、小説の執筆、漫画のネーム制作を支援する AI 創作プラットフォームです。 |

## ライセンス

エンジンは [MPL-2.0](LICENSE) で公開しています。ビルドを配布する際は、変更分を含む対応バージョンの MPL 対象ソースコードの入手方法を明記してください。著作権表示を保持し、フォント、素材、外部コンポーネントのライセンスは個別に確認してください。

<p align="center">
  <a href="#open-visual-novel">↑ 先頭に戻る</a>
</p>

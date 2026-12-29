# comment-patterns

わんコメのコメントオプション全93パターン（リスナーアイコン・文字数（YouTube 上限 200 文字）のバリエーション、モデレーション状態、翻訳、YouTube の各コメント種別・ハンドル・元のユーザー情報・読み上げテキスト・ジュエルギフトを含む）を、既定テーマ (basic) の CSS で確認するプラグイン。

## 起動と確認

わんコメを起動すると、プラグイン UI がローカルで配信される。

- UI: `http://localhost:11180/plugins/com.example.my-onecomme-plugins.comment-patterns/`
- ボタンなし全パターン表示: `http://localhost:11180/plugins/com.example.my-onecomme-plugins.comment-patterns/patterns.html`
- プラットフォーム別 (ボタンなし): `patterns-youtube.html`, `patterns-twitch.html`, `patterns-twicas.html`, `patterns-niconama.html`, `patterns-showroom.html`, `patterns-mirrativ.html`, `patterns-mixch.html`, `patterns-bilibili.html`, `patterns-tiktok.html`
- REST API: `http://localhost:11180/api/plugins/com.example.my-onecomme-plugins.comment-patterns`

## OBS に追加するテーマ

OBS のブラウザソースに追加するのは、わんコメ標準の **`basic` テンプレート（既定テーマ）**。

- わんコメのテンプレート一覧から `basic` を OBS へドラッグする
- またはブラウザソースの URL に `http://localhost:11180/templates/preset/basic/index.html` を指定する

このプラグインの画面はプレビュー用で、実際のテンプレート実行（OneSDK 接続・キュー・描画）は `basic` テンプレートが担当する。プラグイン画面の「既定テーマ (basic) を開く」からも開ける。

## 使い方

- 「プラットフォーム」で表示するパターンのプラットフォームを選ぶ（既定は YouTube のみ）
- 各カードの「送信」で、そのパターンのコメントをわんコメへ送る（既定テーマの配信画面で表示確認できる）
- 「全部送信」で選択中プラットフォームのパターンをまとめて送る
- 「JSON」で送信ペイロードを確認する
- 「自動モード」を有効にすると、選択中プラットフォームのパターンを毎秒 N 件（既定 3 件、1〜20）を基準に、ランダムな ms 間隔で順番に送り続ける（設定は保存される）
- 「デバッグ」で受信コメント・送信結果のログ、送信先の枠、カスタム JSON 送信を操作する
- 保留コメント（`autoModerated`）は OneComme の設定「保留コメントを表示」に従って表示される。非表示コメント（`commentVisible: false`）は既定テーマでは表示されない
- 削除・クリアされたコメントは既定テンプレートの `deleted` / `clear` 処理で一覧から消える（`verify` で確認する）

## API

| メソッド | クエリ                     | 内容                                                                  |
| -------- | -------------------------- | --------------------------------------------------------------------- |
| GET      | `?action=patterns`         | 全パターン一覧（platform 付き）                                       |
| GET      | `?action=state`            | 設定・送信先の枠・API の疎通状態                                      |
| GET      | `?action=debug`            | デバッグログ                                                          |
| DELETE   | `?action=debug`            | デバッグログを消す                                                    |
| PUT      | `?action=service`          | 送信先の枠を保存 (`{"serviceId":"..."}`)                              |
| PUT      | `?action=platform`         | プラットフォームを選択 (`{"platform":"youtube"}`)                     |
| PUT      | `?action=auto`             | 自動モードと毎秒件数を設定 (`{"enabled":true,"commentsPerSecond":5}`) |
| POST     | `?action=send`             | パターンを送信 (`{"ids":["normal"]}`、省略時は選択中プラットフォーム) |
| POST     | `?action=send-custom`      | 任意のコメントを送信 (`{"comment":{...}}`)                            |
| GET      | `?action=llm`              | LLM 設定・モデル・サーバーの状態                                      |
| PUT      | `?action=llm`              | LLM テキストの有効化とエンドポイント保存                              |
| POST     | `?action=llm-download`     | ローカル LLM モデルをダウンロード                                     |
| POST     | `?action=llm-server-start` | ローカル LLM サーバーを起動                                           |
| POST     | `?action=llm-server-stop`  | ローカル LLM サーバーを停止                                           |

## 任意のローカル LLM テキスト生成

既定では無効。有効にすると、繰り返しコメントの本文をローカルの超軽量モデル
`Qwen2.5-0.5B-Instruct (Q4_K_M, Apache-2.0)` から生成する。日本語を基本に、たまに英語・韓国語・スペイン語を混ぜる。

プラグイン設定画面のデバッグ欄「LLM テキスト (任意)」から、モデルのダウンロードとサーバーの起動・停止を操作できる。

- 「モデルをダウンロード」: 未取得ならモデルをダウンロードする（進捗表示あり）
- 「サーバーを起動」 / 「サーバーを停止」: ローカルの `llama-server` を起動・停止する
- 「LLM を使う」: テキスト生成の有効・無効を切り替える（既定はオフ）

CLI からも同じ操作ができる:

```sh
bun run --filter '@my-onecomme-plugins/comment-patterns' model:setup
bun run --filter '@my-onecomme-plugins/comment-patterns' model:serve
```

- モデル: `~/Library/Application Support/OneComme/models/comment-patterns/qwen2.5-0.5b-instruct-q4_k_m.gguf`
- エンドポイント: `http://127.0.0.1:11435` (OpenAI 互換)

## 開発

```sh
bun run --filter '@my-onecomme-plugins/comment-patterns' tsc
bun run --filter '@my-onecomme-plugins/comment-patterns' build
bun run --filter '@my-onecomme-plugins/comment-patterns' verify
```

`build` は `dist/comment-patterns/` を作り、`~/Library/Application Support/OneComme/plugins/comment-patterns/` へコピーする。
`verify` はわんコメ起動中に全パターンを送信し、`basic` テンプレートの実際の描画を Playwright で確認する。
`plugin.js` を更新したら、わんコメでプラグインを無効→有効にするか再起動する。

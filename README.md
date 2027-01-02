# MIRAI RPG

2D見下ろし型の探索・会話・推理・周回型メタホラーゲーム。企画の詳細は [`docs/`](./docs) を参照。

## 開発環境

- [Node.js](https://nodejs.org/) 18以上推奨
- [Phaser 3](https://phaser.io/) — ゲームエンジン
- [Vite](https://vite.dev/) — 開発サーバー・ビルドツール
- [TypeScript](https://www.typescriptlang.org/) — 実装言語

## セットアップ

依存パッケージをインストールする。

```bash
npm install
```

## 開発サーバーの起動

```bash
npm run dev
```

起動後、ブラウザが自動で開き `http://localhost:5173/` にアクセスできる（自動で開かない場合は手動でアクセス）。コードを編集すると自動でリロードされる。

終了するには、ターミナルで `Ctrl + C` を押す。

## 途中から始める
開発サーバーのURLに `?debugState=<名前>` を付けると、その場面から始められる。記憶や進行状況も、実際に遊んで来たのと同じ状態になる。
```
http://localhost:5173/?debugState=chapter3_free
```
| 名前 | 始まる場面 |
|---|---|
| `chapter1_start` | ゲームを始めてオープニングを見終え、ミライの部屋で目覚めたところ |
| `chapter2_start` | チャプター1の終わりにタイムマシンで戻り、チャプター2の朝に目覚めたところ |
| `chapter3_start` | チャプター3の自由行動の始まり。鍵マークの記憶を見るまで動けない |
| `chapter3_free` | チャプター3で、鍵マークの記憶を見て動けるようになったところ |
| `chapter3_first_shadow_done` | サエの依頼を受け、最初の影のことをナオキに伝え終えたところ |
| `chapter3_garbled_speech` | セーブを重ね、研究員の台詞が一部聞き取れなくなっているところ |
| `chapter3_world_collapsed` | さらにセーブを重ね、世界崩壊したところ |
| `chapter3_before_full_share` | 研究員から聞く必須の記憶2つを集め、初めて朝に戻ったところ。会議で3つとも共有すると、チャプター4の最初の会議に続く |
| `chapter4_start` | チャプター4の最初の会議を終え、ヒカリと裏付け探しを始めるところ |
| `chapter4_note_found` | 博士の旧研究室で、博士のメモを見つけたところ |
| `chapter4_log_found` | 開発室で初号機の記録を見つけたところ |
| `chapter4_first_rewind` | チャプター4で初めて朝に戻ったところ。記憶が破損し、案内が出る |
| `chapter4_before_full_share` | チャプター4の必須の記憶を3つとも集めて朝に戻ったところ。会議で共有すると、体験版の終わりになる |

- 名前を間違えると、ブラウザのコンソールに使える名前の一覧が出て、タイトル画面から始まる。
- 中身は `src/systems/debugStates.ts` の `DEBUG_STATES`。場面を足すときは、ここにプリセットを足し、この表にも1行足す（決まりは [docs/testing.md](docs/testing.md) 5章）。
- URLに `?timeOfDay=evening` も付けると、夕方の見た目で始まる。
## テスト
テストの決まりは [docs/testing.md](docs/testing.md) にまとめている。
```bash
npm run check   # 型チェック・単体テスト・ビルド
npm run e2e     # チャプターごとの通しのテストを実際のブラウザで流す（インストール済みのChromeを使う。push前に自動で回る）
```

## ビルド

本番用の静的ファイルを `dist/` に出力する。

```bash
npm run build
```

ビルド結果をローカルで確認する場合は以下を実行する。

```bash
npm run preview
```

`dist/` の内容は、そのまま itch.io などへアップロードできる。

## ディレクトリ構成

```
mirai-rpg/
├── docs/              企画・仕様ドキュメント
│   ├── concept.md         コンセプト・体験
│   ├── world.md           世界観・技術史
│   ├── characters.md      登場人物
│   ├── story.md           物語進行・エンディング
│   ├── mechanics.md       セーブ・ロード・周回システム
│   ├── enemies.md         敵の設定
│   ├── scenario/          周回ごとの台本
│   └── open-questions.md  未決定事項
├── src/               Phaserのゲームコード
│   ├── main.ts             エントリーポイント
│   └── scenes/             シーン
├── public/assets/     画像・音声・マップ素材
└── index.html         Viteのエントリーパース
```

## 開発ルール

AIエージェントへの開発ルールは [`AGENTS.md`](./AGENTS.md) を参照。

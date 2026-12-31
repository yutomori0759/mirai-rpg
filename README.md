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
途中の状態から始めるときは、URLに `?debugState=<名前>` を付ける（例：`http://localhost:5173/?debugState=chapter3_free`）。使える名前と中身は `src/systems/debugStates.ts` の `DEBUG_STATES`。フェーズだけを変えるときは `?debugPhase=<フェーズ>`。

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

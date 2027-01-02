# テストの決まり

このゲームのテストの置き場所・書き方・回し方。AIエージェントも人も、コードを変えたらここに沿って確かめる。

## 1. 方針

- テストは「仕様の決まりごと」を1つずつ確かめる。表やデータの中身を写しただけのテストは作らない（データを変えるたびに直すだけになり、何も守らない）。
  - 良い例：「移動を止めるフェーズでは、目的欄の代わりに操作の案内を出す」を全フェーズについて確かめる。
  - 悪い例：「chapter1_morningの目的は『共有スペースに行って、みんなに挨拶しよう』」。
- ユーザーが見つけた不具合・例外は、直したら必ずテストに残す。同じ不具合を二度出さないため。
- テスト名は日本語で、「〜のとき、〜になる」の形で決まりごとを書く。テスト名を読めば仕様が分かるようにする。
- 難易度の値（歪曲波の境目、影の数、セーブ回数の段階など）は、テストに数字で書かず`src/systems/gameBalance.ts`の定数を使う。境目は「定数より1少ない」「定数ちょうど」で確かめる。テスト名にも数字を入れず、「タイムマシンを起動できる量に達したとき」のように決まりで書く。値を調整してもテストを直さずに済むようにするため。
- 値そのものではなく値どうしの関係が仕様になっているもの（例：影が増える量はタイムマシンを起動できる量より少ない）は、`gameBalance.test.ts`で確かめる。値を調整して流れが成り立たなくなったときに気づける。

## 2. テストの層

| 層 | 置き場所 | 道具 | 確かめるもの | 時間 |
|---|---|---|---|---|
| 単体 | `src/**/tests/*.test.ts` | Vitest（Node） | Phaserに依存しないロジック（`systems/`・`phase/`・`events/`のデータ）。進行の条件、セーブ・ロード、記憶、目的、例外パターン | 数秒 |
| 台詞の決まり | `src/systems/tests/dialogueRules.test.ts` | Vitest | ゲーム内の全台詞をソースから読み、口調・用語・数値の書き方を確かめる（`.kiro/steering/scenario-and-design.md`の決まり） | 数秒 |
| 通し | `e2e/chapterN.spec.ts`（チャプターごとに1ファイル） | Playwright（インストール済みのChrome） | 実際のブラウザで、チャプターの流れを最初から最後まで流す。部屋の切り替え、メニュー操作、会話の送り、自動の演出 | 数分（チャプターが増えるほど長くなる） |

単体テストはPhaserのシーンを起動しない。`src/systems/tests/testScene.ts`の`createTestScene()`が、registryと`scene.key`だけを持つ偽のシーンを作る。シーンが必要な処理（歩く演出、画面の描画）は通しのテストで確かめる。

## 3. どこにテストを足すか

| 変えたもの | 足す場所 |
|---|---|
| 進行の条件・判定（`systems/chapter3Progress.ts`・`systems/chapter4Progress.ts`など） | その機能の単体テスト（例：`chapter3Progress.test.ts`・`chapter4Progress.test.ts`） |
| 進行状況の記録（`progressKeys.ts`） | 宣言を書くだけでよい（`progress.test.ts`が宣言どおりか確かめる）。`onRewind`が関数のものだけ、その決まりを`progress.test.ts`に足す |
| ユーザーが見つけた例外・不具合 | チャプター3なら`chapter3Exceptions.test.ts`。それ以外は機能ごとの単体テスト。画面の操作でしか起きないものは通しのテスト |
| 台詞・口調・用語の決まり | `dialogueRules.test.ts`に決まりとして足す（個々の台詞の文面はテストしない） |
| 記憶の配置 | `memory.test.ts`の「記憶の配置の決まり」 |
| メニューの記憶の一覧の見せ方 | `archive.test.ts` |
| 新しいイベント・新しいチャプターの流れ | `e2e/`の通しのテスト。章ごとに1ファイル（`chapter4.spec.ts`など） |
| 扉・部屋の移動・ダッシュ | `e2e/rooms.spec.ts`（全部の扉を歩いて通る、鍵のかかった扉、部屋をまたぐダッシュ） |
| 見た目（配置・色・アイコン） | テストにしない。ヘッドレスChromeで画面を撮って確かめ、`.verify-tmp/`に保存して見る（確認が済んだら消す） |

## 4. 単体テストのファイル

| ファイル | 中身 |
|---|---|
| `systems/tests/chapter3Progress.test.ts` | チャプター3の進行：キャプチャの回数、世界崩壊、ヒント、ナオキと話す条件、タイムマシン、共有した数による配置 |
| `systems/tests/chapter4Progress.test.ts` | チャプター4の進行：旧研究室の謎解き、ヒカリのヒントの段階、朝に戻る補助、最初の記憶の破損、目的欄 |
| `systems/tests/idleWave.test.ts` | 自由行動中の放置による歪曲波の増加 |
| `systems/tests/hints.test.ts` | 段階つきのヒント（進み具合で手順を選び、同じ手順の間は1段ずつ進む） |
| `systems/tests/chapter3Exceptions.test.ts` | チャプター3の例外：最初の影、移動ロック、セーブのない状態、サエの依頼、世界崩壊中の会話、目的の段階、タイムマシンのヒント |
| `systems/tests/dialogueRules.test.ts` | 台詞の決まり |
| `systems/tests/memory.test.ts` | 記憶の解放・既読・破損と、配置の決まり |
| `systems/tests/archive.test.ts` | メニューの記憶の一覧（未解放の枠、表示する条件、既読） |
| `systems/tests/progress.test.ts` | 進行状況の記録が宣言どおりにセーブ・ロード・巻き戻しされるか、キーを直接書いていないか |
| `systems/tests/debugStates.test.ts` | 途中の状態のプリセットで、そのプリセットの決まり（動けるか、崩壊しているか等）が成り立つか |
| `systems/tests/saveData.test.ts` | セーブ・ロードで戻るもの、世界崩壊の回数に数えないセーブ |
| `systems/tests/breakdown.test.ts` | セーブ回数による崩れの段階 |
| `systems/tests/notifications.test.ts` | 通知の順番、目的のトースト |
| `systems/tests/dialogue.test.ts` | 会話の進行、選択肢、立ち絵、説明の行 |
| `systems/tests/dialogueGarble.test.ts` | 世界崩壊の手前の文字化け |
| `systems/tests/enemies.test.ts` | 影の数・出現・移動 |
| `systems/tests/eventWalk.test.ts` | 自動で歩く経路（すれ違い、曲がる回数） |
| `systems/tests/mapLinks.test.ts`・`interaction.test.ts` | 部屋のつながりと配置データ |
| `systems/tests/distortionWave.test.ts`・`npcVisits.test.ts` | 歪曲波、話しかけた回数 |
| `systems/tests/gameBalance.test.ts` | 難易度の値どうしの関係（調整しても流れが成り立つか） |
| `phase/tests/gamePhase.test.ts` | 進行フェーズの決まり（移動ロック、表示、影の出現、日付、鍵のかかった扉） |
| `phase/tests/characterPresence.test.ts` | フェーズごとの研究員の居場所 |
| `phase/tests/examineMessages.test.ts` | 調べたときの文の切り替え |

## 5. 通しのテストの書き方

- 各テストは、`startFrom(page, "<プリセット>")`で途中の状態のプリセットから始める（URLの`?debugState=`。`src/systems/debugStates.ts`）。記憶・進行状況も含めて、実際に遊んで来たのと同じ状態を作る。テスト同士は状態を共有しない（並べて流すため）。
- 始めたい場面のプリセットがなければ、プリセットを足す。足したら、`README.md`「途中から始める」の表にも1行足す。フェーズだけを書き換えて始める仕組みは作らない（記憶や進行状況が実際には起きない組み合わせになるため）。
- プリセットは、実際の進行と同じ関数を呼んで作る。チャプターの始まりのプリセット（`chapter2_start`・`chapter3_start`）は、前のチャプターの通しのテストの最後に`expectSameProgressAsDebugState`で、実際に遊んで来た状態と記憶・進行状況が同じかを比べる。プリセットを足したら、`debugStates.test.ts`に「そのプリセットで成り立つ決まり」を足す（どのプリセットでも部屋に立てることは`e2e/debugStates.spec.ts`が確かめる）。
- 部品は`e2e/helpers.ts`にまとめている。新しい操作が必要になったら、テストに直接書かずにここへ足す。

| 部品 | 使い方 |
|---|---|
| `state(page)` | 今のシーン・フェーズ・位置・会話・移動ロック・歪曲波・セーブの回数などを読む |
| `readDialogues(page)` | 会話を最後まで送り、読んだ台詞を返す |
| `waitForPhase(page, phase)` | そのフェーズになるまで会話を送りながら待つ |
| `enterRoom(page, map, from)` | 扉から入ったときと同じ位置で部屋を始める。扉を歩いて通ること自体は`rooms.spec.ts`で確かめているので、ほかのテストではこれを使う |
| `talkTo(page, name)` | NPCの隣に立って話しかけ、会話を最後まで読む |
| `stepOnce(page, key)` | 1マス歩く。位置が変わるまで押し続け、歩けなければ失敗にする（`talkTo`の後はNPCの方を向いているので、その方向には歩けない） |
| `saveFromMenu(page)`・`openMenuItem(page, label)` | メニューからセーブする・項目を選ぶ |
| `expectSameProgressAsDebugState(page, name)` | 今の記憶・進行状況が、プリセットから始めたときと同じかを比べる（歪曲波・セーブの回数・位置は比べない） |
| `setDistortionWave`・`setRegistry` | 条件を満たした状態を作る（歩いて溜める代わり） |

- ゲームの状態は、開発サーバーのときだけ出している`window.game`から読む（`src/main.ts`）。
- 期待する台詞の完全一致は、流れの要所（気づきの独り言、報告の決め台詞など）だけにする。全部の台詞を写すと、台詞を直すたびにテストを直すことになる。
- 決まった時間だけ待つ書き方は避け、`waitForPhase`・`waitForScene`・`readDialogues`で状態が変わるのを待つ。
- 白フラッシュや暗転を挟む場面（タイムマシン、場面転換）は、フェーズがすぐには変わらない。間のフェーズ（例：`chapter3_loop_return`）を先に待ってから、次のフェーズを待つ。
- 通しのテストは1回通ればよい。たまに落ちるテストに気づいたら、そのときに待ち方を直す。
- 確率で起きること（影の出現）は、`Math.random`をその場だけ差し替えて起こす。終わったら元に戻す。差し替えたまま部屋を移ると、Phaserが文字を作れなくなってゲームが止まるので、部屋を移る前に必ず戻す。

## 6. 回し方

| コマンド | 中身 |
|---|---|
| `npm test` | 単体テスト |
| `npm run typecheck` | 型チェック（ゲーム本体と`e2e/`） |
| `npm run check` | 型チェック・単体テスト・ビルドをまとめて |
| `npm run e2e` | 通しのテスト。開発サーバー（ポート5199）を自動で立ち上げる。立ち上がっていればそれを使う |

作業を終える前の確認：

1. `npm run check`は毎回。
2. 進行・台詞・メニュー・部屋の移動に触れたら`npm run e2e`も回す。台詞を変えて通しのテストが落ちたら、期待する台詞を新しい台本に合わせて直す。
3. 見た目を変えたら画面を撮って確かめる。

push前には、`.githooks/pre-push`が`npm run check`と`npm run e2e`を自動で回し、落ちたらpushを止める。コミットのたびには回さない（通しのテストは数分かかるため）。pushするコミットの変更が文書（`docs/`配下、`.kiro/`配下、`*.md`）だけのときは、テストを飛ばす。フックは`npm install`のときに`prepare`スクリプトが有効にする（`git config core.hooksPath .githooks`）。急ぎで飛ばすときだけ`git push --no-verify`を使う。

通しのテストが落ちたときは、`test-results/`のスクリーンショットと`error-context.md`を見る。開発サーバーを手で立ち上げている状態でファイルを書き換えると、自動の再読み込みで古いコードが混ざることがある。おかしいときはサーバーを止めてから回し直す。

## 7. まだテストしていないもの

- チャプター1の朝の自由行動で調べられる物、北廊下の逃走の手動操作。
- 見た目（メニューの配置、立ち絵、画面の崩れの演出）。
- チャプター4以降（未実装）。

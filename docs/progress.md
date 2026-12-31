# 進行状況の記録

ゲームの進み具合は、Phaserの`registry`にキーと値で持つ。この文書は、その記録の足し方と、セーブ・ロード・完全巻き戻しでの扱いを決める。

## 1. 記録の宣言

進行状況の記録は、すべて`src/systems/progressKeys.ts`の`PROGRESS_RULES`に宣言する。キーの文字列（`"chapter3:..."`など）をほかのファイルに直接書かず、`PROGRESS_KEYS.名前`で参照する。

記録ごとに、次の2つを決める。

| 項目 | 値 | 意味 |
|---|---|---|
| `saved` | `true` | セーブに含める。ロードするとセーブ時点の値に戻る |
| | `false` | セーブに含めない。ロードしても今の値のまま |
| `onRewind` | `"keep"` | 完全巻き戻しで朝に戻っても残す（ミライの経験） |
| | `"reset"` | 朝に戻ったら`initial`に戻す（その周だけの出来事） |
| | 関数 | 今の値から、朝に戻った後の値を決める（例：最初の影は報告し終えていれば残し、途中なら最初からやり直す） |

よく使う組み合わせには短い書き方がある。

| 書き方 | `saved` | `onRewind` | 使う場面 |
|---|---|---|---|
| `remembered(key)` | `true` | `keep` | ミライが覚えている経験 |
| `thisLoop(key, initial)` | `true` | `reset` | その周だけの出来事 |
| `transient(key)` | `false` | `keep` | 演出の途中経過など、その場だけの印 |

## 2. 処理する場所

- セーブ・ロード：`src/systems/saveData.ts`が`SAVED_PROGRESS_KEYS`の記録を保存し、ロードで戻す。
- 完全巻き戻し：`src/systems/rewind.ts`の`rewindWorldToMorning`が`applyProgressRewind`を呼び、宣言どおりに残す・戻す。画面の演出は`BaseGameplayScene.rewindTime`。

## 3. ここに書かないもの

次は、それぞれの仕組みが自分で保存・巻き戻しを扱う。

- 歪曲波（`distortionWave.ts`）
- 1周のセーブ回数（`saveData.ts`）
- 周回番号（`loopNo`）
- 進行フェーズ（`phase/gamePhase.ts`）
- 記憶の解放・既読・破損（`memory.ts`）
- 研究員と話した回数（`npcVisits.ts`）
- 時間帯（`phase/timeOfDay.ts`）

## 4. 例外の決まり

- 世界崩壊の累積回数（`worldCollapseCount`）は`saved: false`。ロードしても戻さない（`docs/mechanics.md`）。
- 自動で進む演出の間はセーブできないので、演出の途中経過は`saved: false`でよい。

## 5. テスト

`src/systems/tests/progress.test.ts`が、宣言どおりに動くことを確かめる。記録を足すときは宣言を書くだけでよく、このテストは直さない。決まりが関数のもの（`onRewind`が関数）を足したときだけ、その決まりのテストを足す。

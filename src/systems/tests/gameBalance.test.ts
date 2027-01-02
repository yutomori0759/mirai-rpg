import { describe, expect, it } from "vitest";
import {
  CAPTURE_BREAKDOWN_STAGE_COUNTS,
  CAPTURES_UNTIL_MIRAI_NOTICES,
  DASH_MOVE_DURATION_MS,
  ENEMY_COUNT_WAVE_THRESHOLDS,
  ENEMY_MOVE_SPEED_PX_PER_SEC,
  FIRST_UNIT_DEFLECTION_WAVE,
  METEOR_FULL_AVOIDANCE_WAVE,
  FIRST_SHADOW_WAVE_THRESHOLD,
  MOVE_DURATION_MS,
  REWIND_SUGGEST_WAVE_THRESHOLD,
  SAE_TALK_WAVE_THRESHOLD,
  SHADOW_COUNT_FOR_NAOKI_NOTICE,
  TIME_MACHINE_WAVE_THRESHOLD,
  WAVE_INCREMENT_FOR_IDLE_EXPERIMENT,
  WAVE_INCREMENT_PER_LOAD,
  WAVE_INCREMENT_PER_SAVE,
} from "../gameBalance";
import { TILE_SIZE_PX } from "../../scenes/roomLayouts";
// 値を調整しても、チャプターの流れが成り立つための関係（docs/scenario/chapter3.md）。値そのものは確かめない。
describe("難易度の値どうしの関係", () => {
  it("チャプター3の必須の記憶は、サエ → 最初の影 → ナオキ → タイムマシンの順に、朝に戻る前に揃えられる", () => {
    expect(FIRST_SHADOW_WAVE_THRESHOLD).toBeLessThanOrEqual(SAE_TALK_WAVE_THRESHOLD);
    const naokiWave = ENEMY_COUNT_WAVE_THRESHOLDS[SHADOW_COUNT_FOR_NAOKI_NOTICE - 1];
    expect(naokiWave).toBeGreaterThan(SAE_TALK_WAVE_THRESHOLD);
    expect(naokiWave).toBeLessThan(TIME_MACHINE_WAVE_THRESHOLD);
  });
  it("最初の影の後に自然に出る影は、最初の影と同じ量から1体で始まる", () => {
    expect(ENEMY_COUNT_WAVE_THRESHOLDS[0]).toBe(FIRST_SHADOW_WAVE_THRESHOLD);
  });
  it("影の数が増える境目は小さい順に並ぶ", () => {
    expect([...ENEMY_COUNT_WAVE_THRESHOLDS].sort((a, b) => a - b)).toEqual(ENEMY_COUNT_WAVE_THRESHOLDS);
  });
  it("セーブ回数の段階は違和感 → さらに崩れる → 世界崩壊の順で、気づきは違和感より先に来る", () => {
    const [uneasy, garbled, collapse] = CAPTURE_BREAKDOWN_STAGE_COUNTS;
    expect(uneasy).toBeLessThan(garbled);
    expect(garbled).toBeLessThan(collapse);
    expect(CAPTURES_UNTIL_MIRAI_NOTICES).toBeLessThan(uneasy);
  });
  it("ロードはセーブより軽い負荷にする", () => {
    expect(WAVE_INCREMENT_PER_LOAD).toBeLessThan(WAVE_INCREMENT_PER_SAVE);
  });
  it("影はミライより遅く、ダッシュは歩きより速い（docs/enemies.md）", () => {
    expect(DASH_MOVE_DURATION_MS).toBeLessThan(MOVE_DURATION_MS);
    expect(ENEMY_MOVE_SPEED_PX_PER_SEC).toBeLessThan((TILE_SIZE_PX * 1000) / MOVE_DURATION_MS);
  });
  it("チャプター4のぐうたら実験の後は、まだ影が出る量に届かない", () => {
    expect(WAVE_INCREMENT_FOR_IDLE_EXPERIMENT).toBeLessThan(ENEMY_COUNT_WAVE_THRESHOLDS[0]);
  });
  it("チャプター4でヒカリが朝に戻ることを勧めるのは、タイムマシンを動かせるようになってから", () => {
    expect(REWIND_SUGGEST_WAVE_THRESHOLD).toBeGreaterThanOrEqual(TIME_MACHINE_WAVE_THRESHOLD);
  });
  it("2441年で隕石を完全に退ける量は、初号機が得た量より多く、影が出る量には届かない", () => {
    expect(METEOR_FULL_AVOIDANCE_WAVE).toBeGreaterThan(FIRST_UNIT_DEFLECTION_WAVE);
    expect(METEOR_FULL_AVOIDANCE_WAVE).toBeLessThan(ENEMY_COUNT_WAVE_THRESHOLDS[0]);
  });
});

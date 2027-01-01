import { expect, type Page } from "@playwright/test";
import type { DebugStateName } from "../src/systems/debugStates";
import { SAVED_PROGRESS_KEYS } from "../src/systems/progressKeys";

// ゲームの中身（Phaserのシーン・registry）を読むための窓口。main.tsが開発サーバーのときだけwindow.gameを出している。
export type GameState = {
  sceneKey: string;
  phase: string;
  gridX: number;
  gridY: number;
  dialogue: string | null;
  isControlLocked: boolean;
  isMenuOpen: boolean;
  isGameOver: boolean;
  distortionWave: number;
  savesThisLoop: number;
  hasSave: boolean;
  loopNo: number;
};

export async function startAt(page: Page, phase: string): Promise<void> {
  await startWithQuery(page, `debugPhase=${phase}`);
}
// 記憶や進行状況も含めた途中の状態（src/systems/debugStates.ts）から始める。
export async function startFrom(page: Page, debugState: DebugStateName): Promise<void> {
  await startWithQuery(page, `debugState=${debugState}`);
}
async function startWithQuery(page: Page, query: string): Promise<void> {
  await page.goto(`/?${query}`);
  await page.waitForFunction(() => {
    const game = (window as any).game;
    const scene = game?.scene.getScenes(true)[0];
    return scene?.player !== undefined && scene.terminal !== undefined;
  });
  await page.waitForTimeout(800);
}

// 部屋の切り替えの最中は動いているシーンがないので、次のシーンが用意できるまで待ち、用意できたその場で読む（待つのと読むのを分けると、間に部屋が切り替わることがある）。
export async function state(page: Page): Promise<GameState> {
  const handle = await page.waitForFunction(() => {
    const game = (window as any).game;
    const scene = game.scene.getScenes(true)[0];
    if (scene?.player === undefined) return null;
    const registry = game.registry;
    return {
      sceneKey: scene.scene.key,
      phase: registry.get("gamePhase"),
      gridX: scene.playerGridX,
      gridY: scene.playerGridY,
      dialogue: scene.activeDialogue?.currentLine.text ?? null,
      isControlLocked: scene.isControlLocked,
      isMenuOpen: scene.terminal?.menuOpen ?? false,
      isGameOver: scene.isGameOver,
      distortionWave: registry.get("distortionWave") ?? 0,
      savesThisLoop: registry.get("savesThisLoop") ?? 0,
      hasSave: registry.get("saveSnapshot") != null,
      loopNo: registry.get("loopNo") ?? 0,
    };
  }, undefined, { timeout: 15_000 });
  return (await handle.jsonValue()) as GameState;
}

export function registry<T = unknown>(page: Page, key: string): Promise<T> {
  return page.evaluate((k) => (window as any).game.registry.get(k), key);
}

export async function setRegistry(page: Page, values: Record<string, unknown>): Promise<void> {
  await page.evaluate((entries) => {
    const registry = (window as any).game.registry;
    for (const [key, value] of Object.entries(entries)) registry.set(key, value);
  }, values);
}

export function isMemoryUnlocked(page: Page, id: string): Promise<boolean> {
  return registry<boolean>(page, `memory:${id}`).then((value) => value === true);
}

// Phaserはキーが押された瞬間をフレーム単位で見るので、少し押してから離す。
// 短く押す時間。方向キーなら、振り向くだけで歩き出さない長さにする（TURN_BEFORE_WALK_MSより短い）。
export const TAP_HOLD_MS = 40;
export async function tap(page: Page, key: string): Promise<void> {
  await page.keyboard.down(key);
  await page.waitForTimeout(TAP_HOLD_MS);
  await page.keyboard.up(key);
  await page.waitForTimeout(220);
}

export async function hold(page: Page, key: string, durationMs: number): Promise<void> {
  await page.keyboard.down(key);
  await page.waitForTimeout(durationMs);
  await page.keyboard.up(key);
  await page.waitForTimeout(300);
}

// 会話が出ていれば、出なくなるまで送る。読んだ台詞を順に返す。
// 会話が終わった直後に次の会話（イベントの続き）が始まることがあるので、少し待ってから終わりを確かめる。
export async function readDialogues(page: Page, { settleMs = 900, maxLines = 120 } = {}): Promise<string[]> {
  const lines: string[] = [];
  for (let i = 0; i < maxLines; i++) {
    const text = (await state(page)).dialogue;
    if (text !== null) {
      lines.push(text);
      await tap(page, "z");
      continue;
    }
    await page.waitForTimeout(settleMs);
    if ((await state(page)).dialogue === null) return lines;
  }
  throw new Error(`会話が終わらない: ${lines.slice(-3).join(" / ")}`);
}

export async function waitForPhase(page: Page, phase: string, { readAlong = true, timeoutMs = 90_000 } = {}): Promise<string[]> {
  const lines: string[] = [];
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const current = await state(page);
    if (current.phase === phase) return lines;
    if (readAlong && current.dialogue !== null) {
      lines.push(current.dialogue);
      await tap(page, "z");
    } else {
      await page.waitForTimeout(150);
    }
  }
  throw new Error(`${phase}に進まない（今は${(await state(page)).phase}）`);
}

export async function waitForScene(page: Page, sceneKey: string, timeoutMs = 20_000): Promise<void> {
  await page.waitForFunction((key) => {
    const scene = (window as any).game.scene.getScenes(true)[0];
    return scene?.scene.key === key && scene.player !== undefined;
  }, sceneKey, { timeout: timeoutMs });
  await page.waitForTimeout(500);
}

// 部屋と部屋の移動は、扉まで歩かせる代わりに、扉から入ったときと同じ位置で部屋を始める。
export async function enterRoom(page: Page, map: string, from: string): Promise<void> {
  await page.evaluate(async ([to, origin]) => {
    const { MAPS, getArrival } = await import("/src/scenes/mapLinks.ts" as string);
    const scene = (window as any).game.scene.getScenes(true)[0];
    scene.scene.start((MAPS as any)[to].sceneKey, getArrival(to as any, origin as any));
  }, [map, from]);
  await waitForScene(page, await page.evaluate(async (to) => {
    const { MAPS } = await import("/src/scenes/mapLinks.ts" as string);
    return (MAPS as any)[to].sceneKey as string;
  }, map));
}

// NPCの真下（ふさがっていれば上下左右のどこか）に立って向き合い、話しかける。
export async function talkTo(page: Page, name: string): Promise<string[]> {
  await page.evaluate((npcName) => {
    const scene = (window as any).game.scene.getScenes(true)[0];
    const npc = scene.findNpcByName(npcName);
    if (!npc) throw new Error(`${npcName}がこの部屋にいない`);
    const candidates: [number, number, string][] = [[0, 1, "up"], [0, -1, "down"], [1, 0, "left"], [-1, 0, "right"]];
    const [dx, dy, facing] = candidates.find(([x, y]) => !scene.blockedTiles.has(`${npc.gridX + x},${npc.gridY + y}`)) ?? candidates[0];
    scene.placePlayerAt(npc.gridX + dx, npc.gridY + dy, facing);
  }, name);
  await page.waitForTimeout(150);
  await tap(page, "z");
  return readDialogues(page);
}

// メニューの一番上の項目（セーブ）を選び、確認で「セーブする」を選ぶ。
export async function saveFromMenu(page: Page): Promise<void> {
  await tap(page, "Enter");
  await tap(page, "z");
  await tap(page, "z");
}

export async function openMenuItem(page: Page, label: string): Promise<void> {
  await tap(page, "Enter");
  const index = await page.evaluate((target) => {
    const scene = (window as any).game.scene.getScenes(true)[0];
    return scene.terminal.mainMenuLabels().indexOf(target);
  }, label);
  expect(index, `メニューに「${label}」がない`).toBeGreaterThanOrEqual(0);
  for (let i = 0; i < index; i++) await tap(page, "ArrowDown");
  await tap(page, "z");
}

export function mainMenuLabels(page: Page): Promise<string[]> {
  return page.evaluate(() => (window as any).game.scene.getScenes(true)[0].terminal.mainMenuLabels());
}

export async function setDistortionWave(page: Page, value: number): Promise<void> {
  await setRegistry(page, { distortionWave: value });
}

// 1マスだけ歩く。押している間にフレームを取りこぼすことがあるので、位置が変わるまで押し続ける。
export async function stepOnce(page: Page, key: string): Promise<void> {
  const before = await state(page);
  await page.keyboard.down(key);
  try {
    await page.waitForFunction(([x, y]) => {
      const scene = (window as any).game.scene.getScenes(true)[0];
      return scene && (scene.playerGridX !== x || scene.playerGridY !== y);
    }, [before.gridX, before.gridY], { timeout: 3_000 });
  } finally {
    await page.keyboard.up(key);
  }
  await page.waitForTimeout(400);
}
// チャプターの始まりのプリセットが、実際に遊んで来た状態と同じかを比べるための要約。歪曲波・セーブ回数・位置は比べない。
export function progressSummary(page: Page): Promise<Record<string, unknown>> {
  return page.evaluate((savedKeys) => {
    const registry = (window as any).game.registry;
    const entries = Object.entries(registry.getAll() as Record<string, unknown>);
    return {
      phase: registry.get("gamePhase"),
      loopNo: registry.get("loopNo"),
      timeOfDay: registry.get("timeOfDay") ?? "morning",
      memoryUnlocked: entries.filter(([key, value]) => key.startsWith("memory:") && value === true).map(([key]) => key).sort(),
      memoryCorrupted: entries.filter(([key, value]) => key.startsWith("memoryCorrupted:") && value === true).map(([key]) => key).sort(),
      progress: Object.fromEntries(savedKeys.map((key) => [key, registry.get(key)]).filter(([, value]) => value !== undefined)),
    };
  }, [...SAVED_PROGRESS_KEYS]);
}
export async function expectSameProgressAsDebugState(page: Page, debugState: DebugStateName): Promise<void> {
  const played = await progressSummary(page);
  const preset = await page.context().newPage();
  await startFrom(preset, debugState);
  expect(await progressSummary(preset)).toEqual(played);
  await preset.close();
}

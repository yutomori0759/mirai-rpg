import { describe, expect, test } from "vitest";
import {
  createOpenedMenuState,
  getMenuCorruptedFlags,
  getMenuLabels,
  getMenuNewFlags,
  goBackInMenu,
  moveMenuSelection,
  selectMenuItem,
  MenuStateData,
} from "../menuState";
import { MemoryCategory } from "../memory";

// このテストファイルは実際のPhaser.Scene/registryを一切使わない。isMemoryUnlocked等は
// テストごとに「どの記憶IDをtrueにするか」を自分で決めた簡易関数を渡す。
function alwaysLocked() {
  return false;
}

describe("getMenuLabels", () => {
  test("mainでは通常、セーブ・記憶を確認・設定の3項目（タイムマシン起動は非表示）", () => {
    const state = createOpenedMenuState();
    expect(getMenuLabels(state, alwaysLocked, false)).toEqual([
      "セーブ",
      "記憶を確認",
      "設定",
    ]);
  });

  test("mainでisTimeTravelMenuItemVisible=trueのとき、タイムマシン起動が記憶を確認の次に表示される", () => {
    const state = createOpenedMenuState();
    expect(getMenuLabels(state, alwaysLocked, true)).toEqual([
      "セーブ",
      "記憶を確認",
      "タイムマシン起動",
      "設定",
    ]);
  });

  test("memoryCategoryでは、影カテゴリが1件も解放されていない間は3カテゴリ＋戻るのみ", () => {
    const state: MenuStateData = { ...createOpenedMenuState(), menuView: "memoryCategory" };
    expect(getMenuLabels(state, alwaysLocked, false)).toEqual([
      "研究所メンバー",
      "研究内容",
      "この世界について",
      "← 戻る",
    ]);
  });

  test("memoryCategoryでは、影カテゴリの記憶が1件でも解放されていれば影カテゴリも表示される", () => {
    const state: MenuStateData = { ...createOpenedMenuState(), menuView: "memoryCategory" };
    const isMemoryUnlocked = (category: MemoryCategory, entryId: string) =>
      category === "shadow" && entryId === "shadow-1";
    expect(getMenuLabels(state, isMemoryUnlocked, false)).toEqual([
      "研究所メンバー",
      "研究内容",
      "この世界について",
      "影",
      "← 戻る",
    ]);
  });

  test("memoryStaffEntriesでは未解放の記憶は???と表示される", () => {
    const state: MenuStateData = {
      ...createOpenedMenuState(),
      menuView: "memoryStaffEntries",
      selectedStaffMember: "tadayuki",
    };
    const labels = getMenuLabels(state, alwaysLocked, false);
    // tadayuki-1はinitiallyUnlockedなので実際のタイトルが出るはずだが、
    // ここではisMemoryUnlockedをalwaysLockedに固定しているため、initiallyUnlockedの判定は
    // getMenuLabels側では行わず、注入されたisMemoryUnlockedの戻り値のみを見る。
    expect(labels[0]).toBe("???");
  });

  test("memoryStaffEntriesで解放済みと判定されればタイトルが表示される", () => {
    const state: MenuStateData = {
      ...createOpenedMenuState(),
      menuView: "memoryStaffEntries",
      selectedStaffMember: "tadayuki",
    };
    const labels = getMenuLabels(state, () => true, false);
    expect(labels[0]).toBe("タダユキ、56歳、ベテラン研究者");
  });

  test("timeTravelでは戻り先候補＋戻る", () => {
    const state: MenuStateData = { ...createOpenedMenuState(), menuView: "timeTravel" };
    expect(getMenuLabels(state, alwaysLocked, true)).toEqual(["10月1日朝", "← 戻る"]);
  });
});

describe("getMenuNewFlags / getMenuCorruptedFlags", () => {
  test("memory系以外の画面では全てfalse", () => {
    const state = createOpenedMenuState();
    expect(getMenuNewFlags(state, () => true)).toEqual([false, false, false]);
    expect(getMenuCorruptedFlags(state, () => true)).toEqual([false, false, false]);
  });

  test("memoryStaffEntriesでは各記憶のnew/破損判定がそのまま反映される（末尾の戻るは常にfalse）", () => {
    const state: MenuStateData = {
      ...createOpenedMenuState(),
      menuView: "memoryStaffEntries",
      selectedStaffMember: "tadayuki",
    };
    const newFlags = getMenuNewFlags(state, (_, entryId) => entryId === "tadayuki-2");
    expect(newFlags[1]).toBe(true);
    expect(newFlags[newFlags.length - 1]).toBe(false);

    const corruptedFlags = getMenuCorruptedFlags(state, (_, entryId) => entryId === "tadayuki-2");
    expect(corruptedFlags[1]).toBe(true);
    expect(corruptedFlags[corruptedFlags.length - 1]).toBe(false);
  });
});

describe("goBackInMenu", () => {
  test("mainから戻るとnull（これ以上戻れない＝メニューを閉じるべき）", () => {
    const state = createOpenedMenuState();
    expect(goBackInMenu(state)).toBeNull();
  });

  test("memoryCategoryから戻るとmainに戻り、selectedMemoryCategoryがクリアされる", () => {
    const state: MenuStateData = {
      ...createOpenedMenuState(),
      menuView: "memoryCategory",
      selectedMemoryCategory: "world",
      selectedMenuIndex: 2,
    };
    expect(goBackInMenu(state)).toEqual({
      ...state,
      menuView: "main",
      selectedMemoryCategory: null,
      selectedMenuIndex: 0,
    });
  });

  test("memoryStaffEntriesから戻るとmemoryStaffListに戻り、selectedStaffMemberがクリアされる", () => {
    const state: MenuStateData = {
      ...createOpenedMenuState(),
      menuView: "memoryStaffEntries",
      selectedMemoryCategory: "staff",
      selectedStaffMember: "hikari",
      selectedMenuIndex: 1,
    };
    const result = goBackInMenu(state);
    expect(result?.menuView).toBe("memoryStaffList");
    expect(result?.selectedStaffMember).toBeNull();
  });

  test("memoryDetailから戻るとき、staff人物を選んでいればmemoryStaffEntriesに戻る", () => {
    const state: MenuStateData = {
      ...createOpenedMenuState(),
      menuView: "memoryDetail",
      selectedMemoryCategory: "staff",
      selectedStaffMember: "hikari",
      selectedMemoryDetailId: "hikari-2",
    };
    const result = goBackInMenu(state);
    expect(result?.menuView).toBe("memoryStaffEntries");
    expect(result?.selectedMemoryDetailId).toBeNull();
  });

  test("memoryDetailから戻るとき、staff人物を選んでいなければmemoryEntriesに戻る", () => {
    const state: MenuStateData = {
      ...createOpenedMenuState(),
      menuView: "memoryDetail",
      selectedMemoryCategory: "world",
      selectedMemoryDetailId: "world-1",
    };
    const result = goBackInMenu(state);
    expect(result?.menuView).toBe("memoryEntries");
  });

  test("timeTravelから戻るとmainに戻る", () => {
    const state: MenuStateData = { ...createOpenedMenuState(), menuView: "timeTravel" };
    expect(goBackInMenu(state)?.menuView).toBe("main");
  });

  test("記憶一覧で2番目の項目を選んで詳細を開き、戻るとカーソルが2番目のまま復元される", () => {
    const isMemoryUnlocked = () => true;
    let state: MenuStateData = {
      ...createOpenedMenuState(),
      menuView: "memoryEntries",
      selectedMemoryCategory: "world",
      selectedMenuIndex: 2, // world-3を選んでいる状態
    };

    const opened = selectMenuItem(state, isMemoryUnlocked, false);
    expect(opened.type).toBe("openedMemoryDetail");
    if (opened.type !== "openedMemoryDetail") {
      throw new Error("unreachable");
    }
    state = opened.state;
    expect(state.menuView).toBe("memoryDetail");

    const backState = goBackInMenu(state);
    expect(backState?.menuView).toBe("memoryEntries");
    // 詳細を開く前に選んでいたインデックス(2)に戻っている
    expect(backState?.selectedMenuIndex).toBe(2);
  });

  test("カテゴリ一覧→人物一覧→記憶一覧と進んだ後、連続して戻ると各階層のカーソル位置が順番に復元される", () => {
    const isMemoryUnlocked = () => false;
    let state: MenuStateData = { ...createOpenedMenuState(), menuView: "main", selectedMenuIndex: 1 };

    // main(1: 記憶を確認) → memoryCategory
    let result = selectMenuItem(state, isMemoryUnlocked, false);
    if (result.type !== "stateChanged") throw new Error("unreachable");
    state = result.state;

    // memoryCategory: 下に0回移動（staffのまま、index 0）→ memoryStaffList
    result = selectMenuItem(state, isMemoryUnlocked, false);
    if (result.type !== "stateChanged") throw new Error("unreachable");
    state = result.state;
    expect(state.menuView).toBe("memoryStaffList");

    // memoryStaffList: 下に3回移動してナオキ(index 4)を選ぶ → memoryStaffEntries
    for (let i = 0; i < 4; i++) {
      state = moveMenuSelection(state, "down", 8);
    }
    expect(state.selectedMenuIndex).toBe(4);
    result = selectMenuItem(state, isMemoryUnlocked, false);
    if (result.type !== "stateChanged") throw new Error("unreachable");
    state = result.state;
    expect(state.menuView).toBe("memoryStaffEntries");
    expect(state.selectedStaffMember).toBe("naoki");

    // memoryStaffEntries → memoryStaffList に戻ると、ナオキ(index 4)にカーソルが戻る
    state = goBackInMenu(state)!;
    expect(state.menuView).toBe("memoryStaffList");
    expect(state.selectedMenuIndex).toBe(4);

    // memoryStaffList → memoryCategory に戻ると、index 0（研究所メンバー）にカーソルが戻る
    state = goBackInMenu(state)!;
    expect(state.menuView).toBe("memoryCategory");
    expect(state.selectedMenuIndex).toBe(0);

    // memoryCategory → main に戻ると、index 1（記憶を確認）にカーソルが戻る
    state = goBackInMenu(state)!;
    expect(state.menuView).toBe("main");
    expect(state.selectedMenuIndex).toBe(1);
  });
});

describe("moveMenuSelection", () => {
  test("downで次の項目に進む", () => {
    const state = createOpenedMenuState();
    const next = moveMenuSelection(state, "down", 4);
    expect(next.selectedMenuIndex).toBe(1);
  });

  test("upで前の項目に戻る", () => {
    const state: MenuStateData = { ...createOpenedMenuState(), selectedMenuIndex: 1 };
    const next = moveMenuSelection(state, "up", 4);
    expect(next.selectedMenuIndex).toBe(0);
  });

  test("先頭でupすると末尾に循環する", () => {
    const state = createOpenedMenuState();
    const next = moveMenuSelection(state, "up", 4);
    expect(next.selectedMenuIndex).toBe(3);
  });

  test("末尾でdownすると先頭に循環する", () => {
    const state: MenuStateData = { ...createOpenedMenuState(), selectedMenuIndex: 3 };
    const next = moveMenuSelection(state, "down", 4);
    expect(next.selectedMenuIndex).toBe(0);
  });
});

describe("selectMenuItem", () => {
  test("mainでセーブを選ぶとcloseMenuAndSaveが返る", () => {
    const state = createOpenedMenuState();
    const result = selectMenuItem(state, alwaysLocked, false);
    expect(result.type).toBe("closeMenuAndSave");
  });

  test("mainで記憶を確認を選ぶとmemoryCategoryへ進む", () => {
    const state: MenuStateData = { ...createOpenedMenuState(), selectedMenuIndex: 1 };
    const result = selectMenuItem(state, alwaysLocked, false);
    expect(result).toEqual({
      type: "stateChanged",
      state: {
        ...state,
        menuView: "memoryCategory",
        selectedMenuIndex: 0,
        previousMenuIndexStack: [1], // 進む前に選んでいたインデックス(1)がスタックに積まれる
      },
    });
  });

  test("mainでisTimeTravelMenuItemVisible=trueのとき、タイムマシン起動を選ぶとtimeTravelへ進む", () => {
    const state: MenuStateData = { ...createOpenedMenuState(), selectedMenuIndex: 2 };
    const result = selectMenuItem(state, alwaysLocked, true);
    expect(result.type).toBe("stateChanged");
    if (result.type === "stateChanged") {
      expect(result.state.menuView).toBe("timeTravel");
    }
  });

  test("mainでisTimeTravelMenuItemVisible=falseのとき、タイムマシン起動の位置（index 2）は設定扱いで何も起きない", () => {
    const state: MenuStateData = { ...createOpenedMenuState(), selectedMenuIndex: 2 };
    const result = selectMenuItem(state, alwaysLocked, false);
    expect(result.type).toBe("none");
  });

  test("timeTravelで10月1日朝を選ぶとcloseMenuAndRewindTimeが返る", () => {
    const state: MenuStateData = { ...createOpenedMenuState(), menuView: "timeTravel" };
    const result = selectMenuItem(state, alwaysLocked, true);
    expect(result.type).toBe("closeMenuAndRewindTime");
  });

  test("未解放の記憶を選んでも何も起きない", () => {
    const state: MenuStateData = {
      ...createOpenedMenuState(),
      menuView: "memoryStaffEntries",
      selectedStaffMember: "tadayuki",
      selectedMenuIndex: 1, // tadayuki-2（未解放）
    };
    const result = selectMenuItem(state, alwaysLocked, false);
    expect(result.type).toBe("none");
  });

  test("解放済みの記憶を選ぶとopenedMemoryDetailが返る", () => {
    const state: MenuStateData = {
      ...createOpenedMenuState(),
      menuView: "memoryStaffEntries",
      selectedStaffMember: "tadayuki",
      selectedMenuIndex: 1, // tadayuki-2
    };
    const result = selectMenuItem(state, () => true, false);
    expect(result.type).toBe("openedMemoryDetail");
    if (result.type === "openedMemoryDetail") {
      expect(result.category).toBe("staff");
      expect(result.entryId).toBe("tadayuki-2");
      expect(result.state.menuView).toBe("memoryDetail");
    }
  });
});

// ここから「なぞるテスト」。一連の操作（右に進む・選ぶ・戻る、など）を実行し、
// 最終的なメニューの状態を確認する。操作列が長くなるほど、途中の仕様変更で壊れやすくなる
// トレードオフがあるが、「リファクタ前後で振る舞いが変わっていないか」の確認には向いている。
describe("シナリオ：記憶を確認からヒカリの2番目の記憶を開いて戻るまで", () => {
  test("main→記憶を確認→研究所メンバー→ヒカリ→2番目の記憶→戻る→戻る→戻る で最初のmain状態に戻る", () => {
    let state = createOpenedMenuState();
    const isMemoryUnlocked = (_: MemoryCategory, entryId: string) => entryId === "hikari-2";

    // main: 「記憶を確認」を選ぶ
    state = { ...state, selectedMenuIndex: 1 };
    let result = selectMenuItem(state, isMemoryUnlocked, false);
    expect(result.type).toBe("stateChanged");
    state = (result as { state: MenuStateData }).state;
    expect(state.menuView).toBe("memoryCategory");

    // memoryCategory: 下に1回移動して「研究所メンバー」(index 0)のまま選ぶ
    // ALL_MEMORY_CATEGORIESの先頭は"staff"（研究所メンバー）なのでそのまま選択
    result = selectMenuItem(state, isMemoryUnlocked, false);
    expect(result.type).toBe("stateChanged");
    state = (result as { state: MenuStateData }).state;
    expect(state.menuView).toBe("memoryStaffList");
    expect(state.selectedMemoryCategory).toBe("staff");

    // memoryStaffList: 下に5回移動してヒカリを選ぶ（ALL_STAFF_MEMBERSの順番：
    // shizuku, tadayuki, sae, yuji, naoki, hikari, mirai → ヒカリはindex 5）
    for (let i = 0; i < 5; i++) {
      state = moveMenuSelection(state, "down", 8);
    }
    expect(state.selectedMenuIndex).toBe(5);
    result = selectMenuItem(state, isMemoryUnlocked, false);
    expect(result.type).toBe("stateChanged");
    state = (result as { state: MenuStateData }).state;
    expect(state.menuView).toBe("memoryStaffEntries");
    expect(state.selectedStaffMember).toBe("hikari");

    // memoryStaffEntries: 下に1回移動して2番目の記憶（hikari-2）を選ぶ
    state = moveMenuSelection(state, "down", 8);
    expect(state.selectedMenuIndex).toBe(1);
    result = selectMenuItem(state, isMemoryUnlocked, false);
    expect(result.type).toBe("openedMemoryDetail");
    if (result.type !== "openedMemoryDetail") {
      throw new Error("unreachable");
    }
    expect(result.entryId).toBe("hikari-2");
    state = result.state;
    expect(state.menuView).toBe("memoryDetail");

    // memoryDetail → memoryStaffEntries → memoryStaffList → memoryCategory と3回戻る
    state = goBackInMenu(state)!;
    expect(state.menuView).toBe("memoryStaffEntries");
    state = goBackInMenu(state)!;
    expect(state.menuView).toBe("memoryStaffList");
    state = goBackInMenu(state)!;
    expect(state.menuView).toBe("memoryCategory");
    // memoryStaffListからmemoryCategoryへ戻る際、selectedMemoryCategoryは
    // クリアされない仕様（"staff"のまま残る。元のBaseGameplayScene.goBackInMenu()の挙動を再現）。
    expect(state.selectedMemoryCategory).toBe("staff");
  });
});

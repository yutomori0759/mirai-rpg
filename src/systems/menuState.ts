import {
  ALL_MEMORY_CATEGORIES,
  ALL_STAFF_MEMBERS,
  getMemoriesInCategory,
  MEMORY_CATEGORY_LABELS,
  MemoryCategory,
  STAFF_MEMBER_LABELS,
  STAFF_MEMORIES,
  StaffMember,
} from "./memory";

// メニューの階層。main→記憶を選ぶと"memoryCategory"（カテゴリ一覧：研究所メンバー/研究内容/この世界について）へ進む。
// カテゴリが「研究所メンバー」の場合だけさらに"memoryStaffList"（人物一覧）→"memoryStaffEntries"（その人物の記憶一覧）
// という1階層深い構成になる。どのカテゴリ・人物・記憶を選んでいるかはselectedMemory*で保持する。
// "timeTravel"：メインの「タイムマシン起動」から進む、戻り先選択のサブメニュー。
export type MenuView =
  | "main"
  | "memoryCategory"
  | "memoryStaffList"
  | "memoryStaffEntries"
  | "memoryEntries"
  | "memoryDetail"
  | "timeTravel";

// メニューの「どの階層にいて、何を選んでいるか」を表す状態。Phaserの描画には一切依存しない、
// プレーンなデータ構造にしている（BaseGameplayScene.tsの描画処理からロジックだけを切り出すため）。
// previousMenuIndexStackは、1階層進むたびに「進む直前に選んでいたselectedMenuIndex」を積んでいく
// スタック。戻るときにこの値をpopして復元することで、「詳細を見て戻ったら、さっき選んでいた
// 項目にカーソルが残っている」という操作感を実現する。
export type MenuStateData = {
  menuView: MenuView;
  selectedMenuIndex: number;
  selectedMemoryCategory: MemoryCategory | null;
  selectedStaffMember: StaffMember | null;
  selectedMemoryDetailId: string | null;
  previousMenuIndexStack: number[];
};

export function createInitialMenuState(): MenuStateData {
  return {
    menuView: "main",
    selectedMenuIndex: 0,
    selectedMemoryCategory: null,
    selectedStaffMember: null,
    selectedMemoryDetailId: null,
    previousMenuIndexStack: [],
  };
}

// 1階層進むときに使う。今のselectedMenuIndexをスタックに積み、新しい階層・インデックスを設定する。
function pushMenuLevel(
  state: MenuStateData,
  patch: Partial<MenuStateData>,
  nextSelectedMenuIndex = 0,
): MenuStateData {
  return {
    ...state,
    ...patch,
    selectedMenuIndex: nextSelectedMenuIndex,
    previousMenuIndexStack: [...state.previousMenuIndexStack, state.selectedMenuIndex],
  };
}

// 1階層戻るときに使う。スタックの末尾をpopして、そのインデックスを復元する。
// スタックが空（想定外だが念のため）の場合は0にフォールバックする。
function popMenuLevel(state: MenuStateData, patch: Partial<MenuStateData>): MenuStateData {
  const stack = state.previousMenuIndexStack;
  const restoredIndex = stack[stack.length - 1] ?? 0;
  return {
    ...state,
    ...patch,
    selectedMenuIndex: restoredIndex,
    previousMenuIndexStack: stack.slice(0, -1),
  };
}

// メニューを開いたときの状態（main画面の先頭）。
export function createOpenedMenuState(): MenuStateData {
  return createInitialMenuState();
}

// メニューの「記憶を確認」カテゴリ一覧に表示すべきカテゴリだけを返す。
// shadow（影）カテゴリは、1件以上解放済みの記憶がない間はまだ存在が知られていない情報のため、
// カテゴリ自体を選択肢に出さない（chapter1YujiReport.ts参照。影の初回遭遇後、
// ユウジとの会話を終えた時点でshadow-1が解放され、ここで初めて選択肢に現れる）。
function getVisibleMemoryCategories(
  isMemoryUnlocked: (category: MemoryCategory, entryId: string) => boolean,
): MemoryCategory[] {
  return ALL_MEMORY_CATEGORIES.filter((category) => {
    if (category !== "shadow") {
      return true;
    }
    return getMemoriesInCategory(category).some((entry) => isMemoryUnlocked(category, entry.id));
  });
}

// 現在の階層で表示すべき項目ラベルの配列を返す。
// 末尾（memory系の画面）には、Escキーを使わなくても戻れるよう「← 戻る」を項目として用意する。
// isMemoryUnlockedは呼び出し側（BaseGameplayScene）が持つ記憶の解放状態を注入してもらう
// （この関数自体はPhaser.Sceneやregistryに依存しない）。
export function getMenuLabels(
  state: MenuStateData,
  isMemoryUnlocked: (category: MemoryCategory, entryId: string) => boolean,
  isTimeTravelMenuItemVisible: boolean,
): string[] {
  switch (state.menuView) {
    case "main": {
      const items = ["セーブ", "記憶を確認"];
      if (isTimeTravelMenuItemVisible) {
        items.push("タイムマシン起動");
      }
      items.push("設定");
      return items;
    }

    case "memoryCategory": {
      const categoryLabels = getVisibleMemoryCategories(isMemoryUnlocked).map(
        (category) => MEMORY_CATEGORY_LABELS[category],
      );
      return [...categoryLabels, "← 戻る"];
    }

    case "memoryStaffList": {
      const memberLabels = ALL_STAFF_MEMBERS.map((member) => STAFF_MEMBER_LABELS[member]);
      return [...memberLabels, "← 戻る"];
    }

    case "memoryStaffEntries": {
      if (!state.selectedStaffMember) {
        return ["← 戻る"];
      }
      const entries = STAFF_MEMORIES[state.selectedStaffMember];
      const entryLabels = entries.map((entry) =>
        isMemoryUnlocked("staff", entry.id) ? entry.title : "???",
      );
      return [...entryLabels, "← 戻る"];
    }

    case "memoryEntries": {
      if (!state.selectedMemoryCategory || state.selectedMemoryCategory === "staff") {
        return ["← 戻る"];
      }
      const entries = getMemoriesInCategory(state.selectedMemoryCategory);
      const entryLabels = entries.map((entry) =>
        isMemoryUnlocked(state.selectedMemoryCategory!, entry.id) ? entry.title : "???",
      );
      return [...entryLabels, "← 戻る"];
    }

    case "memoryDetail":
      return ["← 戻る"];

    case "timeTravel":
      // TODO: 戻り先は今「10月1日朝」の1つだけ。将来、物語の進行に応じて選べる戻り先が増える想定。
      return ["10月1日朝", "← 戻る"];
  }
}

// getMenuLabels()と同じ並びで、各項目が「new」（解放済みだが未閲覧の記憶）かどうかを返す。
// memoryStaffEntries／memoryEntries画面でのみ意味を持ち、他の画面では常にfalseの配列を返す。
export function getMenuNewFlags(
  state: MenuStateData,
  isMemoryNew: (category: MemoryCategory, entryId: string) => boolean,
): boolean[] {
  switch (state.menuView) {
    case "memoryStaffEntries": {
      if (!state.selectedStaffMember) {
        return [false];
      }
      const entries = STAFF_MEMORIES[state.selectedStaffMember];
      return [...entries.map((entry) => isMemoryNew("staff", entry.id)), false];
    }

    case "memoryEntries": {
      if (!state.selectedMemoryCategory || state.selectedMemoryCategory === "staff") {
        return [false];
      }
      const entries = getMemoriesInCategory(state.selectedMemoryCategory);
      return [
        ...entries.map((entry) => isMemoryNew(state.selectedMemoryCategory!, entry.id)),
        false,
      ];
    }

    default:
      return getMenuLabels(state, () => false, false).map(() => false);
  }
}

// getMenuLabels()と同じ並びで、各項目が破損した記憶かどうかを返す。
// memoryStaffEntries／memoryEntries画面でのみ意味を持ち、他の画面では常にfalseの配列を返す。
export function getMenuCorruptedFlags(
  state: MenuStateData,
  isMemoryCorrupted: (category: MemoryCategory, entryId: string) => boolean,
): boolean[] {
  switch (state.menuView) {
    case "memoryStaffEntries": {
      if (!state.selectedStaffMember) {
        return [false];
      }
      const entries = STAFF_MEMORIES[state.selectedStaffMember];
      return [...entries.map((entry) => isMemoryCorrupted("staff", entry.id)), false];
    }

    case "memoryEntries": {
      if (!state.selectedMemoryCategory || state.selectedMemoryCategory === "staff") {
        return [false];
      }
      const entries = getMemoriesInCategory(state.selectedMemoryCategory);
      return [
        ...entries.map((entry) => isMemoryCorrupted(state.selectedMemoryCategory!, entry.id)),
        false,
      ];
    }

    default:
      return getMenuLabels(state, () => false, false).map(() => false);
  }
}

// 今の画面から1階層戻った状態を返す。Escキーと「← 戻る」項目の選択、両方から呼ばれる想定。
// 戻り先の画面では、進むときにスタックへ積んでおいたselectedMenuIndexが復元される
// （popMenuLevel参照）。mainから戻ろうとした場合は、呼び出し側（BaseGameplayScene）が
// メニューを閉じる処理をする必要があるため、nullを返して「これ以上戻れない（閉じるべき）」ことを伝える。
export function goBackInMenu(state: MenuStateData): MenuStateData | null {
  switch (state.menuView) {
    case "main":
      return null;
    case "memoryCategory":
      return popMenuLevel(state, { menuView: "main", selectedMemoryCategory: null });
    case "memoryStaffList":
      return popMenuLevel(state, { menuView: "memoryCategory" });
    case "memoryStaffEntries":
      return popMenuLevel(state, { menuView: "memoryStaffList", selectedStaffMember: null });
    case "memoryEntries":
      return popMenuLevel(state, { menuView: "memoryCategory", selectedMemoryCategory: null });
    case "memoryDetail":
      return popMenuLevel(state, {
        menuView: state.selectedStaffMember ? "memoryStaffEntries" : "memoryEntries",
        selectedMemoryDetailId: null,
      });
    case "timeTravel":
      return popMenuLevel(state, { menuView: "main" });
  }
}

// 上下キーでの項目移動。labelCountは現在の画面の項目数（getMenuLabels().length）。
export function moveMenuSelection(
  state: MenuStateData,
  direction: "up" | "down",
  labelCount: number,
): MenuStateData {
  if (labelCount === 0) {
    return state;
  }
  const delta = direction === "up" ? -1 : 1;
  const nextIndex = (state.selectedMenuIndex + delta + labelCount) % labelCount;
  return { ...state, selectedMenuIndex: nextIndex };
}

// 選択結果。Phaserに依存する副作用（セーブの実行、巻き戻しの実行、記憶を閲覧済みにする等）は
// 呼び出し側（BaseGameplayScene）が、この結果を見て行う。
export type SelectMenuItemResult =
  | { type: "none" }
  | { type: "closeMenuAndSave" }
  | { type: "closeMenuAndRewindTime" }
  | { type: "stateChanged"; state: MenuStateData }
  | {
      type: "openedMemoryDetail";
      state: MenuStateData;
      category: MemoryCategory;
      entryId: string;
    };

// 今選んでいる項目を選択（Zキー/Enter相当）したときの、次の状態を決める。
// 記憶の解放判定（isMemoryUnlocked）・タイムマシン起動の表示可否（isTimeTravelMenuItemVisible）は
// 呼び出し側から注入してもらう。
export function selectMenuItem(
  state: MenuStateData,
  isMemoryUnlocked: (category: MemoryCategory, entryId: string) => boolean,
  isTimeTravelMenuItemVisible: boolean,
): SelectMenuItemResult {
  const labels = getMenuLabels(state, isMemoryUnlocked, isTimeTravelMenuItemVisible);
  const isBackItemSelected = state.selectedMenuIndex === labels.length - 1;

  switch (state.menuView) {
    case "main": {
      // タイムマシン起動の表示有無で項目数・順序が変わるため、インデックスの固定値ではなく
      // 選ばれたラベル文字列で判定する。
      const selectedLabel = labels[state.selectedMenuIndex];
      switch (selectedLabel) {
        case "セーブ":
          return { type: "closeMenuAndSave" };
        case "記憶を確認":
          return {
            type: "stateChanged",
            state: pushMenuLevel(state, { menuView: "memoryCategory" }),
          };
        case "タイムマシン起動":
          return {
            type: "stateChanged",
            state: pushMenuLevel(state, { menuView: "timeTravel" }),
          };
        default:
          // 設定。TODO: 未実装のため何も起きない。
          return { type: "none" };
      }
    }

    case "memoryCategory": {
      if (isBackItemSelected) {
        const backState = goBackInMenu(state);
        return backState ? { type: "stateChanged", state: backState } : { type: "none" };
      }
      const category = getVisibleMemoryCategories(isMemoryUnlocked)[state.selectedMenuIndex];
      return {
        type: "stateChanged",
        state: pushMenuLevel(state, {
          selectedMemoryCategory: category,
          menuView: category === "staff" ? "memoryStaffList" : "memoryEntries",
        }),
      };
    }

    case "memoryStaffList": {
      if (isBackItemSelected) {
        const backState = goBackInMenu(state);
        return backState ? { type: "stateChanged", state: backState } : { type: "none" };
      }
      return {
        type: "stateChanged",
        state: pushMenuLevel(state, {
          selectedStaffMember: ALL_STAFF_MEMBERS[state.selectedMenuIndex],
          menuView: "memoryStaffEntries",
        }),
      };
    }

    case "memoryStaffEntries": {
      if (isBackItemSelected || !state.selectedStaffMember) {
        const backState = goBackInMenu(state);
        return backState ? { type: "stateChanged", state: backState } : { type: "none" };
      }
      const entries = STAFF_MEMORIES[state.selectedStaffMember];
      const entry = entries[state.selectedMenuIndex];
      if (!entry || !isMemoryUnlocked("staff", entry.id)) {
        return { type: "none" }; // 未解放の記憶（???）は選んでも開けない
      }
      const nextState = pushMenuLevel(state, {
        selectedMemoryDetailId: entry.id,
        menuView: "memoryDetail",
      });
      return { type: "openedMemoryDetail", state: nextState, category: "staff", entryId: entry.id };
    }

    case "memoryEntries": {
      if (
        isBackItemSelected ||
        !state.selectedMemoryCategory ||
        state.selectedMemoryCategory === "staff"
      ) {
        const backState = goBackInMenu(state);
        return backState ? { type: "stateChanged", state: backState } : { type: "none" };
      }
      const entries = getMemoriesInCategory(state.selectedMemoryCategory);
      const entry = entries[state.selectedMenuIndex];
      if (!entry || !isMemoryUnlocked(state.selectedMemoryCategory, entry.id)) {
        return { type: "none" }; // 未解放の記憶（???）は選んでも開けない
      }
      const category = state.selectedMemoryCategory;
      const nextState = pushMenuLevel(state, {
        selectedMemoryDetailId: entry.id,
        menuView: "memoryDetail",
      });
      return { type: "openedMemoryDetail", state: nextState, category, entryId: entry.id };
    }

    case "memoryDetail": {
      const backState = goBackInMenu(state);
      return backState ? { type: "stateChanged", state: backState } : { type: "none" };
    }

    case "timeTravel": {
      if (isBackItemSelected) {
        const backState = goBackInMenu(state);
        return backState ? { type: "stateChanged", state: backState } : { type: "none" };
      }
      // 戻り先は今「10月1日朝」の1つだけなので、選べば即座に巻き戻しを実行する。
      return { type: "closeMenuAndRewindTime" };
    }
  }
}

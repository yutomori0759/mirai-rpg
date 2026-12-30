import type Phaser from "phaser";
import { getGamePhase } from "../../phase/gamePhase";
import { ALL_STAFF_MEMBERS, ALL_MEMORY_CATEGORIES, STAFF_MEMBER_LABELS, STAFF_MEMORIES, getMemoriesInCategory, isMemoryUnlocked, isMemoryNew, isMemoryCorrupted, markMemoryViewed, type MemoryCategory, type MemoryEntry, } from "../memory";
// メニューで鍵マークと解放条件を見せるのは、その記憶が必要になるチャプターに入ってから。
function readGuides(scene: Phaser.Scene, entries: MemoryEntry[]) {
  const isChapter3 = getGamePhase(scene).startsWith("chapter3");
  return entries.map((entry) => ({
    required: isChapter3 && entry.requiredForChapter === 3,
    clue: isChapter3 ? entry.unlockHint : undefined,
  }));
}

export function readArchive(scene: Phaser.Scene) {
  const fresh = new Set<string>();

  function read(category: MemoryCategory, entries: MemoryEntry[]) {
    return entries.map(entry => {
      if (!isMemoryUnlocked(scene, category, entry.id))
        return null;
      if (isMemoryNew(scene, category, entry.id))
        fresh.add(entry.id);
      return {
        id: entry.id,
        title: entry.title,
        body: entry.content.replace(/^（仮）/, ""),
        corrupted: isMemoryCorrupted(scene, category, entry.id),
        markRead() {
          markMemoryViewed(scene, category, entry.id);
          fresh.delete(entry.id);
        },
      };
    });
  }
  const staff = ALL_STAFF_MEMBERS.map(id => ({
    label: STAFF_MEMBER_LABELS[id],
    id,
    entries: read("staff", STAFF_MEMORIES[id]),
    guides: readGuides(scene, STAFF_MEMORIES[id]),
  }));
  const categories = ALL_MEMORY_CATEGORIES.map(category => ({
    entries: category === "staff" ? [] : read(category, getMemoriesInCategory(category)),
    guides: category === "staff" ? [] : readGuides(scene, getMemoriesInCategory(category)),
  }));
  return { staff, categories, fresh, shadowVisible: categories[3].entries.some(Boolean) };
}

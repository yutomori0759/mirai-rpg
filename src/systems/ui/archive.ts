import type Phaser from "phaser";
import { ALL_STAFF_MEMBERS, ALL_MEMORY_CATEGORIES, STAFF_MEMBER_LABELS, STAFF_MEMORIES, getMemoriesInCategory, isMemoryUnlocked, isMemoryNew, isMemoryCorrupted, markMemoryViewed, type MemoryCategory, type MemoryEntry, } from "../memory";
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
    entries: read("staff", STAFF_MEMORIES[id]),
  }));
  const categories = ALL_MEMORY_CATEGORIES.map(category => ({
    entries: category === "staff" ? [] : read(category, getMemoriesInCategory(category)),
  }));
  return { staff, categories, fresh, shadowVisible: categories[3].entries.some(Boolean) };
}

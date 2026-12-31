import type Phaser from "phaser";
import { getGamePhase } from "../../phase/gamePhase";
import { MEMORY_CATEGORIES, isMemoryUnlocked, isMemoryNew, isMemoryCorrupted, markMemoryViewed, type MemoryEntry, type MemoryGroup } from "../memory";
// メニューで鍵マークと解放条件を見せるのは、その記憶が必要になるチャプターに入ってから。
function readGuides(scene: Phaser.Scene, entries: MemoryEntry[]) {
  const isChapter3 = getGamePhase(scene).startsWith("chapter3");
  return entries.map((entry) => ({
    required: isChapter3 && entry.requiredForChapter === 3,
    clue: isChapter3 ? entry.unlockHint : undefined,
  }));
}
// メニューの「記憶を確認」に出す内容。メンバー以外のグループと、メンバー以外のカテゴリは、
// 解放済みの記憶（または今のチャプターで必要な記憶）が1つもない間は表示しない。
export function readArchive(scene: Phaser.Scene) {
  const fresh = new Set<string>();
  function read(entries: MemoryEntry[]) {
    return entries.map(entry => {
      if (!isMemoryUnlocked(scene, entry.id))
        return null;
      if (isMemoryNew(scene, entry.id))
        fresh.add(entry.id);
      return {
        id: entry.id,
        title: entry.title,
        body: entry.content.replace(/^（仮）/, ""),
        corrupted: isMemoryCorrupted(scene, entry.id),
        markRead() {
          markMemoryViewed(scene, entry.id);
          fresh.delete(entry.id);
        },
      };
    });
  }
  function readGroup(group: MemoryGroup) {
    return { id: group.id, label: group.label, glyph: group.glyph, description: group.description ?? "", entries: read(group.entries), guides: readGuides(scene, group.entries) };
  }
  const categories = MEMORY_CATEGORIES.map(category => ({
    id: category.id,
    label: category.label,
    glyph: category.glyph,
    groups: category.groups.map(readGroup).filter(group =>
      category.id === "staff" || group.entries.some(Boolean) || group.guides.some(guide => guide.required)),
  })).filter(category => category.groups.length > 0);
  return { categories, fresh };
}

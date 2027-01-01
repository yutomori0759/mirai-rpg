import type Phaser from "phaser";
import { getGamePhase } from "../../phase/gamePhase";
import { MEMORY_CATEGORIES, isMemoryUnlocked, isMemoryNew, isMemoryCorrupted, markMemoryViewed, type MemoryEntry, type MemoryGroup } from "../memory";
// メニューで鍵マークと解放条件を見せるのは、その記憶が必要になるチャプターに入ってから。
function currentChapter(scene: Phaser.Scene): number | null {
  const match = /^chapter(\d+)/.exec(getGamePhase(scene));
  return match ? Number(match[1]) : null;
}
function readGuides(scene: Phaser.Scene, entries: MemoryEntry[]) {
  const chapter = currentChapter(scene);
  return entries.map((entry) => {
    const isCurrent = chapter !== null && chapter >= 3 && entry.requiredForChapter === chapter;
    return { required: isCurrent, clue: isCurrent ? entry.unlockHint : undefined };
  });
}
export const CORRUPTED_MEMORY_NOTE = "ミライのメモリが破損している。";
// 破損している記憶は、冒頭に破損の一文を足し、伏せ字の本文を見せる。
function readBody(scene: Phaser.Scene, entry: MemoryEntry): string {
  const content = entry.content.replace(/^（仮）/, "");
  if (!isMemoryCorrupted(scene, entry.id)) return content;
  return CORRUPTED_MEMORY_NOTE + "\n" + (entry.corruptedContent ?? content);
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
        body: readBody(scene, entry),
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

import { expect, it } from "vitest";
import { Notifications, durationMs } from "../ui/notifications";
it("通知は順番に出し、溜まった目的の更新は最後の1つだけを知らせる", () => {
  const q = new Notifications();
  q.updateObjective("initial");
  expect(q.current(0)).toBeNull();
  q.enqueue("memory", "A");
  q.enqueue("save", "B");
  q.updateObjective("old", true);
  q.updateObjective("new", true);
  q.updateObjective("new", true);
  expect(q.current(0)?.message).toBe("A");
  expect(q.current(durationMs - 1)?.message).toBe("A");
  expect(q.current(durationMs)?.message).toBe("B");
  expect(q.current(durationMs * 2)?.message).toBe("new");
  expect(q.current(durationMs * 3)).toBeNull();
});
it("目的のトーストは節目だけに出し、次の一手は目的欄だけを書き換える", () => {
  const q = new Notifications();
  q.updateObjective("initial");
  q.updateObjective("step");
  expect(q.current(0)).toBeNull();
  q.updateObjective("milestone", true);
  expect(q.current(0)?.message).toBe("milestone");
});
it("止めている間は通知を出さず、再開したら溜めていた分を出す", () => {
  const q = new Notifications();
  q.hold(true);
  q.enqueue("memory", "A");
  expect(q.current(0)).toBeNull();
  q.hold(false);
  expect(q.current(10)?.message).toBe("A");
});

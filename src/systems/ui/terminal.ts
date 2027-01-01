import type Phaser from "phaser";
import { readArchive } from "./archive";
import { isNarrationLine, type DialogueLine } from "../dialogue";
import { getDistortionWave, isDistortionWaveGaugeVisible } from "../distortionWave";
import { TIME_MACHINE_WAVE_THRESHOLD } from "../gameBalance";
import { getCalendarDateLabel, getDefaultLoopNo, getGamePhase, isOnMarch3, isDistortionWaveCounterVisible, isTimeTravelMenuItemVisible, getMovementLockedGuideText, isMovementLocked } from "../../phase/gamePhase";
import { breakdownStage, createBreakdown } from "./breakdown";
import { notifications, noticeTypes, durationMs, type NoticeKind } from "./notifications";
import { hasSaveSnapshot, savesThisLoop } from "../saveData";
import { createArtwork } from "./artwork";
import { getCurrentObjective } from "../objective";
import { isFirstRequiredMemoryGroup, isWaitingForRequiredMemoryCheck, markRequiredMemoryChecked, REQUIRED_MEMORY_CHECK_GUIDE_TEXT } from "../chapter3Progress";
import { isCorruptionCheckGroup } from "../chapter4Progress";
import { PROGRESS_KEYS } from "../progressKeys";
type Button = {
  x: number;
  y: number;
  w: number;
  h: number;
  action: () => void;
};
type Actions = {
  save: () => void;
  rewind: () => void;
  advance: (index: number) => void;
  examine: () => void;
};
const rooms: Record<string, string> = { MiraisRoomScene: "ミライの個室", SouthCorridorScene: "南廊下", SharedSpaceScene: "共有スペース", EastCorridorScene: "東廊下", NorthCorridorScene: "北廊下", TimeLabScene: "時間研究室", SpaceLabScene: "空間制御室", DevRoomScene: "開発室", OldLabScene: "博士の旧研究室" };
const staffIds = ['shizuku', 'tadayuki', 'sae', 'yuji', 'naoki', 'hikari', 'mirai'];
const individualPortraits = staffIds.filter(id => id !== 'mirai' && id !== 'hikari');

export function preloadTerminal(scene: Phaser.Scene) {
  if (!scene.textures.exists('terminal-art'))
    scene.load.image('terminal-art', 'assets/ui/portraits.webp');
  for (const id of individualPortraits) {
    if (!scene.textures.exists('portrait-' + id))
      scene.load.image('portrait-' + id, 'assets/ui/' + id + '.webp');
  }
  for (const id of [...individualPortraits, 'hikari']) {
    if (!scene.textures.exists('terminal-' + id))
      scene.load.image('terminal-' + id, 'assets/placeholder/characters/' + id + '/' + id + '.png');
  }
}
export function createTerminal(scene: Phaser.Scene, actions: Actions) {
  const key = 'terminal:' + scene.scene.key;
  const texture = scene.textures.createCanvas(key, 800, 600)!;
  const g = texture.context;
  const image = scene.add.image(0, 0, key).setOrigin(0).setScrollFactor(0).setDepth(92);
  const pics: Record<string, HTMLImageElement> = {};
  for (const id of individualPortraits)
    pics['portrait-' + id] = scene.textures.get('portrait-' + id).getSourceImage() as HTMLImageElement;
  for (const name of [...individualPortraits, 'hikari', 'down-idle', 'portrait']) {
    const id = name === 'portrait' ? 'terminal-art' : name === 'down-idle' ? 'mirai' : 'terminal-' + name;
    pics[name] = scene.textures.get(id).getSourceImage() as HTMLImageElement;
  }
  const hideHud = new URLSearchParams(location.search).get('hideHud') === '1';
  const roomName = rooms[scene.scene.key] ?? '研究所';
  const settings: number[] = scene.registry.get('terminalOptions') ?? [0, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1, 1];
  scene.registry.set('terminalOptions', settings);
  const loopNo: number = scene.registry.get('loopNo') ?? getDefaultLoopNo(getGamePhase(scene));
  const effects = createBreakdown(g, scene.game.canvas);
  const queue = notifications(scene);
  let stage = breakdownStage(savesThisLoop(scene));
  let lastNotice: object | undefined;
  let prompt = '';
  let mode = 'field', pos = 0, cat = 0, inside = false, slot = 0, time = 0, canTravel = false, dirty = true;
  let db = readArchive(scene), fresh = db.fresh;
  const positions: Record<string, number> = {}, targets: Button[] = [];
  let catId = 'staff';
  let speech: DialogueLine | null = null, partner = '', page = 0;
  let pages: string[][] = [];
  const render = () => { dirty = true; };
  const open = () => {
    db = readArchive(scene);
    fresh = db.fresh;
    cat = Math.max(0, db.categories.findIndex(category => category.id === catId));
    canTravel = isTimeTravelMenuItemVisible(getGamePhase(scene), getDistortionWave(scene));
    mode = 'main';
    pos = 0;
    inside = false;
    render();
  };
  const closeMenu = () => {
    if (mode === 'main' && stage >= 2 && settings[1]) effects.menuClosed(scene.time.now);
    mode = 'field';
    render();
  };

  function back() {
    if (mode === 'memory' && inside) {
      inside = false;
      render();
      return;
    }
    if (mode === 'main')
      return closeMenu();
    pos = mode === 'memory' ? rowsMain().findIndex(([, key]) => key === 'memory') : mode === 'settings' ? rowsMain().length - 1 : mode === 'rewind' ? 2 : 0;
    mode = 'main';
    render();
  }

  function rowsMain() {
    if (isWaitingForRequiredMemoryCheck(scene) || getGamePhase(scene) === 'chapter4_corruption_check')
      return [['記憶を確認', 'memory', '周回を越えて残った記憶を読み返します。']];
    return [['セーブ', 'save', '現在の状態を記録します。'], ['記憶を確認', 'memory', '周回を越えて残った記憶を読み返します。'], ...(canTravel ? [['タイムマシン起動', 'rewind', '記憶を残し、今日の朝へ戻ります。']] : []), ['設定', 'settings', '端末の表示と操作を調整します。']];
  }

  function rows(): string[][] {
    if (mode === 'main')
      return rowsMain();
    if (mode === 'settings')
      return [['文字サイズ', '標準', '大きめ'], ['端末のアニメーション', 'オフ', 'オン'], ['セーブ前の確認', 'オフ', 'オン']];
    return [[mode === 'save' ? 'セーブする' : '朝に戻る'], ['やめる']];
  }

  function ok() {
    if (mode === 'memory')
      return markRead();
    if (mode === 'settings') {
      settings[pos] = 1 - settings[pos];
      return render();
    }
    if (mode === 'main') {
      mode = rows()[pos][1];
      pos = 0;
      if (mode === 'memory')
        return tab(cat);
      if (mode !== 'save' || settings[2])
        return render();
    }
    if (pos === 1)
      return back();
    const action = mode === 'save' ? actions.save : actions.rewind;
    closeMenu();
    action();
  }

  function input(k: string) {
    if (k === 'back')
      return back();
    if (k === 'ok')
      return ok();
    const delta = k === 'up' || k === 'left' ? -1 : 1;
    const horizontal = k === 'left' || k === 'right';
    if (mode === 'memory')
      return horizontal ? tab(cat + delta) : select((inside ? slot : pos) + delta);
    if (mode === 'settings' && horizontal)
      return ok();
    pos = (pos + delta + rows().length) % rows().length;
    render();
  }
  const { ice, white, gray, line, navy, amber, font, text, label, sprite, icon, frame, cut, grad, circle, path, rect, trim, portrait, signal } = createArtwork(g, pics, () => settings[1] && stage < 3 ? time : 0, () => mode === 'talk', effects.scar);

  function hit(x: number, y: number, w: number, h: number, action: () => void, _i = -1) { targets.push({ x, y, w, h, action }); }

  function arc(x: number, y: number, r: number, a: number, b: number, c: string, l = 1) {
    g.beginPath();
    g.arc(x, y, r, a, b);
    g.strokeStyle = c;
    g.lineWidth = l;
    g.stroke();
  }

  function dial(cx: number, cy: number, r: number) {
    {
      for (let i = 0; i < 96; i++) {
        if (stage >= 2 && ((i > 18 && i < 27) || (i > 62 && i < 73))) continue;
        let a = i * Math.PI / 48;
        for (let d = 0; d < (i % 8 === 0 ? 5 : i % 4 === 0 ? 2 : 1); d++) {
          let u = r - d * 2;
          rect(cx + 2 * Math.round(Math.cos(a) * u / 2), cy + 2 * Math.round(Math.sin(a) * u / 2), 2, 2, stage && [58, 59, 76, 79, 84].includes(i) ? '#ff3547' : i % 4 ? '#76b2ca88' : '#93dfef');
        }
        if (i % 12 === 0)
          sprite('gem', cx + 88 * Math.cos(a), cy + 88 * Math.sin(a), 6, ice);
      }
      circle(cx, cy, 66, '', '#77d6ea40');
      return;
    }
  }

  function rail() {
    const L = 500, M = L + 20, W = 260;
    g.save();
    let shade = g.createLinearGradient(L - 40, 0, L, 0);
    shade.addColorStop(0, '#06112600');
    shade.addColorStop(1, '#04101b88');
    rect(L - 40, 0, 40, 600, shade);
    rect(L, 0, 300, 600, grad(0, 600, '#102941fa', '#071327f9'));
    rect(L, 0, 1.5, 600, '#66abbd');
    for (let yy of [12, 552])
      rect(L, yy, 3, 36, ice);
    rect(M, 0, 69, 3, ice);
    label('M E N U', M + 1, 32, 14, ice);
    effects.clock(715, 31, 14);
    icon('close', 762, 31, 20, gray);
    hit(736, 5, 60, 51, closeMenu);
    circle(562, 105, 42, '#284a65', '#76d7d8', 1.2);
    arc(562, 105, 46, 3.3, 4.65, ice, 2);
    arc(562, 105, 46, .18, 1.5, '#71bbcc', 1.5);
    g.save();
    g.beginPath();
    g.arc(562, 105, 40.8, 0, 7);
    g.clip();
    portrait(1, 562, 58, 183, true);
    g.restore();
    text('ミライ', 624, 90, 23, white);
    label('LOOP  ' + String(loopNo).padStart(2, '0'), 625, 120, 15, ice);
    rect(M, 173, W, 1, '#446579');
    rect(M, 172, 35, 2, '#74d6dc');
    const list = rows();
    list.forEach(([name, key], i) => {
      let y = 197 + 66 * i, on = pos === i, c = on ? navy : white;
      if (on) {
        g.save();
        g.shadowColor = '#65fbff33';
        g.shadowBlur = 20;
        cut(M, y, W, 54, grad(y, 54, '#abfff3', '#77dedf'), ice, 9);
        g.restore();
        sprite('cursor', 509, y + 27, 12, ice);
      }
      else
        cut(M, y, W, 54, '#142d46da', '#365672', 9);
      icon(key, M + 25, y + 27, 22, on ? navy : ice);
      text(name, M + 50, y + 27, settings[0] ? 20 : 18, c, on ? 700 : 550);
      if (unread(i))
        badge(M + 180, y + 27);
      icon('right', M + 240, y + 27, 16, on ? navy : gray);
      hit(M, y, W, 54, () => {
        pos = i;
        ok();
      }, i);
    });
    rect(M, 479, 2, 40, ice);
    wrap(list[pos][2], M + 12, 488, W - 16, settings[0] ? 16 : 15, 23, '#d4e7f6');
    rect(M, 545, W, 1, '#406077');
    for (let [x0, k, word] of [[M, 'Z', '決定'], [M + 169, 'X', '閉じる']] as const) {
      rect(x0, 560, 25, 24, '#19354d', 4, '#416580');
      label(k, x0 + 12, 573, 15, ice, 'center');
      text(word, x0 + 34, 572, 14, white);
      hit(x0 - 4, 547, 100, 53, k === 'Z' ? ok : closeMenu);
    }
    g.restore();
  }

  function unread(i: number) { return i === 1 && db.categories.some((_, idx) => records(idx).some(hasNew)); }

  function badge(x: number, y: number) { {
    rect(x, y - 9, 44, 18, amber);
    rect(x + 2, y - 11, 40, 22, amber);
    rect(x + 2, y + 8, 40, 3, '#e5a65e');
    label('NEW', x + 22, y, 13, '#493218', 'center');
  } }

  function wrap(str: string, x: number, y: number, width: number, size: number, height: number, c: string) {
    splitText(str, width, size).forEach((row, i) => text(row, x, y + i * height, size, c, 500));
  }
  const role = ['研究所の創設者', '56歳　研究者', '56歳　技術者', '37歳　エンジニア', '25歳　研究者', '23歳　研究者・技術者', '少女型アンドロイド'];
  const codes = staffIds.map(id => id.toUpperCase());
  function group(i = pos) { return db.categories[cat].groups[i]; }
  function records(i = cat) { return db.categories[i].groups.map(o => ({ label: o.label, items: o.entries.filter(Boolean), count: o.entries.length })); }

  function hasNew(o: {
    items: ({
      id: string;
    } | null)[];
  }) { return o.items.some(e => e && fresh.has(e.id)); }

  function tab(n: number) {
    inside = false;
    let len = db.categories.length;
    cat = (n + len) % len;
    catId = db.categories[cat].id;
    select(positions[catId] ?? 0);
  }

  function select(i: number) {
    let n = inside ? group().entries.length : records().length;
    if (inside)
      slot = (i + n) % n;
    else
      pos = positions[catId] = (i + n) % n;
    readFocused();
    render();
  }

  function readFocused() {
    if (!inside)
      return;
    group().entries[slot]?.markRead();
  }

  function enterMember(i: number, j?: number) {
    pos = positions[catId] = i;
    inside = true;
    const member = group(i);
    const firstFresh = member.entries.findIndex(e => e && fresh.has(e.id));
    const firstClue = member.entries.findIndex((e, k) => !e && member.guides[k].required);
    slot = j ?? Math.max(0, firstFresh >= 0 ? firstFresh : firstClue);
    if (isFirstRequiredMemoryGroup(member.id))
      markRequiredMemoryChecked(scene);
    if (getGamePhase(scene) === 'chapter4_corruption_check' && isCorruptionCheckGroup(member.id))
      scene.registry.set(PROGRESS_KEYS.corruptionChecked, true);
    readFocused();
    render();
  }

  function markRead() {
    if (!inside)
      return enterMember(pos);
  }

  function counter(n: number, max: number) { return String(n).padStart(2, '0') + ' / ' + String(max).padStart(2, '0'); }

  function archive() {
    let list = records(), o = list[pos], current = group(), staff = db.categories[cat].id === 'staff', dim = '#93b3c9', hair = '#30556b', overview = !inside, a = current.entries, guides = current.guides, idx = inside ? slot : pos, e = a[overview ? 0 : idx], unreadNow = e && fresh.has(e.id), got = a.filter(Boolean).length, slots = a.length, hint = staff && inside && pos === 5 && slot === 2 && !!a[1];
    const guide = overview ? undefined : guides[idx];
    rect(0, 0, 800, 600, '#0613266b');
    icon('memory', 40, 40, 31, ice);
    text('記憶を確認', 69, 39, 25, white, 700);
    label('M E M O R Y', 219, 42, 13, ice);
    label('LOOP  ' + String(loopNo).padStart(2, '0'), 694, 41, 15, ice, 'right');
    cut(735, 21, 40, 40, '#10293e', hair, 8);
    icon('close', 755, 41, 20, white);
    hit(725, 12, 64, 55, back);
    let n = db.categories.length, tw = 752 / n;
    db.categories.forEach(({ label: title, glyph }, i) => {
      let l = 24 + tw * i, on = i === cat, c = on ? ice : '#b0c4d6', f = 17;
      frame(l + 5, 80, tw - 10, 42, on ? '#17495c' : '#0d2337', on ? '#6ccdcf' : '#335770', 4);
      let xx = l + (tw - title.length * f - 29) / 2;
      icon(glyph, xx + 7, 102, 18, c);
      text(title, xx + 23, 102, f, c, on ? 700 : 500);
      if (records(i).some(hasNew))
        sprite('gem', l + tw - 14, 91, 10, amber);
      hit(l, 77, tw, 51, () => tab(i));
    });
    let start = Math.floor(idx / 7) * 7;
    if (inside) {
      icon('back', 38, 155, 17, ice);
      text(staff ? 'メンバー一覧' : '一覧へ', 55, 155, 14, ice);
      hit(21, 132, 145, 40, back);
    }
    else
      text(db.categories[cat].label, 28, 155, 14, dim);
    label(overview ? counter(pos + 1, list.length) : counter(got, slots), 265, 156, 14, dim, 'right');
    let visibleRows = overview ? list : a;
    visibleRows.slice(start, start + 7).forEach((_, k) => {
      let i = start + k, yy = 177 + 50 * k, sel = idx === i, fc = sel ? navy : white;
      if (sel) {
        cut(24, yy, 246, 44, grad(yy, 44, '#a4fbf3', '#74d9db'), ice, 7);
        sprite('cursor', 12, yy + 22, 13, ice);
      }
      else {
        frame(24, yy, 246, 44, '#112a40', '#203d54', 4);
        rect(24, yy + 43, 246, 1, '#2d485c');
      }
      if (overview) {
        let r = list[i];
        let src = staff && pics[staffIds[i] === 'mirai' ? 'down-idle' : staffIds[i]];
        if (src) {
          g.save();
          g.beginPath();
          g.rect(31, yy + 3, 36, 38);
          g.clip();
          g.imageSmoothingEnabled = false;
          g.drawImage(src, 31, yy + 4, 34, 51);
          g.restore();
        }
        else
          icon(group(i).glyph, 49, yy + 22, 20, sel ? navy : ice);
        text(r.label, 77, yy + 22, settings[0] ? 19 : 17, fc, sel ? 700 : 550);
        if (group(i).guides.some((guideItem, k) => guideItem.required && !group(i).entries[k]))
          sprite('key', 172, yy + 22, 15, sel ? '#8a4b0f' : amber);
        if (hasNew(r))
          badge(194, yy + 22);
        icon('right', 252, yy + 22, 15, sel ? navy : dim);
      }
      else {
        let r = a[i];
        let c = sel ? navy : r ? ice : '#8ca6b9';
        label(String(i + 1).padStart(2, '0'), 37, yy + 23, 14, c);
        if (guides[i]?.required)
          sprite('key', 180, yy + 22, 15, sel ? '#8a4b0f' : amber);
        if (!r) {
          icon('lock', 81, yy + 21, 19, c);
          text('未解放', 103, yy + 22, 15, c);
          for (let j = 0; j < 7; j++)
            path([[207 + j * 6, yy + 28], [213 + j * 6, yy + 16]], '', sel ? '#428898' : '#345269', 2);
        }
        else {
          let title = staff && i === 0 ? 'プロフィール' : r.title;
          text(title.length > 12 ? title.slice(0, 11) + '…' : title, 68, yy + 22, title.length > 10 ? 14 : 16, r.corrupted ? '#d56365' : fc, sel ? 700 : 500);
          if (fresh.has(r.id))
            circle(253, yy + 22, 4, sel ? '#ae520d' : amber);
        }
      }
      hit(23, yy - 2, 248, 47, () => overview ? enterMember(i) : select(i));
    });
    if (start > 0)
      label('▲', 147, 166, 11, ice, 'center');
    if (start + 7 < visibleRows.length)
      label('▼', 147, 533, 11, ice, 'center');
    cut(288, 144, 488, 385, '#0a1e32f5', '#44778a', 13);
    g.save();
    g.beginPath();
    g.rect(289, 145, 486, 118);
    g.clip();
    let gr = g.createLinearGradient(288, 144, 776, 263);
    gr.addColorStop(0, '#184059');
    gr.addColorStop(1, '#102a43');
    rect(289, 145, 486, 118, gr);
    for (let i = 0; i < 17; i++)
      rect(300 + i * 30, 145, 1, 118, '#82ffed09');
    for (let i = 0; i < 4; i++)
      rect(289, 155 + i * 30, 486, 1, '#82ffed09');
    dial(681, 224, 78);
    if (staff && pos >= 5) {
      portrait(pos === 6 ? 1 : 0, 682, 136, 257, true);
    }
    else if (staff)
      drawResearcher(staffIds[pos], 675, 141, 263, true);
    else
      icon(current.glyph, 681, 211, 54, ice);
    g.restore();
    label(staff ? codes[pos] : current.id.toUpperCase(), 314, 171, 13, ice);
    text(o.label, 313, 205, Math.min(26, Math.floor(288 / o.label.length)), white, 700);
    if (staff)
      text(role[pos], 315, 240, 15, '#c3dce9', 500);
    else
      text(db.categories[cat].label, 315, 240, 15, gray, 500);
    rect(289, 262, 486, 1, '#6395a3');
    trim();
    if (overview) {
      icon('book', 325, 291, 18, ice);
      text(staff ? 'プロフィール' : '概要', 345, 291, 17, ice);
      wrap(staff ? e?.body ?? "" : current.description, 315, 320, 430, settings[0] ? 19 : 17, 26, white);
      text('記憶の解放状況', 315, 398, 15, dim);
      label(counter(got, slots), 747, 398, 15, ice, 'right');
      const step = Math.min(63, 441 / slots), size = step - 9;
      a.forEach((r, j) => {
        const broken = r?.corrupted;
        let xx = 315 + j * step, required = guides[j]?.required, c = broken ? '#ff858e' : r ? ice : required ? amber : dim;
        cut(xx, 420, size, 50, broken ? '#3a1622' : r ? '#154454' : '#10283e', broken ? '#d56365' : required ? amber : r ? '#63c8c6' : hair, 6);
        if (required && !r)
          sprite('key', xx + size / 2, 445, 20, amber);
        else
          icon(r ? 'book' : 'lock', xx + size / 2, 445, 23, c);
        // 破損した記憶は、赤いひび割れを重ねる。
        if (broken)
          path([[xx + 8, 424], [xx + size / 2 - 2, 440], [xx + size / 2 + 4, 446], [xx + size - 10, 466]], '', '#ff5a67', 2);
        if (r && fresh.has(r.id))
          sprite('star', xx + 46, 428, 10, amber);
        hit(xx, 414, 61, 62, () => enterMember(pos, j));
      });
      text('記憶を開く', 704, 500, 15, ice, 600, 'right');
      icon('right', 733, 500, 17, ice);
      hit(290, 264, 480, 263, () => enterMember(pos));
    }
    else {
      let num = String(idx + 1).padStart(2, '0');
      label('MEMORY   /   ' + num, 315, 294, 14, e ? ice : dim);
      if (unreadNow)
        badge(701, 294);
      if (guide?.required) {
        sprite('key', 520, 294, 14, amber);
        text('チャプター進行に必要', 534, 294, 14, amber, 600);
      }
      if (e) {
        if (e.corrupted)
          text("メモリ破損", 510, 294, 15, "#ff858e");
        if (inside)
          text(staff && idx === 0 ? 'プロフィール' : e.title, 315, 331, Math.min(21, Math.floor(400 / e.title.length)), white, 700);
        let size = settings[0] ? 19 : 17;
        const top = inside ? 368 : 332;
        while (size > 12 && splitText(e.body, 405, size).length * (size + 5) > 505 - top)
          size--;
        wrap(e.body, 315, top, 405, size, size + 5, white);
      }
      else if (guide?.clue) {
        icon('lock', 520, 345, 38, amber);
        text('解放条件', 520, 385, 17, amber, 600, 'center');
        splitText(guide.clue, 380, 16).forEach((row, i) => text(row, 520, 418 + i * 24, 16, white, 500, 'center'));
      }
      else {
        icon('lock', 520, 351, 43, hint ? amber : dim);
        text(hint ? '手がかり' : 'この記憶はまだ開けません', 520, 398, 17, hint ? amber : dim, 600, 'center');
        if (hint)
          text('ヒカリは、どんなお菓子が好きなのかな。', 520, 434, 16, white, 500, 'center');
      }
      rect(736, 284, 1, 212, hair);
      let h = Math.min(30, 196 / slots);
      a.forEach((r, j) => {
        rect(750, 290 + j * h, 7, h - 5, r ? ice : '#29465a', 1);
        if (j === idx)
          rect(743, 290 + j * h, 3, h - 5, amber);
      });
      label(counter(got, slots), 760, 508, 13, ice, 'right');
    }
    rect(0, 547, 800, 53, '#071427f7');
    rect(0, 547, 800, 1, hair);
    label('← →', 24, 574, 17, ice);
    text('カテゴリ', 65, 573, 14, white);
    label('↑ ↓', 163, 574, 17, ice);
    text('選択', 204, 573, 14, white);
    if (overview) {
      cut(349, 556, 156, 34, '#1d3849', '#6998a1', 6);
      label('Z', 366, 574, 15, ice);
      text('記憶を開く', 392, 573, 15, white);
      hit(337, 549, 177, 50, markRead);
    }
    else if (!e) {
      icon('lock', 378, 574, 18, dim);
      text('未解放', 400, 574, 14, dim);
    }
    else {
      icon('check', 387, 574, 16, dim);
      text('既読', 407, 574, 14, dim);
    }
    label('X', 637, 574, 16, ice);
    text(inside ? '一覧へ' : 'メニューへ', 659, 573, 15, white);
    icon('back', 761, 573, 18, ice);
    hit(621, 548, 179, 52, back);
  }

  function sub() {
    text('設定', 65, 147, 25, white);
    rows().forEach(([name, k, v], i) => {
      let y = 198 + i * 85, on = pos === i, c = on ? navy : white;
      cut(65, y, 670, 65, on ? ice : '#112941', line);
      text(name, 94, y + 33, 20, c);
      text('‹   ' + (settings[i] ? v : k) + '   ›', 704, y + 33, 18, c, 600, 'right');
      hit(65, y, 670, 65, () => {
        pos = i;
        ok();
      }, i);
    });
  }

  function hud() {
    if (hideHud)
      return;
    const phase = getGamePhase(scene), show = isDistortionWaveGaugeVisible(scene, isDistortionWaveCounterVisible(phase)), wave = getDistortionWave(scene);
    cut(18, 18, show ? 334 : 158, 65, '#0e1a30ef', line);
    effects.clock(41, 49, 16);
    label(getCalendarDateLabel(phase), 61, 40, 16, white);
    label('LOOP  ' + String(loopNo).padStart(2, '0'), 64, 63, 14, ice);
    if (show) {
      rect(178, 30, 1, 40, line);
      text('歪曲波', 193, 38, 14, ice);
      label(String(wave), 336, 39, 20, ice, 'right');
      signal(193, 54, 141, 8, ice, Math.min(wave, TIME_MACHINE_WAVE_THRESHOLD));
      if (stage) rect(266, 29, 30, 2, '#ff3547');
      if (stage >= 2) {
        for (let i = 0; i < 10; i++) {
          rect(232 + i * 3, 51 - (i % 4) * 2, 3, 2, '#ff3547');
          rect(277 + i * 4, 56 + i % 4, 4, 2, '#ff3547');
        }
        rect(248, 49, 6, 12, '#170316');
      }
      for (let i = 0; i < 24; i++)
        rect(194 + i * 6, 67, 4, 5, i < Math.round(wave * 24 / TIME_MACHINE_WAVE_THRESHOLD) ? ice : '#415168');
    }
    if (mode !== 'field')
      return;
    cut(18, 93, 148, 32, '#0c192fee', line);
    sprite('star', 37, 109, 13, ice);
    text(roomName, 52, 109, 15);
    if (prompt) {
      const w = Math.max(142, 60 + 16 * prompt.length);
      cut(580 - w, 540, w, 40, '#0b1c32ee', line);
      label('Z', 596 - w, 560, 15, ice);
      text(prompt, 620 - w, 560, 16, white);
      hit(580 - w, 540, w, 40, actions.examine);
    }
    const waitsForSaeMemory = isWaitingForRequiredMemoryCheck(scene);
    const guide = isMovementLocked(phase) ? getMovementLockedGuideText(phase)
      : waitsForSaeMemory ? REQUIRED_MEMORY_CHECK_GUIDE_TEXT : getCurrentObjective(scene).text;
    if (guide) {
      const lines = splitText(guide, prompt ? 310 : 540, 15);
      cut(18, 561 - 21 * lines.length, prompt ? 340 : 560, 21 * lines.length + 20, '#0b1c32ee', line);
      lines.forEach((v, i) => text(v, 30, 581 - (lines.length - i) * 21, 15, white, 500));
    }
    if (!isMovementLocked(phase) && !waitsForSaeMemory) {
      cut(595, 494, 186, 40, '#0b1c32ee', line);
      label('X', 608, 514, 15, ice);
      text('長押しでダッシュ', 634, 514, 15);
    }
    cut(595, 540, 186, 40, '#0b1c32ee', line);
    label('ENTER', 608, 560, 15, ice);
    text('メニュー', 676, 560, 16);
    hit(590, 534, 208, 64, open);
  }

  function splitText(value: string, width: number, size: number) {
    let out: string[] = [], row = '';
    g.font = '500 ' + size + 'px ' + font;
    for (const ch of value) {
      if (ch === '\n' || g.measureText(row + ch).width > width) {
        out.push(row);
        row = '';
      }
      if (ch !== '\n')
        row += ch;
    }
    if (row || !out.length)
      out.push(row);
    return out;
  }

  function drawResearcher(id: string, center: number, top: number, height: number, lit: boolean) {
    const art = pics['portrait-' + id];
    const width = height * art.width / art.height;
    g.save();
    g.imageSmoothingEnabled = true;
    g.globalAlpha = lit ? 1 : .86;
    g.filter = lit ? 'none' : 'brightness(56%) saturate(68%)';
    g.drawImage(art, center - width / 2, top, width, height);
    g.restore();
  }

  function show(line: DialogueLine, other: string) {
    speech = line;
    partner = other;
    page = 0;
    mode = 'talk';
    pos = 0;
    pages = [];
    const lines = splitText(line.text, 635, settings[0] ? 25 : 22);
    for (let i = 0; i < lines.length; i += 3)
      pages.push(lines.slice(i, i + 3));
    render();
  }

  function advance() {
    if (!speech)
      return;
    if (page + 1 < pages.length) {
      page++;
      render();
      return;
    }
    actions.advance(pos);
  }

  function choices() { return page + 1 === pages.length ? speech?.choices ?? [] : []; }

  function changeChoice(delta: number) {
    const n = choices().length;
    if (n) {
      pos = (pos + delta + n) % n;
      render();
    }
  }

  function dialogue() {
    if (!speech)
      return;
    const { speakerName: name, portraitKey: id } = speech;
    const answers = choices(), choice = answers.length > 0;
    rect(0, 0, 800, 600, grad(0, 600, '#11102a66', '#16132895'));
    const narration = isNarrationLine(speech);
    const npc = id === 'mirai' ? partner : id;
    if (!narration) {
      if (npc === 'hikari')
        portrait(0, choice ? 118 : 151, 80, 557, id === 'hikari');
      else if (pics['portrait-' + npc])
        drawResearcher(npc, choice ? 124 : 155, 82, 548, id === npc);
      if (id === 'mirai' || partner === 'mirai')
        portrait(1, choice ? 676 : 647, 78, 544, id === 'mirai');
    }
    cut(34, 427, 732, 145, grad(427, 145, '#102238cc', '#0a1026f2'), '#86dee6', 14);
    if (name) {
      const w = Math.max(161, name.length * 21 + 114);
      cut(46, 387, w, 40, '#11273ef5', '#88dae1', 9);
      sprite('star', 68, 407, 15, ice);
      text(name, 86, 407, 21, white);
      if (pics[id] || id === 'mirai')
        label(id.toUpperCase(), 32 + w, 408, 11, ice, 'right');
    }
    rect(48, 455, 2, 57, '#9cefff5c');
    const lines = pages[page];
    lines.forEach((v, i) => text(v, 63, (lines.length === 3 ? 460 : 476) + i * 36, settings[0] ? 25 : 22, narration ? amber : white, 500));
    if (!choice) {
      for (let i = 0; i < 4; i++)
        rect(716 + i * 2, 540 + i * 2, 16 - i * 4, 2, ice);
      hit(0, 0, 800, 600, advance);
      return;
    }
    const start = Math.floor(pos / 4) * 4;
    answers.slice(start, start + 4).forEach((item, k) => {
      const i = k + start, y = 251 - 36 * Math.min(answers.length, 4) + k * 72, on = pos === i;
      const w = Math.min(680, Math.max(322, item.label.length * 21 + 100)), x = 400 - w / 2;
      // 紫の選択肢：ミライの記憶になく、観測者だけが知っている答え。
      const accent = item.tone === 'observer' ? '#c48bff' : ice;
      cut(x, y, w, 56, on ? accent : item.tone === 'observer' ? '#21123af0' : '#0c1a32f0', on ? accent : item.tone === 'observer' ? '#8e5fd0' : line);
      if (on)
        sprite('cursor', x - 12, y + 28, 16, accent);
      label(String(i + 1).padStart(2, '0'), x + 20, y + 28, 15, on ? navy : accent);
      rect(x + 54, y + 14, 1, 28, line);
      text(item.label, x + 72, y + 28, Math.min(21, Math.floor((w - 85) / item.label.length)), on ? navy : white);
      hit(x, y, w, 56, () => {
        pos = i;
        advance();
      });
    });
  }

  function confirm() {
    const save = mode === 'save';
    cut(182, 148, 436, 304, '#0a1d33f5', '#669cae', 14);
    icon(save ? 'save' : 'rewind', 219, 187, 25, ice);
    text(save ? 'セーブ' : 'タイムマシン起動', 246, 187, 22, white);
    rect(206, 220, 388, 1, line);
    text(save ? '現在の状態を記録しますか？' : '今日の朝へ戻りますか？', 206, 262, 20, white, 550);
    text(save && hasSaveSnapshot(scene) ? '前回の記録を上書きします。' : save ? roomName + '　／　' + getCalendarDateLabel(getGamePhase(scene)) : (isOnMarch3(getGamePhase(scene)) ? '2445年3月3日　朝' : '2445年3月2日　朝'), 206, 305, 16, gray, 500);
    rows().forEach(([name], i) => {
      let x = 206 + i * 201, on = i === pos;
      cut(x, 371, 187, 53, on ? ice : '#142b43', on ? ice : line);
      text(name, x + 93, 397, 18, on ? navy : white, 650, 'center');
      hit(x, 371, 187, 53, () => {
        pos = i;
        ok();
      });
    });
  }

  function notify(kind: NoticeKind, message: string) {
    queue.enqueue(kind, message);
    render();
  }

  function toast(kind: NoticeKind, message: string, ageMs: number) {
    const [key, heading] = noticeTypes[kind];
    const compact = mode === 'memory';
    const width = compact ? 280 : 314;
    const size = compact ? 14 : 16;
    const lines = splitText(message, width - 76, size);
    const height = (compact ? 58 : 68) + (lines.length - 1) * 20;
    const x = mode === 'main' ? 20 : compact ? 327 : mode === 'save' ? (800 - width) / 2 : 782 - width;
    const y = compact ? 10 : 18;
    const tint = kind === 'memory' ? amber : ice;
    const alpha = settings[1] ? Math.min(1, ageMs / 165, (durationMs - ageMs) / 280) : 1;
    g.save();
    g.globalAlpha = alpha;
    g.translate(Math.round(14 * (1 - alpha)), 0);
    cut(x, y, width, height, '#081929fa', '#5794a9');
    rect(x + 1, y + 10, 3, height - 20, tint);
    rect(x + 14, y + height / 2 - 18, 36, 36, '#1b384c');
    icon(key, x + 32, y + height / 2, 23, tint);
    text(heading, x + 64, y + 18, 14, tint, 700);
    lines.forEach((row, i) => text(row, x + 64, y + (compact ? 37 : 47) + i * 20, size, white, 500));
    if (settings[1]) rect(x + 8, y + height - 4, Math.round((width - 19) * (1 - ageMs / durationMs)), 2, tint);
    g.restore();
  }

  function draw(now: number) {
    const next = breakdownStage(savesThisLoop(scene));
    const phase = getGamePhase(scene);
    const objective = getCurrentObjective(scene);
    queue.updateObjective(objective.text, objective.isMilestone);
    const notice = queue.current(now);
    const interval = notice ? 50 : next >= 2 || isDistortionWaveGaugeVisible(scene, isDistortionWaveCounterVisible(phase)) ? 110 : 500;
    if (!dirty && stage === next && lastNotice === notice?.item && (!settings[1] || now - time < interval))
      return;
    stage = next;
    lastNotice = notice?.item;
    effects.update(stage, now, !!settings[1]);
    time = now;
    dirty = false;
    targets.length = 0;
    g.clearRect(0, 0, 800, 600);
    if (mode === 'field' || mode === 'talk') {
      dialogue();
      hud();
    }
    else if (mode === 'main') {
      rect(0, 0, 800, 600, '#07142b18');
      rail();
      hit(0, 0, 499, 600, closeMenu);
    }
    else if (mode === 'settings') {
      rect(0, 0, 800, 600, '#061326ee');
      sub();
      text('X　メニューへ', 580, 530, 18, ice);
      hit(550, 485, 240, 100, back);
    }
    else if (mode === 'memory') {
      rect(0, 0, 800, 600, '#061326eb');
      archive();
    }
    else {
      rect(0, 0, 800, 600, '#07142b66');
      confirm();
    }
    if (notice) toast(notice.kind, notice.message, notice.ageMs);
    effects.finish(mode);
    texture.refresh();
  }

  function click(x: number, y: number) {
    if (dirty)
      return;
    targets.find(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h)?.action();
  }
  return { image, notify, open, setPrompt(message: string) { if (prompt !== message) {
      prompt = message;
      render();
    } }, closeMenu, show, advance, changeChoice, click, input, draw, refresh: render, mainMenuLabels: () => rowsMain().map(([label]) => label),
    hide() {
      speech = null;
      closeMenu();
    },
    get menuOpen() { return mode !== 'talk' && mode !== 'field'; },
    destroy() { effects.destroy(); scene.textures.remove(key); }
  };
}

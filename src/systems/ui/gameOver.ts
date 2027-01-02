import Phaser from "phaser";
import { chooseEffect, createHistory } from "../capture";

const record = createHistory();
export const captureSound = "capture-error";

export function createGameOver(scene: Phaser.Scene, removeActors: () => void) {
  const mode = chooseEffect(Math.random());
  const { detections, elapsed } = record(performance.now());
  const key = "contact-" + scene.scene.key;
  const texture = scene.textures.createCanvas(key, 1200, 900)!;
  const g = texture.context,
    pi = Math.PI;
  const image = scene.add
    .image(0, 0, key)
    .setOrigin(0)
    .setDisplaySize(800, 600)
    .setScrollFactor(0)
    .setDepth(10000)
    .setVisible(false);
  scene.cameras.main.ignore(image);
  let stage = 0,
    done = false,
    count = 0,
    next = 0,
    groupX = 0,
    groupY = 0,
    released = false,
    age = 0,
    ready = false;
  function bar(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function bong(i: number) {
    if (scene.cache.audio.exists(captureSound))
      scene.sound.play(captureSound, { volume: i === 0 ? 0.16 : i < 8 ? 0.09 : i < 30 ? 0.06 : 0.045 });
  }
  function quiet() {
    scene.sound.removeByKey(captureSound);
  }
  function dialog(kind: number) {
    let el = document.createElement("canvas");
    el.width = 408;
    el.height = 156;
    let h = el.getContext("2d")!;
    const rect = (x: number, y: number, w: number, d: number, v: string | CanvasGradient) => {
        h.fillStyle = v;
        h.fillRect(x, y, w, d);
      },
      text = (v: string, x: number, y: number, font: string, col: string) => {
        h.font = font;
        h.fillStyle = col;
        h.fillText(v, x, y);
      };
    rect(4, 4, 404, 152, "#08071587");
    rect(0, 0, 402, 150, "#292838");
    rect(0, 0, 400, 148, "#fff");
    rect(2, 2, 398, 146, "#747480");
    rect(2, 2, 396, 144, "#cacacd");
    const gr = h.createLinearGradient(5, 0, 395, 0);
    gr.addColorStop(0, "#00017b");
    gr.addColorStop(1, "#1d56a4");
    rect(5, 5, 390, 28, gr);
    text(kind === 3 ? "MIRAI.EXE" : "INTERFACE_0.EXE", 13, 26, "bold 18px monospace", "white");
    rect(367, 9, 23, 21, "#222");
    rect(367, 9, 21, 19, "#fff");
    rect(369, 11, 19, 17, "#c9c9cb");
    function cross(x: number, y: number, r: number, w: number, col: string) {
      h.beginPath();
      h.moveTo(x - r, y - r);
      h.lineTo(x + r, y + r);
      h.moveTo(x - r, y + r);
      h.lineTo(x + r, y - r);
      h.strokeStyle = col;
      h.lineWidth = w;
      h.stroke();
    }
    cross(378, 19, 5, 2, "black");
    function disc(x: number, y: number, r: number, v: string) {
      h.beginPath();
      h.arc(x, y, r, 0, pi * 2);
      h.fillStyle = v;
      h.fill();
    }
    disc(47, 83, 22, "#773443");
    disc(45, 81, 22, "#c91821");
    cross(45, 81, 10, 6, "white");
    if (kind === 3) {
      text(
        "MIRAI.EXE は応答していません。",
        80,
        86,
        'bold 18px "Noto Sans CJK JP","Yu Gothic",sans-serif',
        "#181822",
      );
    } else {
      text(
        ["Connection lost.", "Subject recovered.", "Observer disconnected."][kind],
        88,
        73,
        "bold 20px sans-serif",
        "#181822",
      );
      text(
        ["0x00000000   /   MIRAI", "0x00000000   /   NO SIGNAL", "0x00000000   /   LOST"][kind],
        89,
        100,
        "16px monospace",
        "#383846",
      );
    }
    rect(17, 122, 365, 1, "#84848c");
    rect(17, 123, 365, 1, "#fff");
    text("INTERFACE_0     :     FATAL ERROR", 18, 140, "12px monospace", "#555563");
    return el;
  }
  const windows = [0, 1, 2, 3].map(dialog);
  function spawn(mute: boolean) {
    let i = count++,
      x = 399,
      y = 255;
    if (i > 0 && i <= 7) {
      x += i * 22;
      y += i * 19;
    } else if (i > 7) {
      let j = i - 8,
        group = Math.floor(j / 5),
        step = j % 5;
      let ax = [26, 705, 25, 655, 320, 120, 530][group % 7],
        ay = [37, 390, 390, 15, 202, 228, 112][group % 7];
      if (group >= 7) {
        ax = -100 + Math.random() * 1020;
        ay = -140 + Math.random() * 800;
      }
      if (!step) {
        groupX = ax;
        groupY = ay;
      }
      x = groupX + step * 17;
      y = groupY + step * 16;
    }
    g.drawImage(windows[i < 7 ? 0 : i % 2 ? 0 : 2], Math.round(x), Math.round(y));
    if (!mute && (i < 35 || i % 2 === 0)) bong(i);
    next += i === 0 ? 1030 : i < 8 ? 154 - 8 * i : i < 20 ? 80 : i < 55 ? 48 : 57 + Math.random() * 31;
  }
  const msg = "あなたの観測は許可されていません。";
  function label(text: string, x: number, y: number, size: number, color = "#eff7ff", font = "monospace") {
    g.fillStyle = color;
    g.font = "bold " + size + "px " + font;
    g.fillText(text, x, y);
  }
  function empty(p: number) {
    if (!released) {
      released = true;
      removeActors();
    }
    g.clearRect(0, 0, 1200, 900);
    bar(0, 0, 1200, 900, "#080c225c");
    const holes = [
      [0, 0, 142, 90],
      [940, 52, 136, 68],
      [291, 336, 102, 231],
      [991, 449, 209, 64],
      [136, 480, 81, 120],
      [765, 292, 57, 52],
      [560, 20, 93, 37],
      [646, 571, 26, 89],
      [0, 308, 81, 7],
      [808, 86, 29, 178],
      [503, 429, 86, 23],
      [1084, 12, 116, 12],
      [26, 176, 192, 5],
      [912, 390, 45, 18],
      [342, 46, 75, 9],
      [229, 611, 86, 49],
    ];
    for (let i = 0; i < holes.length; i++) {
      let [x, y, w, h] = holes[i],
        r = Math.max(0, Math.min(1, p * 2.7 - i * 0.1));
      if (!r) continue;
      bar(x, y, w, Math.ceil(h * r), "#010105");
      if (i % 3 === 2) {
        bar(x - 1, y, 1, h * r * 0.74, "#ff2077");
        bar(x + w, y, 1, h * r * 0.52, "#49e5e6");
      }
    }
  }
  function bevel(x: number, y: number, w: number, h: number) {
    for (const [i, lo, hi] of [
      [0, "#171717", "#dedede"],
      [2, "#797979", "#fff"],
    ] as const) {
      bar(x + i, y + i, w - 2 * i, h - 2 * i, lo);
      bar(x + i, y + i, w - 2 * i - 2, h - 2 * i - 2, hi);
    }
    bar(x + 4, y + 4, w - 8, h - 8, "#c0c0c0");
  }

  function okButton() {
    g.save();
    bar(514, 370, 172, 54, "#111");

    bevel(516, 372, 168, 50);

    g.setLineDash([2, 2]);
    g.lineWidth = 1;
    g.strokeStyle = "#111";
    g.strokeRect(524.5, 380.5, 151, 33);
    g.fillStyle = "#101010";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "24px Arial,sans-serif";
    g.fillText("OK", 600, 398);
    g.restore();
  }
  function notice(message = msg, caption = "Error", info = false) {
    g.save();
    bar(0, -120, 1200, 900, "#03051095");
    bar(204, 222, 806, 235, "#0007");
    bevel(197, 214, 806, 232);
    const title = g.createLinearGradient(204, 0, 996, 0);
    title.addColorStop(0, "#09246b");
    title.addColorStop(1, "#a7cdf1");
    bar(204, 221, 792, 37, title);
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.font = "bold 24px Arial,sans-serif";
    g.fillStyle = "white";
    g.fillText(caption, 212, 240);
    bevel(960, 225, 32, 29);
    function cross(x: number, y: number, r: number, w: number, color: string) {
      g.beginPath();
      g.moveTo(x - r, y - r);
      g.lineTo(x + r, y + r);
      g.moveTo(x + r, y - r);
      g.lineTo(x - r, y + r);
      g.lineWidth = w;
      g.strokeStyle = color;
      g.stroke();
    }
    cross(976, 239, 7, 3, "#161616");
    if (info) {
      const blue = g.createRadialGradient(253, 292, 3, 268, 311, 38);
      blue.addColorStop(0, "#67c8ff");
      blue.addColorStop(0.6, "#1760bd");
      blue.addColorStop(1, "#062b72");
      g.beginPath();
      g.arc(268, 311, 37, 0, 2 * pi);
      g.fillStyle = blue;
      g.fill();
      g.fillStyle = "#fff";
      g.font = "bold 62px Georgia,serif";
      g.fillText("i", 258, 314);
    } else {
      const red = g.createRadialGradient(256, 295, 3, 268, 311, 38);
      red.addColorStop(0, "#ff6237");
      red.addColorStop(0.76, "#db2009");
      red.addColorStop(1, "#8c1102");
      g.beginPath();
      g.arc(268, 311, 37, 0, 2 * pi);
      g.fillStyle = red;
      g.fill();
      cross(269, 313, 16, 11, "#ad2111");
      cross(268, 311, 16, 10, "white");
    }
    g.fillStyle = "#111";
    g.font = 'bold 34px "Noto Sans CJK JP","Yu Gothic",sans-serif';
    g.fillText(message, Math.round(655 - Math.min(646, g.measureText(message).width) / 2), 312, 646);
    g.restore();
    okButton();
  }
  function flood(dt: number, muted = false) {
    if (dt >= next) {
      let burst = 0;
      while (dt >= next && burst++ < 4) {
        spawn(muted || burst > 1);
      }
      if (dt - next > 120) next = dt + 60;
    }
  }
  function buffer(w: number, h: number) {
    const a = document.createElement("canvas");
    a.width = w;
    a.height = h;
    return a;
  }
  const still = buffer(1200, 900);
  function terminal(d: number) {
    if (!stage && d >= 530) {
      stage = 1;
      bong(0);
    }
    g.drawImage(still, 0, 0);
    const severity = Math.min(1, d / 1700);
    for (let i = 0; i < 22; i++) {
      const y = 27 + i * 5;
      const offset = Math.round(Math.sin(i * 27 + Math.floor(d / 133)) * severity * 43);
      g.drawImage(still, 27, y, 500, 5, 27 + offset, y, 500, 5);
      if (i % 3 === 0) bar(27, y, Math.round(severity * 460), 2, i % 2 ? "#ff466c" : "#070514");
    }
    done = d >= 3860;
    if (d < 740) return;
    // The same captured frame breaks into fixed bands, with the HUD failing independently.
    const p = Math.min(1, (d - 740) / 3120);
    for (let i = 0; i < 60; i++) {
      const y = i * 15,
        left = y < 120 ? 355 : 0;
      const k = ((i * 71) % 43) / 43,
        shift = Math.round((k - 0.5) * p * p * 480);
      if (p > k * 0.66 + 0.04) {
        bar(left, y, 1200 - left, 15, "#020208");
        const width = Math.floor((1200 - left) * Math.max(0, 1 - p * (0.83 + k * 0.5)));
        if (width > 0) {
          const x = left + Math.floor((1200 - left - width) * k);
          g.drawImage(still, x, y, width, 15, x + shift, y, width, 15);
          bar(x + shift, y, width, 1, i % 2 ? "#8beae8" : "#933f6a");
        }
      }
    }
    for (let i = 0; i < 37; i++) {
      const x = (i * 383) % 1200,
        y = (i * 179) % 900;
      const a = Math.max(0, Math.min(1, (p - i / 65) * 3));
      if (a === 0) continue;
      bar(x, y, Math.floor((80 + (i % 5) * 50) * a), Math.ceil((30 + (i % 6) * 36) * a), "#010106");
      if (i % 3 === 0) bar(x, y, 2, Math.ceil(45 * a), "#b52356");
    }
    if (p > 0.74) {
      const w = Math.ceil((600 * (p - 0.74)) / 0.26);
      bar(0, 0, w, 900, "#010106");
      bar(1200 - w, 0, w, 900, "#010106");
      if (p < 1) bar(w, 0, 2, 900, "#62b8ca");
    }
    if (p === 1) {
      bar(0, 0, 1200, 900, "#010106");
      for (const [x, y, w, c] of [
        [217, 0, 1, "#342042"],
        [218, 0, 1, "#133646"],
        [817, 495, 2, "#512037"],
        [811, 543, 1, "#125668"],
      ] as const)
        bar(x, y, w, 900 - y, c);
    }
  }
  function timeSince(sec: number | null) {
    if (sec === null) return "記録なし";
    if (sec < 1) return "1秒以内";
    const h = Math.floor(sec / 3600),
      m = Math.floor(sec / 60) % 60;
    return (h ? h + "時間" : "") + (m || h ? m + "分" : "") + (sec % 60) + "秒前";
  }
  const jp = '"Noto Sans CJK JP","Yu Gothic",sans-serif';
  function report(history: boolean, d: number) {
    const tick = history ? 1 : 1 + Math.min(16, Math.max(0, Math.floor((d - 900) / 148)));
    if (stage === tick) return;
    if (!stage) bong(0);
    stage = tick;
    g.save();
    g.translate(300, history ? 202 : 230);
    const H = history ? 256 : 198;
    bar(6, 6, 600, H, "#08071588");
    bevel(0, 0, 600, H);
    const blue = g.createLinearGradient(6, 0, 594, 0);
    blue.addColorStop(0, "#030377");
    blue.addColorStop(1, "#2b629e");
    bar(6, 6, 588, 32, blue);
    label(
      history ? "INTERFACE_0  -  Warning" : tick > 12 ? "INTERF#CE_0.EXE" : "INTERFACE_0.EXE",
      15,
      29,
      19,
      "white",
    );
    bevel(564, 10, 25, 24);
    label("×", 570, 29, 20, "#151515");
    if (history) {
      g.beginPath();
      g.moveTo(55, 58);
      g.lineTo(87, 114);
      g.lineTo(23, 114);
      g.closePath();
      g.fillStyle = "#ffda32";
      g.fill();
      g.strokeStyle = "#53401a";
      g.lineWidth = 2;
      g.stroke();
      label("!", 44, 107, 41, "#211c18");
      label(
        detections === 1 ? "脅威が検出されました。" : "同一の脅威が検出されました。",
        107,
        98,
        27,
        "#16161a",
        jp,
      );
      for (const [i, key, v] of [
        [0, "検出回数", detections + "回"],
        [1, "前回の検出", timeSince(elapsed)],
      ] as const) {
        label(key, 111, 149 + i * 34, 21, "#32323a", jp);
        label(v, 274, 149 + i * 34, 21, "#14141c", jp);
      }
    } else {
      g.beginPath();
      g.arc(55, 96, 28, 0, 2 * pi);
      g.fillStyle = "#cd2114";
      g.fill();
      label("×", 40, 109, 46, "white");
      const initial = "サーバーとの接続が切断されました。",
        final = "縺ゅ↑縺溘�縺また縺薙％縺ｫ縺�繧";
      for (let i = 0; i < initial.length; i++) {
        const rank = (i * 7) % 17,
          mid = i === 7 || i === 8;
        const corrupt = mid ? tick >= 14 : tick > rank + 1 || tick === 17;
        const ch = corrupt ? final[i] : initial[i];
        label(ch, 108 + i * 27, 106, 26, mid && corrupt ? "#000" : tick === 17 ? "#55545a" : "#17171d", jp);
      }
    }
    bar(19, H - 47, 562, 2, "#84848c");
    bar(19, H - 45, 562, 2, "white");
    label(
      history
        ? "INTERFACE_0   /   DETECTION HISTORY"
        : tick > 9
          ? "0x00000000   /   0xFFFD"
          : "0x00000000   /   MIRAI",
      21,
      H - 16,
      16,
      "#454550",
    );
    g.restore();
    done = history || tick === 17;
  }
  function lost(dt: number) {
    if (done || dt < 540) return;
    const d = dt - 540;
    if (mode === 1) {
      g.setTransform(1, 0, 0, 1, 0, 120);
      if (!stage) {
        spawn(false);
        stage = 1;
      }
      if (d < 1750) return;
      const p = Math.min(1, (d - 1750) / 1450);
      g.resetTransform();
      empty(p);
      done = p === 1;
      return;
    }
    if (mode === 4) return terminal(d);
    g.setTransform(1, 0, 0, 1, 0, 120);
    if (mode === 14 || mode === 15) return report(mode === 15, d);
    if (mode === 5 || mode === 10) {
      if (mode === 5) {
        if (d < 3200) return;
        g.drawImage(windows[3], 399, 255);
      } else {
        if (d < 480) return;
        notice("処理は正常に完了しました。", "Information", true);
      }
      done = true;
      return;
    }
    if (d < 4750) {
      flood(d);
      return;
    }
    quiet();
    if (mode === 7) {
      g.drawImage(still, 0, -120);
      notice();
      stage = 3;
    }
    done = true;
  }

  function snapshot() {
    still.getContext("2d")!.drawImage(scene.game.canvas, 0, 0, 1200, 900);
    g.drawImage(still, 0, 0);
    texture.refresh();
    image.setVisible(true);
    ready = true;
  }
  scene.game.events.once(Phaser.Core.Events.POST_RENDER, snapshot);
  function destroy() {
    scene.game.events.off(Phaser.Core.Events.POST_RENDER, snapshot);
    quiet();
    image.destroy();
    scene.textures.remove(key);
  }
  return {
    destroy,
    update(deltaMs: number) {
      if (!ready || done) return;
      age += deltaMs;
      g.resetTransform();
      const lastStage = stage,
        lastCount = count;
      lost(age);
      if (mode === 4 || released || stage !== lastStage || count !== lastCount || done) texture.refresh();
    },
    accepts(pointer?: Phaser.Input.Pointer) {
      if (mode !== 7) return true;
      return (
        stage === 3 &&
        !!pointer &&
        pointer.leftButtonDown() &&
        Math.abs(pointer.x * 1.5 - 600) <= 86 &&
        Math.abs(pointer.y * 1.5 - 517) <= 27
      );
    },
    needsOK: mode === 7,
    get complete() {
      return done;
    },
  };
}

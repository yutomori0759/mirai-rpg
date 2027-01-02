import type Phaser from "phaser";

let sequence = 0;
export function createShadow(scene: Phaser.Scene, x: number, y: number) {
  const texture = scene.textures.createCanvas("lcd-shadow-" + ++sequence, 144, 240)!;
  const g = texture.context,
    s = Math.sin,
    pi = Math.PI;
  const shape = scene.add
    .image(x, y, texture.key)
    .setOrigin(0.5, 70 / 80)
    .setDisplaySize(48, 80);
  shape.once("destroy", () => scene.textures.remove(texture.key));
  function ellipse(x: number, y: number, w: number, h: number, color: string) {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, pi * 2);
    g.fill();
  }
  const black = "#010105",
    spectrum = ["#ff285b", "#ff8235", "#ffec77", "#58ff75", "#24fff8", "#3373ff", "#873efc", "#ff4cde"];
  function bar(x: number, y: number, w: number, h: number, color: string) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function fault(x: number, y: number, len: number, amount: number, u: number, flip: number) {
    g.save();
    g.translate(x, y);
    g.scale(flip, 1);
    g.globalAlpha *= amount;
    const colors = [
      "#612374",
      "#ff39bd",
      "#201750",
      "#0c1223",
      "#496bff",
      "#4bffff",
      "#002611",
      "#97f566",
      "#fff263",
      "#ff314f",
      "#2c112c",
      "#fa90ff",
    ];
    colors.forEach((color, i) => {
      let top = i < 4 ? i * 0.8 : 3 + 0.32 * i * i;
      let v = Math.max(1, len - top - ((i * 13) % 9) * 0.7);
      bar(i * 0.46, top, 0.47, v, color);
    });
    for (let i = 0; i < 22; i++) bar(0, (i * len) / 22, 5, 0.32, "#03021688");
    for (let i of [1, 4, 9]) bar(i * 0.46, 3 + i * 0.21, 0.32, len * 0.92 + 4 * s(u + i), "#ffffff8a");
    g.restore();
  }
  function paint(t: number, dx: number, dy: number) {
    const u = t,
      z = Math.round(11 * s(u * 1.2) + dy * 10);
    g.clearRect(0, 0, 144, 240);
    g.save();
    g.scale(3, 3);
    g.translate(24, 44);
    ellipse(0, 27, 19, 4, "#14102666");
    bar(-13, -40, 26, 69, black);
    fault(14, -41, 61, 1, u, -1);
    bar(-13, -40, 0.5, 69, "#42ffebbd");
    g.save();
    g.translate(-13, 29);
    g.scale(1, -1);
    fault(-0.8, 0, 27, 1, u, 1);
    g.restore();
    for (let i = 0; i < 8; i++) bar(6 + i * 1.12, -40, 1.12, 26 - i * 2 + s(i) * 4, spectrum[i]);
    for (let i = 0; i < 8; i++) bar(-14 + i * 0.8, 29, 0.8, -15 + i * 1.25, spectrum[7 - i]);
    for (let i = 0; i < 8; i++) bar(13 + i * 0.39, -40, 0.4, 17 - i * 0.9 + 2 * s(u + i), spectrum[i]);
    bar(10, -41, 0.45, 73, "#9ef9ff");
    bar(15, -25, 0.45, 43, "#ff2ca1");
    bar(-9, -39, 0.4, 40, "#602580");

    let gaze = dx * 8;
    {
      bar(-13, z - 1.4, 26, 3, black);
      bar(-13, z - 0.4, 26, 0.54, "#c54271");
      bar(-13, z + 0.65, 26, 0.54, "#33b2ee");
    }
    bar(-13, z, 26, 0.8, "#fffef3");
    ellipse(gaze, z, 1.9, 1.9, "#fff");
    g.restore();
  }

  let last = -Infinity;
  function animate(now: number, player: { x: number; y: number }) {
    if (now - last < 50) return;
    last = now;
    const angle = Math.atan2(player.y - shape.y, player.x - shape.x);
    paint(now / 1000 + phase, Math.cos(angle), Math.sin(angle));
    texture.refresh();
  }
  const phase = sequence * 1.27;
  animate(0, { x, y });
  return { shape, animate };
}

import { CAPTURE_BREAKDOWN_STAGE_COUNTS } from "../distortionWaveThresholds";
export function breakdownStage(count: number) {
  return CAPTURE_BREAKDOWN_STAGE_COUNTS.filter((threshold) => count >= threshold).length;
}
export function createBreakdown(g: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
  const crimson = '#ff3547', white = '#edf8ff', ice = '#89f4ee';
  let stage = 0, time = 0, echoUntil = 0, animated = false;
  const originalFilter = canvas.style.filter;
  const moving = () => animated;

  function update(next: number, now: number, animate: boolean) {
    time = now;
    animated = animate;
    if (stage !== next) {
      stage = next;
      canvas.style.filter = stage === 3 ? 'url(#collapse-red)' : originalFilter;
    }
  }

  function rect(x: number, y: number, w: number, h: number, c: string | CanvasGradient) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }

  function clock(cx: number, cy: number, r: number) {
    const n = stage, now = moving() && stage !== 3 ? time : 0;
    for (let i = 0; i < 36; i++) {
      let bad = n && [3, 4, 15, 21, 29].includes(i);
      if (n >= 2 && ((i > 5 && i < 10) || (i > 21 && i < 26) || n === 3 && i % 3 === 0))
        continue;
      let a = i * Math.PI / 18, l = i % 3 ? 2 : 4;
      for (let h = 0; h < l; h += 2)
        rect(Math.round(cx + (r - h) * Math.cos(a)), Math.round(cy + (r - h) * Math.sin(a)), 2, 2, bad ? crimson : i % 3 ? '#6997b2' : ice);
    }
    let a = stage === 3 ? -1.92 : (Math.floor(now / 1000) % 60) * Math.PI / 30 - 1.57;
    for (let i = 0; i < r - 4; i += 1)
      rect(Math.round(cx + Math.cos(a) * i), Math.round(cy + Math.sin(a) * i), 2, 2, n >= 2 ? crimson : ice);
    rect(cx - 1, cy - 1, 4, 4, white);
  }

  function scar(x: number, y: number, w: number, h: number) {
    if (!stage || w < 95)
      return;
    let red = stage === 1 ? '#f65365' : crimson;
    let k = Math.floor((x + y + w) % 9), a = x + Math.floor(w * (.56 + k * .023));
    for (let i = 0; i < stage + 1; i++)
      rect(a + i * 5, y - 2, 3, stage === 1 ? 3 : 5, red);
    if (stage === 1) {
      rect(x + w - 3, y + 8, 3, Math.min(16, h * .3), red);
      return;
    }
    g.save();
    let shift = moving() ? Math.round(Math.sin(time / 460 + k) * 2) : 0;
    rect(x - 6, y + 6, 2, h * .57, red);
    rect(x + 7, y - 6, w * .34, 2, '#f13448ad');
    rect(x + w + 3, y + h * .46, 3, h * .34, '#ee2048');
    rect(a - 18, y - 5, 16 + shift, 9, '#070713');
    rect(a - 30, y + 3, 22, 2, red);
    rect(x + 12, y + h - 4, w * .3, 8, '#09050f');
    rect(x + 6 + shift, y + h - 1, w * .18, 2, red);
    if (stage === 3) {
      for (let i = 0; i < 6; i++) {
        let u = x + Math.floor((w - 23) * ((i * 53 + k * 17) % 97) / 97), v = i % 2 ? y + h - 3 : y - 4;
        rect(u, v, 11 + i, 7, '#04030a');
        rect(u - 7, v + 4, 9, 2, white);
      }
      rect(x + w - 4, y + 8, 9, 12, '#080207');
      rect(x + w - 10, y + 15, 21, 2, red);
    }
    g.restore();
  }

  function tear(x: number, y: number, w: number, h: number, shift: number) {
    g.drawImage(g.canvas, x, y, w, h, x + shift, y, w, h);
  }

  function finish(mode: string) {
    if (!stage)
      return;
    const n = stage, phase = moving() ? Math.floor(time / 480) : 0;
    if (n >= 2 && mode === 'field' && time < echoUntil && moving()) {
      g.save();
      g.globalAlpha = .45 * (echoUntil - time) / 680;
      rect(494, 0, 4, 600, crimson);
      g.strokeStyle = crimson;
      g.lineWidth = 2;
      for (let i = 0; i < 3; i++)
        g.strokeRect(515, 196 + i * 66, 262, 54);
      g.restore();
    }
    if (n === 1) {
      if (mode === 'main') {
        rect(499, 110, 3, 51, crimson);
        rect(521, 0, 19, 3, crimson);
        rect(525, 173, 33, 2, crimson);
      }
      let fog = g.createRadialGradient(380, 260, 130, 380, 260, 493);
      fog.addColorStop(0, '#67001200');
      fog.addColorStop(1, '#a400162f');
      rect(0, 0, 800, 600, fog);
      return;
    }
    if (n === 2) {
      let fog = g.createRadialGradient(400, 300, 172, 400, 300, 500);
      fog.addColorStop(0, '#79051b28');
      fog.addColorStop(1, '#90001a70');
      g.fillStyle = fog;
      g.fillRect(0, 0, 800, 600);
      rect(0, 0, 800, 600, '#7b00130d');
    }
    if (mode === 'talk') {
      for (let [x, y] of [[2, 245], [582, 236]]) {
        tear(x, y, 207, 3, n === 3 ? 10 : 4);
        tear(x, y + 7, 201, 2, -6);
        if (n === 3) {
          tear(x, y - 14, 206, 7, -12);
          rect(x, y - 3, 156, 2, '#e80021aa');
        }
      }
    }
    if (mode === 'main') {
      rect(497, 0, 3, 600, crimson);
      tear(512, 99, 99, 4, 8);
      tear(499, 170, 295, 3, -8);
      for (let i = 0; i < 8; i++)
        rect(494 - i % 3 * 4, 56 + 60 * i, 7 + i * 2, 2, crimson);
    }
    if (mode === 'memory')
      tear(607, 205, 157, 3, 6);
    let points = mode === 'memory' ? [74, 136, 266, 540] : mode === 'main' ? [149, 183, 397, 470, 542] : mode === 'talk' ? [92, 134, 365, 422, 578] : [91, 141, 331, 464, 530];
    for (let [i, y] of points.entries()) {
      let x = (i * 167 + 35) % 590, d = n === 3 ? 14 : 5;
      tear(x, y, 180, n === 3 ? 4 : 2, i % 2 ? d : -d);
      rect(x + 23, y - 1, n === 3 ? 111 : 37, 1, '#ff263da6');
      if (n === 3)
        rect(x - 19, y + 4, 72, 2, '#06030b');
    }
    if (moving() && phase % 8 === 2)
      tear(18, points[phase % points.length], 760, 3, 7);
    for (let j = 0; j < 600; j += 4)
      rect(0, j, 800, 1, n === 3 ? '#10000635' : '#15071616');
  }
  return {
    update, scar, clock, finish,
    menuClosed(now: number) { echoUntil = now + 680; },
    destroy() { canvas.style.filter = originalFilter; }
  };
}

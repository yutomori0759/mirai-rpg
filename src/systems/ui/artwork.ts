import { MEMORY_CATEGORY_LABELS } from "../memory";
type Paint = string | CanvasGradient;
export function createArtwork(g: CanvasRenderingContext2D, pics: Record<string, HTMLImageElement>, getTime: () => number, isDialogue: () => boolean, damageFrame: (x: number, y: number, w: number, h: number) => void) {
  const font = '"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif', mono = 'Consolas,"Courier New",monospace';
  const latinAlphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:/-'.split(''), latinColumns = '7e1111117e 7f49494936 3e41414122 7f4141221c 7f49494941 7f09090901 3e4149497a 7f0808087f 00417f4100 2040413f01 7f08142241 7f40404040 7f020c027f 7f0408107f 3e4141413e 7f09090906 3e4151215e 7f09192946 4649494931 01017f0101 3f4040403f 1f2040201f 7f2018207f 6314081463 0304780403 6151494543 3e5149453e 00427f4000 6251494946 2241494936 1814127f10 2745454539 3e49494932 0171090503 3649494936 264949493e 0060600000 0036360000 6010080403 0808080808'.split(' ');
  const glyphCache = new Map<string, HTMLCanvasElement>();

  function dotType(a: string | number, x: number, y: number, z: number, c: string, align: CanvasTextAlign, f: string, b: number) {
    let str = String(a), isLatin = f === mono && /^[A-Z0-9 .:/-]+$/.test(str);
    if (!isLatin && ((b === 500 && !Object.values(MEMORY_CATEGORY_LABELS).includes(str)) || str.length > 16 || /[。！？]/.test(str)))
      return false;
    let key = [str, z, c, b, isLatin].join('|'), tile = glyphCache.get(key);
    if (!tile) {
      if (glyphCache.size > 400)
        glyphCache.clear();
      let d = document.createElement('canvas'), ctx = d.getContext('2d', { willReadFrequently: true })!;
      if (isLatin) {
        d.width = 6 * str.length - 1;
        d.height = 7;
        ctx.fillStyle = c;
        Array.from(str).forEach((ch, i) => {
          let cols = latinColumns[latinAlphabet.indexOf(ch)];
          if (!cols)
            return;
          for (let j = 0; j < 5; j++)
            for (let k = 0; k < 7; k++)
              if (parseInt(cols.slice(j * 2, j * 2 + 2), 16) & (1 << k))
                ctx.fillRect(i * 6 + j, k, 1, 1);
        });
      }
      else {
        let size = z > 20 ? 18 : 16;
        let spec = '700 ' + size + 'px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
        ctx.font = spec;
        d.width = Math.ceil(ctx.measureText(str).width) + 2;
        d.height = size + 4;
        ctx.font = spec;
        ctx.textBaseline = 'middle';
        ctx.fillStyle = c;
        ctx.fillText(str, 1, d.height / 2);
        let pixels = ctx.getImageData(0, 0, d.width, d.height);
        for (let i = 3; i < pixels.data.length; i += 4) {
          let v = pixels.data[i];
          pixels.data[i] = v < 49 ? 0 : v < 105 ? 110 : 255;
        }
        ctx.putImageData(pixels, 0, 0);
      }
      tile = d;
      glyphCache.set(key, d);
    }
    let scale = isLatin ? Math.max(1, Math.round(z * .21) / 2) : z / (tile.height - 4);
    let W = Math.round(tile.width * scale * 2) / 2, H = Math.round(tile.height * scale * 2) / 2;
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(tile, Math.round(2 * (x - (align === 'center' ? W / 2 : align === 'right' ? W : 0))) / 2, Math.round(2 * y - H) / 2, W, H);
    g.restore();
    return true;
  }

  function text(a: string | number, x: number, y: number, z: number, c = '#fff', b = 600, align: CanvasTextAlign = 'left', f = font) {
    if (dotType(a, x, y, z, c, align, f, b))
      return;
    g.fillStyle = c;
    g.font = b + ' ' + z + 'px ' + f;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillText(String(a), x, y);
  }

  function rect(x: number, y: number, w: number, h: number, c: Paint, r = 0, stroke = '', l = 1) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    paint(c, stroke, l);
  }

  function paint(c: Paint, b: string, l = 1) {
    if (c) {
      g.fillStyle = c;
      g.fill();
    }
    if (b) {
      g.strokeStyle = b;
      g.lineWidth = l;
      g.stroke();
    }
  }

  function path(ps: number[][], c: Paint, b = '', l = 1) {
    g.beginPath();
    for (let [i, p] of ps.entries())
      i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]);
    if (c)
      g.closePath();
    paint(c, b, l);
  }
  const tiles: Record<string, string> = {
    hour: '1ff 082 082 0fe 07c 038 010 038 044 092 0ba 0fe 1ff',
    lock: '038 044 082 082 082 1ff 1ff 1ef 1ef 1ff 0fe',
    book: '000 38e 451 421 421 421 421 421 7af 0f8 020',
    memory: '020 0d8 306 401 306 0d8 421 306 0d8 421 306 0d8 020',
    lab: '0f8 050 050 050 088 088 104 3fe 3de 7ff 7ff',
    person: '070 088 088 088 070 000 0f8 104 202 202 3fe',
    world: '0f8 154 28a 489 489 7ff 489 489 28a 154 0f8',
    right: '008 010 020 040 020 010 008',
    close: '101 082 044 028 010 028 044 082 101',
    back: '010 008 004 002 7ff 002 004 008 010',
    save: '3ff 28b 48b 4fb 401 401 5fd 505 57d 505 7ff',
    settings: '00c 7fb 00c 000 180 6ff 180 000 018 7f7 018',
    check: '000 100 080 040 021 012 00c',
    star: '010 010 038 07c 1ff 07c 038 010 010',
    cursor: '003 00f 03f 0ff 03f 00f 003',
    gem: '038 07c 0fe 1ff 0fe 07c 038'
  };

  function sprite(key: string, x: number, y: number, z: number, c: string) {
    let rows = tiles[key].split(' ').map(k => parseInt(k, 16)), w = Math.floor(Math.log2(Math.max(...rows))) + 1, h = rows.length, d = Math.max(1, Math.round(z * 1.8 / Math.max(w, h)) / 2);
    let left = Math.round(2 * x - d * w) / 2, top = Math.round(2 * y - d * h) / 2;
    g.save();
    for (let i = 0; i < h; i++)
      for (let j = 0; j < w; j++)
        if (rows[i] >> j & 1) {
          let v = c;
          if (c !== navy && ['book', 'lock', 'save', 'lab', 'cursor'].includes(key)) {
            if (i > h - 3)
              v = c === amber ? '#d78a50' : c === ice ? '#4eb7c8' : '#64839e';
            if (i === Math.floor(h / 2) && key === 'lock')
              v = c === amber ? '#fff2ce' : '#c9f8ff';
          }
          g.fillStyle = v;
          g.fillRect(left + j * d, top + i * d, d, d);
        }
    g.restore();
  }

  function frame(x: number, y: number, w: number, h: number, c: Paint, b: string, _r: number) {
    let on = b === ice, big = h > 110, u = 4, n = big ? 3 : h < 43 ? 1 : 2;
    function edge(X: number, Y: number, W: number, H: number) {
      let p = [[X, Y + n * u]];
      for (let j = 1; j <= n; j++)
        p.push([X + j * u, Y + (n - j + 1) * u], [X + j * u, Y + (n - j) * u]);
      p.push([X + W, Y], [X + W, Y + H - n * u]);
      for (let j = 1; j <= n; j++)
        p.push([X + W - j * u, Y + H - (n - j + 1) * u], [X + W - j * u, Y + H - (n - j) * u]);
      p.push([X, Y + H]);
      return p;
    }
    g.save();
    g.shadowBlur = 0;
    let t = 2;
    if (isDialogue()) {
      let ring = new Path2D();
      for (let arr of [edge(x - 5, y - 5, w + 10, h + 11), edge(x, y, w, h)]) {
        arr.forEach(([a, b], i) => i ? ring.lineTo(a, b) : ring.moveTo(a, b));
        ring.closePath();
      }
      g.save();
      g.clip(ring, 'evenodd');
    }
    {
      path(edge(x - 4, y - 4, w + 8, h + 9), '#050e20');
      path(edge(x - 3, y - 3, w + 6, h + 6), on ? '#337d96' : '#182b40');
    }
    path(edge(x - t, y - t, w + 2 * t, h + 2 * t), b || line);
    if (isDialogue())
      g.restore();
    path(edge(x, y, w, h), c);
    g.clip();
    {
      rect(x, y, w, 2, on ? '#d4fff7' : '#42708a');
      rect(x, y + h - 3, w, 3, on ? '#49b6bb' : '#061329');
      rect(x, y, 2, h, on ? '#aafff9' : '#32526c');
      {
        rect(x + w - 3, y, 3, h, on ? '#4597a7' : '#0b182c');
        rect(x + n * u, y, Math.min(21, w / 4), 2, on ? '#f5fffe' : '#7bafbf');
        if (big) {
          for (let k = 0; k < 3; k++)
            rect(x + w - 22 - k * 7, y + h - 9, 4, 3, '#57869a');
        }
      }
      if (big) {
        rect(x + 6, y + h - 9, 15, 3, gray);
        rect(x + 6, y + h - 21, 3, 15, gray);
      }
    }
    g.restore();
    damageFrame(x, y, w, h);
  }

  function trim() {
    {
      for (let j = 0; j < 3; j++)
        rect(290 + j * 6, 265, 4, 4, j === 0 ? ice : line);
      for (let j = 0; j < 3; j++)
        rect(758 + j * 6, 265, 4, 4, j === 2 ? ice : line);
      for (let j = 0; j < 3; j++)
        rect(333 + j * 6, 38, 3, 3, j ? line : ice);
    }
  }

  function cut(x: number, y: number, w: number, h: number, c: Paint, b: string, r = 10) { frame(x, y, w, h, c, b, r); }

  function grad(y: number, h: number, a: string, b: string) {
    let q = g.createLinearGradient(0, y, 0, y + h);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    return q;
  }

  function circle(x: number, y: number, r: number, c: string, b = '', l = 1) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    paint(c, b, l);
  }

  function signal(x: number, y: number, w: number, h: number, c: string, wave: number) {
    let pts = [];
    for (let j = 0; j <= w; j++) {
      let u = (j * 2 / w - getTime() / 2100 % 1 + 10) % 1;
      let p = Math.exp(-((u - .48) ** 2) * 380) * Math.sin((u - .475) * 51) * 1.4;
      pts.push([x + j, y + (Math.sin(u * 6.28) * .1 + Math.sin(u * 18.85) * .085 + p) * h * (.44 + wave / 150)]);
    }
    g.save();
    g.shadowBlur = 7;
    g.shadowColor = c;
    {
      for (let j = 0; j < w; j += 2) {
        let a = Math.round(pts[j][1] / 2) * 2, b = Math.round(pts[Math.min(w, j + 2)][1] / 2) * 2;
        rect(x + j, Math.min(a, b), 2, Math.abs(a - b) + 2, c);
      }
    }
    ;
    g.restore();
  }

  function portrait(id: number, center: number, top: number, size: number, lit: boolean) {
    if (!pics.portrait)
      return;
    g.save();
    g.translate(center - size * (id ? .72 : .22), top);
    g.scale(size / 460, size / 460);
    path(id ? [[218, 0], [460, 0], [460, 460], [213, 460], [202, 368], [218, 300]] : [[0, 0], [218, 0], [218, 300], [202, 368], [213, 460], [0, 460]], '#00000000');
    g.clip();
    g.globalAlpha = lit ? 1 : .86;
    g.filter = lit ? 'none' : 'brightness(56%) saturate(68%)';
    g.drawImage(pics.portrait, 0, 0, 460, 460);
    g.restore();
  }
  const ice = '#89f4ee', white = '#edf8ff', gray = '#a0bace', line = '#396178', navy = '#0a1b31', amber = '#ffda99';
  const icons: Record<string, string> = {
    save: 'M4 3H17L21 7V21H3V3Z M7 3V10H16V3 M7 21V14H17V21 M13 6V7',
    memory: 'M12 2L22 7L12 12L2 7Z M2 12L12 17L22 12 M2 17L12 22L22 17',
    rewind: 'M3 10A9 9 0 1 1 5 18 M3 4V10H9 M12 6V12L16 15',
    settings: 'M2 6H7 M11 6H22 M2 12H14 M18 12H22 M2 18H5 M9 18H22 M7 4H11V8H7Z M14 10H18V14H14Z M5 16H9V20H5Z',
    pin: 'M12 22Q4 13 4 9A8 8 0 1 1 20 9Q20 13 12 22 M15 9A3 3 0 1 0 9 9A3 3 0 1 0 15 9',
    close: 'M5 5L19 19 M19 5L5 19', back: 'M10 5L3 12L10 19 M3 12H21', right: 'M9 5L16 12L9 19',
    lock: 'M5 10H19V21H5Z M8 10V7A4 4 0 0 1 16 7V10 M12 14V17',
    book: 'M12 6Q6 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q18 2 12 6V21',
    check: 'M3 12L9 18L21 5', person: 'M16 7A4 4 0 1 0 8 7A4 4 0 1 0 16 7 M4 21V19C4 11 20 11 20 19V21Z',
    lab: 'M8 2H16 M10 2V9L3 20Q3 22 5 22H19Q21 22 21 20L14 9V2 M7 14H17',
    world: 'M22 12A10 10 0 1 0 2 12A10 10 0 1 0 22 12 M2 12H22 M12 2Q3 12 12 22Q21 12 12 2',
    shadow: 'M2 16L6 16L9 4L13 21L16 10L19 16H22'
  };

  function icon(key: string, x: number, y: number, z: number, c: string) {
    if (tiles[key])
      return sprite(key, x, y, z, c);
    g.save();
    g.translate(x - z / 2, y - z / 2);
    g.scale(z / 24, z / 24);
    g.strokeStyle = c;
    g.lineWidth = 1.8;
    g.lineJoin = g.lineCap = 'round';
    g.stroke(new Path2D(icons[key]));
    g.restore();
  }

  function label(txt: string, x: number, y: number, size = 13, c = gray, align: CanvasTextAlign = 'left') { text(txt, x, y, size, c, 600, align, mono); }
  return { ice, white, gray, line, navy, amber, font, text, label, sprite, icon, frame, cut, grad, circle, path, rect, trim, portrait, signal };
}

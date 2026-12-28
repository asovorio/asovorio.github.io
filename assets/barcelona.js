/*
 * Barcelona, seen from the sea at sunset. A small stage composed for each viewport,
 * painted on integer coordinates. The toolbar clock reads local Barcelona time.
 * Engine adapted, with permission, from London by Alex Melendez Ramos (mele0.github.io).
 */
(() => {
  'use strict';
  const canvas = document.getElementById('skyline');
  const display = canvas.getContext('2d', { alpha: false });
  const tau = Math.PI * 2,
    { round, floor, sin, cos, max, min, abs, sqrt } = Math;
  const ink = '#101322';
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const time = document.getElementById('time');
  let W, H, bank, narrow, small, night, sun, deck, spots;
  let g, random, bg, city, crossing, foreground, skyLights, water, windows, clouds;
  let active = false,
    paused = false,
    stamp = null,
    elapsed = 0,
    frame = -1,
    request = 0;
  let minute = '';
  function seed(n) {
    let a = n;
    random = (m) => {
      a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
      return floor((a * m) / 4294967296);
    };
  }
  function rect(x, y, w, h, c) {
    if (w < 0.5 || h < 0.5) return;
    g.fillStyle = c;
    g.fillRect(round(x), round(y), round(w), round(h));
  }
  function dot(x, y, c) {
    rect(x, y, 1, 1, c);
  }
  function line(x, y, x1, y1, c, width = 1) {
    const n = max(1, round(abs(x1 - x)), round(abs(y1 - y)));
    for (let i = 0; i <= n; i++) rect(x + ((x1 - x) * i) / n, y + ((y1 - y) * i) / n, width, width, c);
  }
  function ball(x, y, r, c) {
    r = round(r);
    for (let j = -r; j <= r; j++) {
      const n = floor(sqrt((r + 0.32) ** 2 - j * j));
      rect(x - n, y + j, 2 * n + 1, 1, c);
    }
  }
  function roof(x, y, w, h, c) {
    for (let i = 0; i < h; i++) {
      const d = floor((((w - 1) / 2) * i) / h);
      rect(x - d, y - h + i, 1 + d * 2, 1, c);
    }
  }
  function ring(x, y, r, c, aspect = 1) {
    const n = round(tau * r * 1.7);
    for (let i = 0; i < n; i++) dot(x + cos((tau * i) / n) * r * aspect, y + sin((tau * i) / n) * r, c);
  }
  function mix(a, b, t) {
    const channel = (i) => parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t;
    return 'rgb(' + [1, 3, 5].map((i) => round(channel(i))).join(',') + ')';
  }
  function glow(x, y, r, c, opacity) {
    const halo = g.createRadialGradient(x, y, 0, x, y, r);
    halo.addColorStop(0, c);
    halo.addColorStop(1, c + '00');
    g.globalAlpha = opacity;
    rect(x - r, y - r, 2 * r, 2 * r, halo);
    g.globalAlpha = 1;
  }
  function layer(paint) {
    const s = document.createElement('canvas');
    s.width = W;
    s.height = H;
    g = s.getContext('2d');
    g.imageSmoothingEnabled = false;
    paint();
    g = display;
    return s;
  }

  function sky() {
    seed(318);
    const colours = night
      ? ['#09112c', '#182452', '#293974', '#534e8b', '#9573a3', '#e1a399']
      : ['#203563', '#344d83', '#655e9c', '#c881a0', '#fc9978', '#ffd796'];
    const stops = [0, 0.23, 0.47, 0.65, 0.79, 0.96];
    const yEnd = bank;
    // Alternating pixel bands soften the boundary between neighbouring colours.
    for (let y = 0; y < bank; y += 3) {
      const f = min(0.96, y / yEnd);
      let i = 0;
      while (i < 4 && f > stops[i + 1]) i++;
      const c = mix(colours[i], colours[i + 1], (f - stops[i]) / (stops[i + 1] - stops[i]));
      rect(0, y, W, 3, c);
      if (y) for (let x = 0; x < W; x += 2) dot(x + (y % 2), y - 1, c);
    }
    const [sx, sy] = sun;
    if (night) {
      glow(sx, sy, 44, '#efebfc', 0.17);
      const r = small ? 8 : 11;
      for (let x = -r; x <= r; x++)
        for (let y = -r; y <= r; y++) {
          if (x * x + y * y < (r + 0.35) ** 2 && (x - 4) ** 2 + (y + 4) ** 2 > (r - 0.3) ** 2)
            dot(sx + x, sy + y, '#fff2c8');
        }
    } else {
      const r = small ? 10 : 13;
      glow(sx, sy, small ? 68 : 104, '#ffb556', 0.57);
      glow(sx, sy, 44, '#ffcf74', 0.74);
      glow(sx, sy, 23, '#fff2b0', 0.7);
      ball(sx, sy, r, '#ffe6a1');
      ball(sx, sy, r - 1, '#fff6c8');
      rect(sx - r - 4, sy + r - 4, 2 * r + 8, 1, '#ffce87');
      rect(sx - r - 9, sy + r - 2, r + 12, 1, '#ffbc81');
    }
    skyLights = [];
    for (let i = 0; i < W * (night ? 0.57 : 0.18); i++) {
      const x = random(W),
        y = random(round(bank * (night ? 0.63 : 0.42)));
      if (abs(x - W / 2) < min(116, W * 0.41) && y > bank * 0.12 && y < bank * (small ? 0.53 : 0.44))
        continue;
      skyLights.push({ x, y, phase: random(100), size: random(17) === 0 });
    }
    clouds = [];
    for (let i = 0; i < 16; i++) {
      const y = round(bank * (0.35 + 0.46 * (i / 16))),
        w = random(45) + 16;
      const x = (random(W) + round((i * W) / 4)) % W;
      const lumps = Array.from({ length: 3 + random(4) }, () => [
        random(w),
        2 + random(round(w * 0.45)),
        random(5),
      ]);
      clouds.push({ x, y, w, lumps });
    }
  }
  function atmosphere(t) {
    for (const s of skyLights) {
      const brightness = 0.5 + 0.5 * cos(s.phase + t * 0.85);
      const c = brightness > 0.88 ? '#fffad3' : brightness > 0.58 ? '#ced6ed' : '#768ac1';
      dot(s.x, s.y, c);
      if (s.size && brightness > 0.68) {
        rect(s.x - 1, s.y, 3, 1, '#a5bbe2');
        rect(s.x, s.y - 1, 1, 3, '#a5bbe2');
        dot(s.x, s.y, '#ffedbe');
      }
    }
    const top = night ? '#343566' : '#a478a1',
      middle = night ? '#49407b' : '#d68492';
    const base = night ? '#75538a' : '#ffb686',
      edge = night ? '#8a6592' : '#ffd596';
    clouds.forEach(({ x, y, w, lumps }, i) => {
      const u = round(((x + 80 + t * (0.55 + (i % 3) * 0.27)) % (W + 160)) - 80);
      const d = abs(u + w * 0.5 - W * 0.5);
      const fade = y < bank * (small ? 0.56 : 0.51) ? min(1, max(0, (d - min(W * 0.39, 134)) / 25)) : 1;
      if (!fade) return;
      const colour = i < 6 ? top : middle;
      g.globalAlpha = fade * (i < 5 ? 0.45 : 0.76);
      rect(u, y, w, 1, base);
      rect(u + round(w * 0.2), y + 1, w * 0.92, 1, edge);
      for (const [a, b, h] of lumps) {
        rect(u + a, y - h, b, h, colour);
        rect(u + a - 2, y - 1, b + 3, 1, base);
      }
      g.globalAlpha = 1;
    });
    // A small flock over the water. Wing positions change on whole frames.
    const feather = night ? '#272143' : '#543450';
    for (let i = 0; i < 4; i++) {
      const x = round((t * 4.2 + W * 0.31 + i * 10) % (W + 65)) - 6;
      const y = round(sun[1] - 19 + abs(i - 2) * 4 + sin(0.35 * t + i) * 2);
      const wing = round(1.3 * sin(3.9 * t + i * 2));
      dot(x, y, feather);
      line(x - 1, y - 1, x - 3, y - wing - 1, feather);
      line(x + 1, y - 1, x + 3, y - wing - 1, feather);
    }
  }

  // Collserola: the long ridge behind the city, highest at Tibidabo.
  function ridge(x) {
    const p = (x - spots.tibidabo) / W;
    const swell = small ? 0.8 : 1;
    return swell * (22 + 19 * Math.exp(-p * p * 34) + 2.6 * sin(x * 0.043) + 1.5 * sin(x * 0.121 + 2));
  }
  function mountains() {
    const far = night ? '#3d3a70' : '#8d5f86',
      rim = night ? '#575092' : '#c27a8c',
      near = night ? '#302f5e' : '#6d5080';
    for (let x = 0; x < W; x++) {
      const h = round(ridge(x));
      rect(x, bank - h, 1, h, far);
      dot(x, bank - h, rim);
      const k = round(h * 0.64 + 3 * sin(x * 0.07 + 1));
      rect(x, bank - k, 1, k, near);
      if ((x * 7) % 5 === 0) dot(x, bank - h + 3 + ((x * 13) % 7), near);
    }
    const dark = night ? '#282650' : '#573f69',
      lit = night ? '#ffd58d' : '#ffbe8a';
    // Sagrat Cor, the church on top of Tibidabo.
    const x = spots.tibidabo,
      y = bank - round(ridge(x)) + 1;
    rect(x - 6, y - 4, 13, 5, dark);
    rect(x - 4, y - 8, 9, 5, dark);
    for (const d of [-4, 4]) roof(x + d, y - 7, 3, 4, dark);
    rect(x - 1, y - 12, 3, 5, dark);
    roof(x, y - 12, 3, 3, dark);
    rect(x, y - 18, 1, 4, dark);
    rect(x - 1, y - 17, 3, 1, dark);
    for (const d of [-4, -1, 2, 5]) dot(x + d, y - 3, lit);
    dot(x - 1, y - 6, lit);
    dot(x + 1, y - 6, lit);
    if (night) glow(x, y - 6, 15, '#ffc77a', 0.32);
    // Torre de Collserola, a needle with a glazed pod.
    const c = spots.collserola,
      v = bank - round(ridge(c)) + 1,
      h = small ? 21 : 27;
    rect(c, v - h, 1, h, dark);
    rect(c - 1, v - 13, 3, 13, dark);
    rect(c - 3, v - 17, 7, 6, dark);
    rect(c - 2, v - 18, 5, 8, dark);
    for (const j of [-16, -13]) rect(c - 2, v + j, 4, 1, lit);
    line(c - 2, v - 11, c - 7, v, dark);
    line(c + 2, v - 11, c + 7, v, dark);
  }
  function rooftops() {
    seed(932);
    for (let depth = 0; depth < 3; depth++) {
      const c = night ? ['#4b437a', '#373365', '#28274b'][depth] : ['#a4647f', '#7b587f', '#51446b'][depth];
      const top = night ? ['#5e5590', '#46407a', '#383460'][depth] : ['#c97a86', '#966585', '#6a5380'][depth];
      for (let x = -4; x < W; ) {
        const w = random(10) + 6,
          y = bank - 24 + depth * 4 - random(8);
        rect(x, y, w, bank - y, c);
        rect(x, y, w, 1, top);
        if (random(3)) rect(x + 2, y - 2, 3, 2, c);
        if (!random(4)) rect(x + w - 3, y - 5, 1, 5, c);
        if (depth)
          for (let u = 1; u < w - 1; u += 3)
            for (let v = 3; v < bank - y - 1; v += 4)
              if (random(4) === 1) rect(x + u, y + v, 1, 2, random(4) ? '#b17a89' : '#ffc682');
        x += w;
      }
    }
  }
  function cathedral() {
    // The Gothic Quarter: one openwork spire and its two companions.
    const x = spots.cathedral,
      s = night ? '#322b57' : '#5d4570',
      e = night ? '#5a4d84' : '#a86d85',
      lit = '#ffc27c';
    const y = bank - (small ? 25 : 28);
    rect(x - 10, y + 6, 21, bank - y, s);
    for (const d of [-9, 9]) {
      rect(x + d - 1, y - 1, 3, 12, s);
      roof(x + d, y - 1, 3, 6, s);
      dot(x + d - 1, y + 1, e);
    }
    rect(x - 3, y - 2, 7, 10, s);
    for (let k = 0; k < 14; k++) {
      const n = floor((k * 3) / 14);
      rect(x - n, y - 16 + k, n * 2 + 1, 1, s);
      if (k % 3 === 0) dot(x - n, y - 16 + k, e);
    }
    rect(x, y - 19, 1, 4, s);
    for (let d = -7; d < 8; d += 3) rect(x + d, y + 9, 1, 4, random(3) ? lit : e);
  }
  function montjuic() {
    const c = night ? '#1b1d3d' : '#3d2f55',
      rim = night ? '#34335f' : '#704d6f',
      wall = night ? '#4d4777' : '#976078';
    const end = spots.hill,
      top = small ? 36 : 45;
    for (let x = 0; x < end; x++) {
      const f = x / end;
      const h = round(top * (f < 0.52 ? 1 : 1 - ((f - 0.52) / 0.48) ** 1.6) + 1.3 * sin(x * 0.31));
      rect(x, bank - h, 1, h, c);
      if (x % 3) dot(x, bank - h, rim);
    }
    // Pines on the slope.
    seed(71);
    for (let i = 0; i < end * 0.7; i++) {
      const x = random(round(end * 0.8)),
        y = bank - random(top - 9);
      ball(x, y, 1 + random(2), random(2) ? '#24284a' : ink);
      if (!random(3)) dot(x, y - 1, rim);
    }
    // The castle: low walls, a gate and a watchtower.
    const y = bank - top,
      n = round(end * 0.5);
    rect(0, y - 4, n, 6, wall);
    rect(0, y + 1, n + 3, 2, c);
    for (let x = 0; x < n; x += 3) rect(x, y - 5, 2, 1, wall);
    const u = round(n * 0.52);
    rect(u, y - 12, 7, 9, wall);
    rect(u + 5, y - 12, 2, 9, c);
    for (let x = u - 1; x < u + 8; x += 2) dot(x, y - 13, wall);
    rect(u + 3, y - 20, 1, 8, c);
    rect(u + 4, y - 20, 5, 1, '#f3bd57');
    rect(u + 4, y - 19, 5, 1, '#c9475b');
    rect(u + 4, y - 18, 5, 1, '#f3bd57');
    rect(u + 2, y - 9, 1, 2, '#ffc682');
    for (let x = 4; x < n; x += 9) dot(x, y - 2, '#ffc682');
  }
  // Sagrada Família with the tower of Jesus Christ complete.
  function sagrada() {
    seed(1882);
    const x = spots.sagrada,
      k = small ? 0.76 : 1,
      base = bank - 4;
    const p = night
      ? { deep: '#2a2140', dark: '#4a3450', mid: '#7a5257', lit: '#b88058', hi: '#f5c47c' }
      : { deep: '#35233f', dark: '#5e3850', mid: '#96565a', lit: '#d58a5f', hi: '#ffc981' };
    const S = (n) => round(n * k);
    // A tapering bell tower. The profile widens quickly, then falls almost straight.
    function spire(dx, height, width, tip, back) {
      const cx = x + S(dx),
        h = S(height),
        w = max(2, width * (small ? 0.85 : 1)),
        y0 = base - h;
      for (let j = 0; j < h; j++) {
        const half = (w / 2) * Math.pow((j + 0.6) / h, 0.46);
        const l = round(cx - half),
          r = round(cx + half);
        rect(l, y0 + j, r - l + 1, 1, back ? p.dark : p.mid);
        rect(r - 1, y0 + j, 2, 1, p.deep);
        dot(l, y0 + j, back ? p.mid : p.hi);
        if (r - l > 4) dot(l + 1, y0 + j, back ? p.mid : p.lit);
        // Louvres climb in staggered pairs between stone ribs.
        if (j > 6 && r - l > 3 && j % 4 < 2) {
          dot(cx, y0 + j, p.deep);
          if (r - l > 6) dot(cx + 2, y0 + j, p.deep);
        }
      }
      if (tip === 'bell') {
        rect(cx - 1, y0 - 2, 3, 3, p.lit);
        dot(cx, y0 - 3, '#ffe9b0');
        dot(cx - 1, y0 - 1, '#e2665b');
        dot(cx + 1, y0 - 1, '#e2665b');
        rect(cx, y0 - 5, 1, 2, p.hi);
      }
      return [cx, y0];
    }
    for (const [d, h] of [[-10, 82], [10, 82]]) spire(d, h, 9, 'bell', true);
    const [jx, jy] = spire(0, 101, 13, '', false);
    // Windows running up the central tower.
    for (let j = 14; j < S(60); j += 5) {
      rect(jx - 1, jy + j, 1, 3, night || j % 2 ? '#ffd98f' : p.deep);
      rect(jx + 2, jy + j, 1, 3, p.dark);
    }
    // The four-armed cross.
    rect(jx - 1, jy - 3, 3, 4, p.hi);
    rect(jx, jy - 11, 1, 9, '#fffbea');
    rect(jx - 3, jy - 8, 7, 1, '#fffbea');
    rect(jx - 1, jy - 9, 3, 3, '#ffe9ad');
    glow(jx, jy - 7, 16, '#ffe2a0', night ? 0.55 : 0.36);
    spots.cross = [jx, jy - 7];
    // The Virgin Mary's tower and its star.
    const [mx, my] = spire(5, 88, 8, '', true);
    rect(mx - 1, my - 4, 3, 3, '#fff4cd');
    rect(mx - 2, my - 3, 5, 1, '#fff4cd');
    rect(mx, my - 5, 1, 5, '#fff4cd');
    spots.star = [mx, my - 3];
    for (const [d, h] of [[-6, 72], [7, 71]]) spire(d, h, 8, 'bell', false);
    // Passion façade to the left, Nativity to the right.
    for (const [d, h] of [[-27, 57], [-15, 57], [16, 57], [28, 57]]) spire(d, h, 7, 'bell', true);
    for (const [d, h] of [[-22, 66], [-17, 65], [19, 65], [24, 66]]) spire(d, h, 7, 'bell', false);
    // Nave: gables, tall windows and buttresses.
    const n = S(31),
      top = base - S(27);
    rect(x - n, top, n * 2 + 1, base - top + 2, p.dark);
    for (let d = -n; d <= n; d += S(9)) {
      roof(x + d + S(4), top + 1, S(9), S(8), p.mid);
      dot(x + d + S(4), top - S(8), p.hi);
      rect(x + d, top - 2, 2, base - top + 4, p.deep);
      rect(x + d, top - 2, 1, base - top + 4, p.lit);
    }
    const glass = ['#ffcf78', '#ff9f6b', '#6ed0c0', '#ffe4a1', '#e76d72'];
    for (let d = -n + 4; d < n - 2; d += S(9)) {
      for (let j = 0; j < 2; j++) {
        const c = glass[random(5)];
        rect(x + d, top + 4 + j * S(11), 2, S(7), c);
        rect(x + d + 3, top + 5 + j * S(11), 1, S(6), glass[random(5)]);
      }
    }
    rect(x - n, top + S(12), n * 2 + 1, 1, p.lit);
    // Central rose window.
    ball(x, top + 6, small ? 3 : 4, p.deep);
    ball(x, top + 6, small ? 2 : 3, '#ffb866');
    ball(x, top + 6, 1, '#fff0b4');
    // Work goes on: a crane still stands beside the nave.
    const cx = x + S(41),
      cy = base - S(74);
    for (let y = cy; y < base; y += 1) dot(cx + (y % 4 < 2 ? 0 : 1), y, p.deep);
    rect(cx, cy, 1, base - cy, p.dark);
    line(cx - S(23), cy, cx + 9, cy, p.dark);
    line(cx, cy - 5, cx - S(23), cy, p.dark);
    line(cx, cy - 5, cx + 9, cy, p.dark);
    rect(cx + 6, cy + 1, 4, 3, p.deep);
    rect(cx - S(18), cy, 1, S(13), p.dark);
    spots.crane = [cx, cy - 6];
    if (night) glow(x, base - 34, 58, '#ffb45e', 0.2);
  }
  function towers() {
    seed(1992);
    // Hotel Arts in its white steel frame, and the darker Torre Mapfre.
    const h = small ? 47 : 60;
    const [a, m] = spots.twins;
    const w = small ? 9 : 13;
    const body = night ? '#2c2b56' : '#5b4672',
      side = night ? '#211f43' : '#443457',
      steel = night ? '#8583b8' : '#e6a596';
    rect(a, bank - h, w, h, body);
    rect(a + w - 3, bank - h, 3, h, side);
    for (let y = bank - h; y < bank - 8; y += 8) {
      rect(a, y, w, 1, steel);
      line(a, y + 1, a + w - 1, y + 7, night ? '#5b5a91' : '#a9748a');
      line(a + w - 1, y + 1, a, y + 7, night ? '#5b5a91' : '#a9748a');
    }
    rect(a, bank - h - 3, 1, h, steel);
    rect(a + w - 1, bank - h - 3, 1, h, steel);
    const H2 = h - 1;
    rect(m, bank - H2, w, H2, side);
    for (let y = bank - H2; y < bank - 6; y += 3) {
      rect(m, y, w, 1, night ? '#4c4a7e' : '#8d617f');
      dot(m, y + 1, steel);
      for (let u = 2; u < w - 1; u += 2) if (random(5) === 0) dot(m + u, y + 1, '#ffd28a');
    }
    for (let y = bank - h + 3; y < bank - 8; y += 4)
      for (let u = 2; u < w - 2; u += 3) if (random(3) === 0) dot(a + u, y, '#ffd28a');
    rect(m + 4, bank - H2 - 6, 1, 6, side);
    // Torre Glòries: a glass bullet with coloured panels.
    const x = spots.glories,
      t = small ? 44 : 57,
      r = small ? 5 : 7;
    const mosaic = night
      ? ['#3857a8', '#d14c68', '#6b48a4', '#4a88cc', '#e8786a']
      : ['#5a5795', '#c85d6b', '#8a5b8c', '#e08a72', '#6f6fae'];
    spots.panels = [];
    for (let j = 0; j < t; j++) {
      const half = round(r * sqrt(1 - max(0, 1 - j / (t * 0.58)) ** 2.3));
      rect(x - half, bank - t + j, half * 2 + 1, 1, night ? '#28315f' : '#674a77');
      dot(x - half, bank - t + j, night ? '#8ca4e4' : '#ffb793');
      rect(x + half - 1, bank - t + j, 2, 1, night ? '#1d2248' : '#4a3860');
      for (let u = -half + 1; u < half - 1; u++)
        if (random(5) < 2 && j % 2) {
          dot(x + u, bank - t + j, mosaic[random(5)]);
          if (random(4) === 0) spots.panels.push([x + u, bank - t + j, random(60) / 10]);
        }
    }
  }
  function hotelVela() {
    // The W hotel at the harbour mouth, shaped like a spinnaker.
    seed(2009);
    const x = spots.sail,
      h = small ? 42 : 56,
      full = small ? 17 : 23;
    const glass = night ? '#2f4377' : '#6c6ea6',
      dark = night ? '#1e2a54' : '#4b4677',
      edge = night ? '#9db9ee' : '#ffd0a4';
    for (let j = 0; j < h; j++) {
      const w = round(full * Math.pow((j + 1) / h, 0.52)),
        y = bank - 6 - h + j;
      rect(x, y, w, 1, j % 3 ? glass : dark);
      rect(x + round(w * 0.72), y, round(w * 0.28), 1, dark);
      rect(x + w, y, 1, 1, edge);
      dot(x, y, edge);
      if (j % 3 === 1)
        for (let u = 2; u < w - 1; u += 3)
          if (random(night ? 3 : 5) === 0) rect(x + u, y, 2, 1, '#ffd58a');
    }
    rect(x - 8, bank - 12, full + 19, 12, dark);
    rect(x - 8, bank - 12, full + 19, 1, edge);
    for (let u = -6; u < full + 9; u += 3) rect(x + u, bank - 9, 2, 2, random(3) ? '#ffc67d' : glass);
  }
  function harbour() {
    const c = night ? '#22224a' : '#4a3156',
      e = night ? '#6a6aa3' : '#c77f7f';
    // Columbus on his iron column, pointing out to sea.
    const x = spots.columbus,
      h = small ? 34 : 44;
    if (!small) {
      rect(x - 1, bank - h, 3, h, c);
      rect(x - 1, bank - h, 1, h, e);
      rect(x - 3, bank - h - 2, 7, 3, c);
      rect(x - 2, bank - h - 3, 5, 1, e);
      ball(x, bank - h - 5, 2, c);
      rect(x, bank - h - 12, 2, 6, c);
      dot(x, bank - h - 13, c);
      line(x + 1, bank - h - 11, x + 5, bank - h - 12, c);
      rect(x - 5, bank - 17, 11, 10, c);
      rect(x - 6, bank - 18, 13, 1, e);
    }
    // The two steel towers of the port cable car.
    for (const [u, top] of spots.pylons) {
      const y0 = bank - top;
      for (let y = y0; y < bank; y++) {
        const w = 2 + floor(((y - y0) * (small ? 4 : 5)) / top);
        dot(u - w, y, c);
        dot(u + w, y, c);
        dot(u - w + 1, y, e);
        const q = (y - y0) % 8;
        dot(u - w + round((q * 2 * w) / 8), y, c);
        dot(u + w - round((q * 2 * w) / 8), y, c);
        if (q === 0) rect(u - w, y, 2 * w + 1, 1, c);
      }
      rect(u - 5, y0 - 1, 11, 5, c);
      rect(u - 4, y0 + 1, 9, 2, '#ffc97e');
      for (const d of [-2, 1, 4]) rect(u + d, y0 + 1, 1, 2, c);
      rect(u - 6, y0 - 2, 13, 1, e);
      rect(u, y0 - 8, 1, 6, c);
    }
    const line3 = spots.cable;
    for (let i = 0; i + 1 < line3.length; i++) {
      const [x0] = line3[i],
        [x1] = line3[i + 1];
      for (let u = x0; u <= x1; u++) dot(u, round(cableAt(u)), night ? '#7472a5' : '#5a3a58');
    }
  }
  function cableAt(x) {
    const line3 = spots.cable;
    let i = 0;
    while (i < line3.length - 2 && x > line3[i + 1][0]) i++;
    const [x0, y0] = line3[i],
      [x1, y1] = line3[i + 1];
    const f = (x - x0) / (x1 - x0);
    return y0 + (y1 - y0) * f + 4 * 4 * f * (1 - f) * (small ? 0.6 : 1);
  }
  function cableCars(t) {
    const first = spots.cable[0][0],
      last = spots.cable[spots.cable.length - 1][0];
    // Two red cabins pass each other, pausing briefly at each end.
    const phase = (t / 34) % 2;
    const f = min(1, max(0, (phase < 1 ? phase : 2 - phase) * 1.08 - 0.04));
    for (const p of [f, 1 - f]) {
      const x = round(first + (last - first) * p),
        y = round(cableAt(x));
      rect(x, y, 1, 3, '#231d36');
      rect(x - 3, y + 3, 7, 5, '#511e3c');
      rect(x - 3, y + 3, 7, 4, '#e23b48');
      rect(x - 3, y + 3, 7, 1, '#ff8564');
      rect(x - 2, y + 4, 2, 2, '#ffe0a0');
      rect(x + 1, y + 4, 2, 2, '#ffe0a0');
    }
  }
  function lights(t) {
    // Aircraft beacons, the star of Mary and the panels of Torre Glòries.
    if (sin(t * 2.4) > 0.2) {
      const c = spots.collserola;
      dot(c, bank - round(ridge(c)) - (small ? 21 : 27), '#ff5f5c');
      dot(...spots.crane, '#ff5f5c');
    }
    const s = 0.5 + 0.5 * sin(t * 1.3);
    const [x, y] = spots.star;
    glow(x, y, 8 + round(s * 2), '#fff0b8', (night ? 0.55 : 0.3) + 0.2 * s);
    if (s > 0.75) {
      rect(x - 3, y, 7, 1, '#fff8dc');
      rect(x, y - 3, 1, 7, '#fff8dc');
    }
    if (night)
      for (const [u, v, n] of spots.panels) {
        const a = sin(t * 0.9 + n + v * 0.12);
        if (a > 0.1) dot(u, v, a > 0.7 ? '#ffb0a0' : a > 0.4 ? '#ec5f74' : '#5b8ae0');
      }
  }

  function promenade() {
    seed(542);
    deck = bank - (small ? 11 : 13);
    // Stone sea wall with low arches, a balustrade and lamps.
    rect(0, deck, W, bank - deck, '#1c1c34');
    rect(0, deck, W, 1, '#6d5068');
    rect(0, deck + 2, W, 1, '#38304f');
    const step = small ? 13 : 16;
    for (let x = -4; x < W; x += step) {
      const lit = random(3) === 0;
      rect(x + 3, deck + 5, step - 6, bank - deck - 5, lit ? '#a8634f' : '#2f2947');
      rect(x + 4, deck + 4, step - 8, 1, lit ? '#a8634f' : '#2f2947');
      if (lit) rect(x + 4, deck + 6, step - 8, 3, '#ffc070');
      rect(x, deck + 4, 1, bank - deck - 4, '#443653');
    }
    for (let x = 0; x < W; x += 3) rect(x, deck - 2, 1, 2, '#37304e');
    rect(0, deck - 3, W, 1, '#4b3a59');
    const gap = small ? 35 : 50;
    for (let x = round(gap * 0.4); x < W; x += gap) {
      rect(x, deck - 10, 1, 11, '#231d36');
      rect(x - 1, deck - 4, 3, 4, '#29223e');
      rect(x - 1, deck - 12, 3, 3, '#ffecaf');
      rect(x - 1, deck - 13, 3, 1, '#231d36');
      glow(x, deck - 10, 6, '#ffb566', 0.36);
      // A young palm between lamps.
      const u = x + round(gap / 2);
      rect(u, deck - 10, 1, 10, '#231d36');
      for (const [a, b] of [[-4, 1], [-3, -2], [0, -3], [3, -2], [4, 1]]) line(u, deck - 10, u + a, deck - 10 + b, '#262544');
      for (const a of [-5, 5]) dot(u + a, deck - 7, '#262544');
    }
    // Beach: a thin strip of sand with parasols.
    const from = round(W * (small ? 0.42 : 0.4));
    for (let x = from; x < W; x++) {
      const d = min(5, floor((x - from) / 9)) + (sin(x * 0.11) > 0.4 ? 1 : 0);
      rect(x, bank - 3, 1, 3 + d, night ? '#5f4a68' : '#c98672');
      dot(x, bank - 3, night ? '#80638a' : '#f3b483');
      dot(x, bank + d, night ? '#a08bb8' : '#ffe0b0');
      if (random(7) === 0) dot(x, bank - 2 + random(3), night ? '#4b3b59' : '#a9695f');
    }
    const cloth = ['#e4585f', '#ffd27f', '#65c2b4', '#f2f0e0'];
    for (let x = from + 24, i = 0; x < W - (small ? 25 : 50); x += 17 + random(17), i++) {
      rect(x, bank - 4, 1, 6, '#3a2a44');
      rect(x - 3, bank - 5, 7, 1, cloth[i % 4]);
      rect(x - 2, bank - 6, 5, 1, cloth[i % 4]);
      rect(x - 1, bank - 5, 1, 1, '#5b3550');
      rect(x + 4, bank + 1, 4, 1, '#3a2a44');
    }
  }
  function traffic(t) {
    // A red city bus and one of Barcelona's black and yellow taxis.
    const span = W + 60;
    let x = round((t * 8 + W * 0.42) % span) - 30;
    const y = deck - 11;
    rect(x, y + 1, 24, 9, '#511e3c');
    rect(x + 1, y, 21, 1, '#622344');
    rect(x + 1, y + 1, 22, 8, '#e23b48');
    rect(x + 1, y + 1, 20, 1, '#ff8564');
    for (let i = 0; i < 5; i++) {
      rect(x + 2 + i * 4, y + 3, 3, 3, '#322445');
      rect(x + 2 + i * 4, y + 3, 2, 1, '#ffd191');
    }
    rect(x + 2, y + 7, 18, 1, '#f7e9d8');
    rect(x + 22, y + 8, 2, 1, '#ffef9a');
    for (const i of [4, 18]) {
      ball(x + i, y + 9, 1, ink);
      dot(x + i, y + 9, '#795b71');
    }
    x = round(W + 30 - ((t * 13 + W * 0.7) % span));
    rect(x + 3, y + 3, 8, 3, '#19172b');
    rect(x + 4, y + 4, 3, 2, '#ffd191');
    rect(x + 8, y + 4, 2, 2, '#ffd191');
    rect(x, y + 6, 15, 3, '#19172b');
    rect(x + 4, y + 6, 7, 3, '#ffc83d');
    rect(x + 6, y + 2, 3, 1, '#79f0a4');
    dot(x, y + 7, '#ffef9a');
    for (const i of [3, 12]) {
      ball(x + i, y + 9, 1, ink);
      dot(x + i, y + 9, '#795b71');
    }
  }
  function sea() {
    seed(682);
    const depth = H - bank;
    const c = night ? ['#664971', '#303361', '#1c2346', ink] : ['#b9667c', '#634b7c', '#2d2b56', ink];
    for (let i = 0; i < depth; i++) {
      const d = min(2.999, (3 * i) / (depth - 2)),
        b = floor(d);
      rect(0, bank + i, W, 1, mix(c[b], c[b + 1], d - b));
    }
    water = [];
    for (let i = 0; i < W * 1.08; i++) {
      const d = random(depth - 4);
      water.push([random(W), bank + d, 2 + random(7), random(8), random(99)]);
    }
    windows = [];
    for (let i = 0; i < 9; i++) {
      const x = round((W * i) / 8) + random(9);
      for (let k = 0; k < 8; k++)
        windows.push([x + random(8) - 4, bank + random(depth - 8), random(5) + 1, random(9)]);
    }
  }
  function ripples(t) {
    const light = night ? '#715c89' : '#d48286';
    for (const [x, y, w, sign, n] of water) {
      const offset = sin(n + t * 0.8);
      g.globalAlpha = sign < 3 ? 0.5 : 0.26;
      rect(x + offset * 3, y, w + offset * 2, 1, sign < 3 ? ink : light);
    }
    for (const [x, y, w, n] of windows) {
      const a = sin(n + t * 1.2);
      g.globalAlpha = 0.16 + 0.18 * a + 0.08;
      rect(x + a * 4, y, w, 1, '#ffc471');
    }
    // A ribbon of reflected sunlight, broken up by the current.
    for (let j = 0; j < H - bank - 4; j++) {
      const x = sun[0] + sin(j * 3.47 + t * 0.91) * (4 + j * 0.34);
      const w = 2 + sin(j * 7.7 + t * 0.96) * 4 + 9 * (1 - j / (H - bank));
      g.globalAlpha = 0.86 * (1 - j / (H - bank));
      rect(x - w * 0.5, bank + j, w, 1, night ? '#a8bcef' : j % 3 ? '#ffc376' : '#ffeea0');
      if (j % 2) rect(x - w * 1.4, bank + j, 3, 1, night ? '#919ddd' : '#ffa377');
    }
    g.globalAlpha = 1;
  }
  function sailboat(t) {
    const x = round(((W * 0.62 + t * 2.1) % (W + 50)) - 25),
      y = bank + 13 + round(sin(t * 1.1 + 2));
    const cloth = night ? '#c9c6ea' : '#fff0d4',
      shade = night ? '#8f8cc0' : '#eeb08d';
    for (let j = 0; j < 19; j++) {
      rect(x - 1 - round(j * 0.42), y - 21 + j, round(j * 0.42) + 1, 1, j % 6 === 5 ? shade : cloth);
      if (j > 4) rect(x + 1, y - 21 + j, round((j - 4) * 0.36) + 1, 1, shade);
    }
    rect(x, y - 23, 1, 23, ink);
    for (let j = 0; j < 3; j++) rect(x - 9 + j, y - 1 + j, 18 - 2 * j, 1, j ? '#2a2444' : '#f3dcc0');
    for (let k = 0; k < 6; k++) rect(x - 5 + sin(t + k * 2) * 2, y + 3 + k * 2, max(1, 7 - k), 1, k % 2 ? shade : '#93779f');
  }
  function golondrina(t) {
    // The two-deck harbour boats are called swallows.
    const x = round(W - ((W * 0.66 + t * 3.8) % (W + 60))),
      y = bank + 12 + round(sin(t * 1.7));
    rect(x + 5, y + 5, 25, 1, '#7f618b');
    rect(x + 19, y + 6, 16 + sin(t) * 4, 1, '#94769b');
    for (let j = 0; j < 4; j++) rect(x + j, y + j, 34 - 2 * j, 1, j === 1 ? '#3f86a8' : ink);
    rect(x + 3, y, 29, 1, '#fff0d4');
    rect(x + 5, y - 5, 25, 5, '#f1cda2');
    rect(x + 4, y - 6, 27, 1, '#483559');
    rect(x + 8, y - 10, 18, 4, '#d99a85');
    rect(x + 7, y - 11, 20, 1, '#fff0d4');
    for (let j = 0; j < 7; j++) rect(x + 6 + j * 3, y - 4, 2, 2, j % 3 ? '#483559' : '#fff39c');
    for (let j = 0; j < 5; j++) rect(x + 9 + j * 3, y - 9, 2, 2, j % 2 ? '#483559' : '#fff39c');
    rect(x + 24, y - 15, 1, 4, ink);
    dot(x + 24, y - 16, '#ffdfa0');
    for (let k = 0; k < 4; k++) rect(x + 10 + k * 3, y + 5 + k, 4, 1, k % 2 ? '#aa6782' : '#675179');
  }
  function palm(x, y, h, lean, size) {
    for (let j = 0; j < h; j++) {
      const f = j / h;
      rect(x + lean * f * f - 1, y - j, f < 0.12 ? 5 : 3, 1, j % 4 ? ink : '#241e38');
    }
    const u = x + lean,
      v = y - h;
    ball(u, v, 2, ink);
    for (const [a, droop] of [[-1, 0.95], [-0.92, 0.45], [-0.6, 0.1], [-0.15, -0.2], [0.35, -0.1], [0.72, 0.2], [0.97, 0.55], [0.9, 1.05], [-0.7, 1.2]]) {
      for (let i = 0; i <= size; i++) {
        const f = i / size;
        const px = u + a * i,
          py = v - size * 0.42 * sin(f * 2.2) * (1 - droop * 0.3) + size * droop * f * f * 0.75;
        rect(px, py, 2, 2, ink);
        // Leaflets hang from the rib.
        if (i > 2 && i % 2 === 0) rect(px, py + 1, 1, 2 + round(size * 0.2 * sin(f * 3)), i % 4 ? ink : '#211d37');
      }
    }
    dot(u - 2, v + 3, '#c98a5a');
    dot(u + 1, v + 3, '#c98a5a');
  }
  function shore() {
    seed(145);
    // Breakwater boulders, palms and a lamp frame each edge of the panorama.
    for (const side of [-1, 1]) {
      const root = side < 0 ? 0 : W - 1;
      const X = (d) => root - side * round(d);
      const end = small ? 36 : 74;
      for (let i = 0; i < end; i += 5) {
        const y = H - round((small ? 21 : 25) * (1 - i / end) ** 0.8);
        const s = 5 + random(5);
        rect(min(X(i), X(i + s)), y, s + 3, H - y, ink);
        rect(min(X(i), X(i + s)) + 1, y - 2, s, 2, ink);
        rect(min(X(i), X(i + s)) + 2, y - 2, max(1, s - 4), 1, night ? '#3a3a63' : '#6b4763');
      }
      const y = H - (small ? 14 : 16);
      if (small) palm(X(9), y, 48, -side * -4, 15);
      else {
        palm(X(9), y, 72, side * 5, 24);
        palm(X(29), y + 3, 46, -side * 5, 18);
      }
      const x = X(small ? 28 : 53),
        h = small ? 27 : 36,
        b = H - 7;
      rect(x - 1, b - h, 3, h + 8, ink);
      rect(x - 2, b - 8, 5, 14, ink);
      const top = b - h - 7;
      rect(x - 3, top, 7, 8, ink);
      rect(x - 2, top + 1, 5, 5, '#ffaf62');
      rect(x - 1, top + 1, 3, 4, '#fff1ac');
      rect(x - 4, top - 1, 9, 1, ink);
      roof(x, top, 7, 4, ink);
      glow(x, top + 3, 12, '#ff9b50', 0.37);
      dot(x, top + 3, '#fff7ca');
    }
  }

  function paint(t) {
    g = display;
    g.drawImage(bg, 0, 0);
    atmosphere(t);
    g.drawImage(city, 0, 0);
    lights(t);
    cableCars(t);
    ripples(t);
    traffic(t);
    g.drawImage(crossing, 0, 0);
    sailboat(t);
    golondrina(t);
    g.drawImage(foreground, 0, 0);
  }
  function layout() {
    const a = canvas.clientWidth / canvas.clientHeight;
    if (!a || !Number.isFinite(a)) return;
    H = round(max(174, min(248, 192 + (2.2 - a) * 38)));
    W = max(160, round(a * H));
    canvas.width = W;
    canvas.height = H;
    display.imageSmoothingEnabled = false;
    narrow = W < 345;
    small = W < 284;
    night = document.documentElement.dataset.sky === 'night';
    bank = H - (small ? 34 : 32);
    const at = (wide, compact) => round(W * (small ? compact : wide));
    const [jaume, sebastia] = [at(0.175, 0.2), at(0.262, 0.36)];
    const heights = small ? [51, 45] : [65, 57];
    spots = {
      hill: at(0.155, 0.17),
      columbus: at(0.215, 0),
      sail: at(0.318, 0.42),
      collserola: at(0.468, 0.545),
      tibidabo: at(0.55, 0.63),
      cathedral: at(0.52, -1),
      twins: small ? [round(W * 0.94), round(W * 1.02)] : [at(0.622, 0), at(0.622, 0) + 18],
      sagrada: at(0.79, 0.765),
      glories: at(0.905, 0.57),
      pylons: [
        [jaume, heights[0]],
        [sebastia, heights[1]],
      ],
    };
    spots.cable = [
      [at(0.095, 0.08), bank - (small ? 39 : 47)],
      [jaume, bank - heights[0] - 1],
      [sebastia, bank - heights[1] - 1],
    ];
    sun = [at(0.415, 0.385), bank - (night ? (small ? 73 : 62) : small ? 42 : 40)];
    bg = layer(() => {
      sky();
      sea();
    });
    city = layer(() => {
      mountains();
      montjuic();
      rooftops();
      cathedral();
      towers();
      sagrada();
      hotelVela();
      harbour();
    });
    crossing = layer(promenade);
    foreground = layer(shore);
    paint(elapsed);
  }
  function tick(now) {
    if (stamp !== null) elapsed += min(0.1, (now - stamp) / 1000);
    stamp = now;
    const f = floor(elapsed * 15);
    if (frame !== f) {
      paint(elapsed);
      frame = f;
    }
    request = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(request);
    stamp = null;
    if (active && !paused && !document.hidden) request = requestAnimationFrame(tick);
  }
  function readClock() {
    const local = clock.format(new Date());
    if (minute !== local) {
      minute = local;
      time.textContent = local;
      time.dateTime = local;
      if (bg && active && !paused && !document.hidden) paint(elapsed);
    }
  }
  readClock();
  layout();
  setInterval(readClock, 15000);
  const sizes = new ResizeObserver(layout);
  sizes.observe(canvas);
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    run();
  }).observe(canvas);
  document.addEventListener('visibilitychange', run);
  window.Skyline = {
    redraw: layout,
    pause(value) {
      paused = value;
      run();
    },
  };
})();
